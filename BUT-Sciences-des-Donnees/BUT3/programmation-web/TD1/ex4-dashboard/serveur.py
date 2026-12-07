"""Petit serveur pour le dashboard GameScope (TD1, exercice 4).

Il sert les fichiers du dossier public/ et fait l'intermédiaire avec l'API SteamSpy :
- SteamSpy n'envoie pas l'en-tête Access-Control-Allow-Origin, donc le navigateur
  ne peut pas l'appeler directement (CORS) ;
- les réponses sont gardées en cache pour ne pas rappeler l'API inutilement ;
- les appels sont espacés d'au moins une seconde (limite demandée par SteamSpy) ;
- le nombre de jeux par genre est calculé ici, pour ne pas envoyer des centaines
  de Ko de données au navigateur juste pour compter.

Lancement : python serveur.py  puis ouvrir http://localhost:8000
Uniquement la bibliothèque standard de Python, rien à installer.
"""

import json
import mimetypes
import sys
import threading
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote_plus, urlparse
from urllib.request import Request, urlopen

PORT = 8000
DOSSIER_PUBLIC = Path(__file__).parent / "public"
URL_STEAMSPY = "https://steamspy.com/api.php"

DELAI_ENTRE_APPELS = 1.1          # secondes
TIMEOUT_APPEL = 15                # secondes
DUREE_CACHE_LISTES = 60 * 60      # 1 h
DUREE_CACHE_GENRES = 24 * 60 * 60 # 24 h

LISTES = {
    "recents": "top100in2weeks",
    "proprietaires": "top100owned",
}

GENRES = [
    "Action", "Adventure", "Casual", "Indie", "RPG", "Simulation", "Strategy",
    "Sports", "Racing", "Massively Multiplayer", "Free to Play", "Early Access",
]


class ErreurSteamSpy(Exception):
    pass


_verrou_appels = threading.Lock()
_dernier_appel = 0.0


def appeler_steamspy(params):
    """Appelle SteamSpy et renvoie le JSON décodé. Lève ErreurSteamSpy en cas de problème."""
    global _dernier_appel
    url = URL_STEAMSPY + "?" + "&".join(f"{k}={quote_plus(v)}" for k, v in params.items())

    with _verrou_appels:
        attente = DELAI_ENTRE_APPELS - (time.monotonic() - _dernier_appel)
        if attente > 0:
            time.sleep(attente)
        try:
            req = Request(url, headers={"User-Agent": "GameScope-TD/1.0"})
            with urlopen(req, timeout=TIMEOUT_APPEL) as reponse:
                contenu = reponse.read()
        except HTTPError as e:
            raise ErreurSteamSpy(f"SteamSpy a répondu avec le code {e.code}")
        except (URLError, TimeoutError, OSError) as e:
            # le détail technique va dans le terminal, l'utilisateur reçoit un message simple
            sys.stderr.write(f"Échec de l'appel {url} : {e}\n")
            raise ErreurSteamSpy("SteamSpy est injoignable pour le moment")
        finally:
            _dernier_appel = time.monotonic()

    try:
        donnees = json.loads(contenu)
    except json.JSONDecodeError:
        raise ErreurSteamSpy("réponse de SteamSpy illisible (JSON invalide)")
    if not isinstance(donnees, dict):
        raise ErreurSteamSpy("réponse de SteamSpy inattendue")
    return donnees


class Cache:
    """Cache en mémoire. Si le rafraîchissement échoue, on renvoie l'ancienne valeur en le signalant."""

    def __init__(self):
        self._valeurs = {}
        self._verrou = threading.Lock()

    def obtenir(self, cle, duree, charger):
        with self._verrou:
            entree = self._valeurs.get(cle)
        if entree and time.time() - entree["horodatage"] < duree:
            return entree, True, False

        try:
            donnees = charger()
        except ErreurSteamSpy:
            if entree:
                return entree, True, True  # données en cache mais périmées
            raise

        entree = {"donnees": donnees, "horodatage": time.time()}
        with self._verrou:
            self._valeurs[cle] = entree
        return entree, False, False


cache = Cache()


def charger_genres():
    comptes = []
    en_echec = []
    for genre in GENRES:
        try:
            jeux = appeler_steamspy({"request": "genre", "genre": genre})
            comptes.append({"genre": genre, "nb_jeux": len(jeux)})
        except ErreurSteamSpy:
            en_echec.append(genre)
    if not comptes:
        raise ErreurSteamSpy("aucun genre n'a pu être récupéré")
    return {"genres": comptes, "genres_en_echec": en_echec}


def enveloppe(entree, depuis_cache, perime):
    return {
        "source": "SteamSpy",
        "recupere_le": datetime.fromtimestamp(entree["horodatage"]).isoformat(timespec="seconds"),
        "depuis_cache": depuis_cache,
        "perime": perime,
        "donnees": entree["donnees"],
    }


class Gestionnaire(BaseHTTPRequestHandler):

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/api/jeux":
            self.route_jeux(parse_qs(url.query))
        elif url.path == "/api/genres":
            self.route_genres()
        elif url.path.startswith("/api/"):
            self.envoyer_json(404, {"erreur": "route inconnue"})
        else:
            self.envoyer_fichier(url.path)

    def route_jeux(self, params):
        liste = params.get("liste", ["recents"])[0]
        if liste not in LISTES:
            self.envoyer_json(400, {"erreur": f"liste inconnue : {liste}"})
            return
        try:
            entree, depuis_cache, perime = cache.obtenir(
                "jeux:" + liste, DUREE_CACHE_LISTES,
                lambda: appeler_steamspy({"request": LISTES[liste]}))
        except ErreurSteamSpy as e:
            self.envoyer_json(502, {"erreur": str(e)})
            return
        self.envoyer_json(200, enveloppe(entree, depuis_cache, perime))

    def route_genres(self):
        try:
            entree, depuis_cache, perime = cache.obtenir("genres", DUREE_CACHE_GENRES, charger_genres)
        except ErreurSteamSpy as e:
            self.envoyer_json(502, {"erreur": str(e)})
            return
        self.envoyer_json(200, enveloppe(entree, depuis_cache, perime))

    def envoyer_json(self, code, corps):
        contenu = json.dumps(corps, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(contenu)))
        self.end_headers()
        self.wfile.write(contenu)

    def envoyer_fichier(self, chemin):
        if chemin == "/":
            chemin = "/index.html"
        fichier = (DOSSIER_PUBLIC / chemin.lstrip("/")).resolve()
        # on refuse tout ce qui sort du dossier public/
        if DOSSIER_PUBLIC.resolve() not in fichier.parents or not fichier.is_file():
            self.send_error(404, "Fichier introuvable")
            return
        contenu = fichier.read_bytes()
        type_mime = mimetypes.guess_type(fichier.name)[0] or "application/octet-stream"
        if type_mime.startswith("text/") or type_mime == "application/javascript":
            type_mime += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", type_mime)
        self.send_header("Content-Length", str(len(contenu)))
        self.end_headers()
        self.wfile.write(contenu)

    def log_message(self, format, *args):
        sys.stderr.write(f"[{self.log_date_time_string()}] {format % args}\n")


if __name__ == "__main__":
    mimetypes.add_type("application/javascript", ".js")
    serveur = ThreadingHTTPServer(("localhost", PORT), Gestionnaire)
    print(f"Dashboard disponible sur http://localhost:{PORT}  (Ctrl+C pour arrêter)")
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur.")

# Backend du dashboard SteamSpy (TD1, exercice 4)
#
# Pourquoi un backend ? SteamSpy n'envoie pas l'en-tête Access-Control-Allow-Origin,
# donc le navigateur bloque les appels directs (CORS). Notre API appelle SteamSpy
# à la place du navigateur, nettoie les données et garde les réponses en cache
# pour ne pas rappeler SteamSpy à chaque fois (consigne : éviter les appels inutiles).
#
# Lancement :
#   pip install fastapi uvicorn requests
#   uvicorn main:app --reload
# Documentation : http://127.0.0.1:8000/docs

import time
from datetime import datetime

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GameScope - API SteamSpy", description="Données SteamSpy nettoyées pour le dashboard")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

URL_STEAMSPY = "https://steamspy.com/api.php"

# les deux listes de 100 jeux proposées par SteamSpy
LISTES = {
    "recents": "top100in2weeks",
    "proprietaires": "top100owned",
}

GENRES = ["Action", "Adventure", "Casual", "Indie", "RPG", "Simulation", "Strategy",
          "Sports", "Racing", "Massively Multiplayer", "Free to Play", "Early Access"]

# cache en mémoire : cle -> {"heure": ..., "reponse": ...}
cache = {}
DUREE_CACHE_LISTES = 3600        # 1 h
DUREE_CACHE_GENRES = 24 * 3600   # 24 h (le nombre de jeux par genre bouge peu)


def appeler_steamspy(parametres):
    """Appelle SteamSpy et renvoie le JSON. Erreur 502 si SteamSpy ne répond pas correctement."""
    try:
        reponse = requests.get(URL_STEAMSPY, params=parametres, timeout=15)
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=502, detail="SteamSpy est injoignable pour le moment.")
    finally:
        # SteamSpy demande au plus un appel par seconde
        time.sleep(1)

    if reponse.status_code != 200:
        raise HTTPException(status_code=502, detail="SteamSpy a répondu avec le code " + str(reponse.status_code) + ".")
    try:
        donnees = reponse.json()
    except ValueError:
        raise HTTPException(status_code=502, detail="La réponse de SteamSpy est illisible.")
    if not isinstance(donnees, dict):
        raise HTTPException(status_code=502, detail="La réponse de SteamSpy n'a pas le format attendu.")
    return donnees


def en_entier(valeur):
    """Convertit en entier positif, ou renvoie None si ce n'est pas possible."""
    try:
        n = int(valeur)
    except (ValueError, TypeError):
        return None
    if n < 0:
        return None
    return n


def lire_proprietaires(texte):
    """ "20,000,000 .. 50,000,000" -> (20000000, 50000000). None si le format est inattendu."""
    try:
        debut, fin = texte.split("..")
        mini = int(debut.replace(",", "").strip())
        maxi = int(fin.replace(",", "").strip())
    except (ValueError, AttributeError):
        return None
    if mini > maxi:
        return None
    return mini, maxi


def nettoyer_jeu(brut):
    """Transforme une ligne de SteamSpy en jeu propre, ou renvoie None si la ligne est inutilisable."""
    nom = brut.get("name")
    if not nom or not isinstance(nom, str):
        return None
    proprietaires = lire_proprietaires(brut.get("owners"))
    joueurs = en_entier(brut.get("ccu"))
    positifs = en_entier(brut.get("positive"))
    negatifs = en_entier(brut.get("negative"))
    if proprietaires is None or joueurs is None or positifs is None or negatifs is None:
        return None

    prix = en_entier(brut.get("price"))            # en centimes, sous forme de texte ("4499")
    minutes = en_entier(brut.get("average_forever"))
    remise = en_entier(brut.get("discount"))

    pct_positif = None
    if positifs + negatifs > 0:
        pct_positif = round(100 * positifs / (positifs + negatifs), 1)

    temps_heures = None
    if minutes:        # 0 veut dire "pas de donnée" chez SteamSpy (vu le 9 novembre)
        temps_heures = round(minutes / 60, 1)

    return {
        "appid": brut.get("appid"),
        "nom": nom.strip(),
        "editeur": brut.get("publisher") or "",
        "proprietaires_min": proprietaires[0],
        "proprietaires_max": proprietaires[1],
        # owners est une fourchette : on prend le milieu pour pouvoir comparer les jeux
        "proprietaires": (proprietaires[0] + proprietaires[1]) // 2,
        "joueurs": joueurs,                # pic de joueurs connectés en même temps hier
        "avis_positifs": positifs,
        "avis_negatifs": negatifs,
        "pct_positif": pct_positif,
        "prix": prix / 100 if prix is not None else None,
        "remise": remise or 0,
        "temps_heures": temps_heures,
    }


@app.get("/")
def accueil():
    return {"message": "API SteamSpy du dashboard GameScope", "documentation": "/docs"}


@app.get("/jeux")
def get_jeux(liste: str = "recents"):
    """Les 100 jeux d'une liste SteamSpy, nettoyés."""
    if liste not in LISTES:
        raise HTTPException(status_code=400, detail="Liste inconnue : " + liste)
    cle = "jeux_" + liste

    # réponse encore fraîche dans le cache : on ne rappelle pas SteamSpy
    if cle in cache and time.time() - cache[cle]["heure"] < DUREE_CACHE_LISTES:
        return cache[cle]["reponse"]

    try:
        brut = appeler_steamspy({"request": LISTES[liste]})
    except HTTPException:
        # SteamSpy ne répond pas : si on a de vieilles données, on les renvoie en le disant
        if cle in cache:
            ancienne = dict(cache[cle]["reponse"])
            ancienne["perime"] = True
            return ancienne
        raise

    jeux = []
    ignores = 0
    for ligne in brut.values():
        jeu = nettoyer_jeu(ligne) if isinstance(ligne, dict) else None
        if jeu is None:
            ignores += 1
        else:
            jeux.append(jeu)

    reponse = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "perime": False,
        "nb_ignores": ignores,
        "jeux": jeux,
    }
    cache[cle] = {"heure": time.time(), "reponse": reponse}
    return reponse


@app.get("/genres")
def get_genres():
    """Nombre de jeux suivis par SteamSpy dans chaque genre (un appel par genre)."""
    if "genres" in cache and time.time() - cache["genres"]["heure"] < DUREE_CACHE_GENRES:
        return cache["genres"]["reponse"]

    resultats = []
    en_echec = []
    for genre in GENRES:
        try:
            jeux_du_genre = appeler_steamspy({"request": "genre", "genre": genre})
        except HTTPException:
            en_echec.append(genre)
            continue
        # SteamSpy renvoie la liste complète des jeux du genre : on ne garde que le nombre,
        # le navigateur reçoit 12 nombres au lieu de plusieurs centaines de Ko
        resultats.append({"genre": genre, "nombre": len(jeux_du_genre)})

    if len(resultats) == 0:
        if "genres" in cache:
            ancienne = dict(cache["genres"]["reponse"])
            ancienne["perime"] = True
            return ancienne
        raise HTTPException(status_code=502, detail="Aucun genre n'a pu être récupéré sur SteamSpy.")

    resultats.sort(key=lambda g: g["nombre"], reverse=True)
    reponse = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "perime": False,
        "genres": resultats,
        "genres_en_echec": en_echec,
    }
    cache["genres"] = {"heure": time.time(), "reponse": reponse}
    return reponse


@app.get("/actualiser")
def actualiser():
    """Vide le cache : les prochains appels redemanderont les données à SteamSpy."""
    cache.clear()
    return {"message": "Cache vidé"}

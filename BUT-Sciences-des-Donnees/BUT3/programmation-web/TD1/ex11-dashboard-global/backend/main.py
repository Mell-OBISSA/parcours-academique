# Backend du dashboard global GameScope (TD1, exercice 11)
#
# Il regroupe les backends des exercices 4 (SteamSpy) et 8 (CheapShark), avec les
# mêmes routes, et ajoute /correspondances qui relie un même jeu dans les deux sources.
# Chaque source a ses propres erreurs : si CheapShark ne répond pas, les routes
# SteamSpy continuent de marcher (et inversement).
#
# Lancement :
#   pip install fastapi uvicorn requests
#   uvicorn main:app --reload --port 8002
# Documentation : http://127.0.0.1:8002/docs

import time
from datetime import datetime

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GameScope - API globale", description="Données SteamSpy et CheapShark pour le dashboard global")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

# cache en mémoire commun aux deux sources : cle -> {"heure": ..., "reponse": ...}
cache = {}


# ========== SteamSpy (repris de l'exercice 4) ==========

URL_STEAMSPY = "https://steamspy.com/api.php"

# les deux listes de 100 jeux proposées par SteamSpy
LISTES = {
    "recents": "top100in2weeks",
    "proprietaires": "top100owned",
}

GENRES = ["Action", "Adventure", "Casual", "Indie", "RPG", "Simulation", "Strategy",
          "Sports", "Racing", "Massively Multiplayer", "Free to Play", "Early Access"]

# cache en mémoire : cle -> {"heure": ..., "reponse": ...}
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



# ========== CheapShark (repris de l'exercice 8) ==========

URL_CHEAPSHARK = "https://www.cheapshark.com/api/1.0/"
OFFRES_PAR_BOUTIQUE = 60      # maximum autorisé par CheapShark pour une page

DUREE_CACHE_OFFRES = 3600          # 1 h
DUREE_CACHE_BOUTIQUES = 24 * 3600  # 24 h


def appeler_cheapshark(chemin, parametres=None):
    """Appelle CheapShark et renvoie la réponse (pour pouvoir lire aussi les en-têtes).
    Erreur 502 si CheapShark ne répond pas correctement."""
    try:
        reponse = requests.get(URL_CHEAPSHARK + chemin, params=parametres, timeout=15)
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=502, detail="CheapShark est injoignable pour le moment.")
    finally:
        # on espace les appels d'une seconde pour ne pas se faire bloquer
        time.sleep(1)

    if reponse.status_code == 429:
        raise HTTPException(status_code=502, detail="CheapShark limite le nombre d'appels, réessayez dans une minute.")
    if reponse.status_code != 200:
        raise HTTPException(status_code=502, detail="CheapShark a répondu avec le code " + str(reponse.status_code) + ".")
    return reponse


def lire_json(reponse):
    try:
        return reponse.json()
    except ValueError:
        raise HTTPException(status_code=502, detail="La réponse de CheapShark est illisible.")


def en_nombre(valeur):
    """ "7.49" -> 7.49. None si la valeur est illisible ou négative."""
    try:
        n = float(valeur)
    except (ValueError, TypeError):
        return None
    if n < 0:
        return None
    return n


def nettoyer_offre(brut, nom_boutique):
    """Transforme une offre CheapShark en offre propre, ou renvoie None si elle est inutilisable."""
    titre = brut.get("title")
    prix = en_nombre(brut.get("salePrice"))
    prix_normal = en_nombre(brut.get("normalPrice"))
    if not titre or prix is None or prix_normal is None:
        return None
    reduction = en_nombre(brut.get("savings"))
    if reduction is None or reduction > 100:
        reduction = 0
    metacritic = en_nombre(brut.get("metacriticScore"))
    avis_steam = en_nombre(brut.get("steamRatingPercent"))
    return {
        "titre": titre,
        "boutique": nom_boutique,
        "prix": prix,
        "prix_normal": prix_normal,
        "reduction": round(reduction, 1),
        "en_promo": str(brut.get("isOnSale")) == "1",
        # 0 veut dire "pas de note" chez CheapShark
        "metacritic": metacritic if metacritic else None,
        "avis_steam": avis_steam if avis_steam else None,
        "steam_appid": brut.get("steamAppID"),
        "deal_id": brut.get("dealID"),
    }


def get_boutiques():
    """Liste des boutiques actives : {id: nom}. Gardée 24 h en cache."""
    if "boutiques" in cache and time.time() - cache["boutiques"]["heure"] < DUREE_CACHE_BOUTIQUES:
        return cache["boutiques"]["reponse"]
    brut = lire_json(appeler_cheapshark("stores"))
    boutiques = {}
    for b in brut:
        if str(b.get("isActive")) == "1" and b.get("storeID") and b.get("storeName"):
            boutiques[str(b["storeID"])] = b["storeName"]
    cache["boutiques"] = {"heure": time.time(), "reponse": boutiques}
    return boutiques


@app.get("/offres")
def get_offres():
    """Pour chaque boutique active : le nombre d'offres estimé et ses 60 premières offres."""
    if "offres" in cache and time.time() - cache["offres"]["heure"] < DUREE_CACHE_OFFRES:
        return cache["offres"]["reponse"]

    try:
        boutiques = get_boutiques()
    except HTTPException:
        if "offres" in cache:
            ancienne = dict(cache["offres"]["reponse"])
            ancienne["perime"] = True
            return ancienne
        raise

    resultats = []
    en_echec = []
    for id_boutique, nom in boutiques.items():
        try:
            reponse = appeler_cheapshark("deals", {"storeID": id_boutique, "pageSize": OFFRES_PAR_BOUTIQUE})
            brut = lire_json(reponse)
        except HTTPException:
            en_echec.append(nom)
            continue

        offres = []
        for ligne in brut:
            offre = nettoyer_offre(ligne, nom)
            if offre is not None:
                offres.append(offre)

        # l'en-tête X-Total-Page-Count donne le nombre de pages de 60 offres :
        # nombre d'offres de la boutique ≈ pages x 60
        nb_offres = None
        pages = reponse.headers.get("X-Total-Page-Count")
        if pages is not None and pages.isdigit():
            nb_offres = int(pages) * OFFRES_PAR_BOUTIQUE

        resultats.append({"boutique": nom, "nb_offres_estime": nb_offres, "offres": offres})

    if len(resultats) == 0:
        raise HTTPException(status_code=502, detail="Aucune boutique n'a pu être interrogée sur CheapShark.")

    reponse = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "perime": False,
        "boutiques": resultats,
        "boutiques_en_echec": en_echec,
    }
    cache["offres"] = {"heure": time.time(), "reponse": reponse}
    return reponse


@app.get("/reductions")
def get_reductions(limit: int = 10):
    """Les plus fortes réductions du moment, une seule offre par jeu (la meilleure)."""
    if "reductions" in cache and time.time() - cache["reductions"]["heure"] < DUREE_CACHE_OFFRES:
        return cache["reductions"]["reponse"][:limit]

    boutiques = get_boutiques()
    brut = lire_json(appeler_cheapshark("deals", {"sortBy": "Savings", "onSale": 1, "pageSize": 60}))

    # un même jeu peut être en promo dans plusieurs boutiques : on garde sa meilleure offre
    meilleures = {}
    for ligne in brut:
        offre = nettoyer_offre(ligne, boutiques.get(str(ligne.get("storeID")), "Boutique inconnue"))
        if offre is None:
            continue
        titre = offre["titre"]
        if titre not in meilleures or offre["reduction"] > meilleures[titre]["reduction"]:
            meilleures[titre] = offre

    offres = list(meilleures.values())
    offres.sort(key=lambda o: o["reduction"], reverse=True)
    cache["reductions"] = {"heure": time.time(), "reponse": offres}
    return offres[:limit]



# ========== Nouveau : relier les deux sources ==========

JEUX_PAR_APPEL = 10    # nombre de jeux demandés en une fois à CheapShark


@app.get("/correspondances")
def get_correspondances(liste: str = "recents"):
    """Pour chaque jeu d'une liste SteamSpy, cherche ses offres sur CheapShark.

    Le lien se fait avec l'identifiant Steam du jeu : "appid" chez SteamSpy (un nombre),
    "steamAppID" chez CheapShark (un texte). C'est plus sûr que le nom du jeu,
    qui peut être écrit différemment (« DOOM » / « Doom », éditions « GOTY »...).
    """
    cle = "correspondances_" + liste
    if cle in cache and time.time() - cache[cle]["heure"] < DUREE_CACHE_OFFRES:
        return cache[cle]["reponse"]

    # sans SteamSpy on ne sait pas quels jeux chercher : l'erreur 502 est renvoyée telle quelle
    jeux = get_jeux(liste)["jeux"]

    offres_par_jeu = {}       # appid (en texte) -> liste des offres du jeu
    non_verifies = []         # appid des jeux dont on n'a pas pu demander les prix
    try:
        boutiques = get_boutiques()
    except HTTPException:
        boutiques = None

    if boutiques is None:
        non_verifies = [str(j["appid"]) for j in jeux]
    else:
        appids = [str(j["appid"]) for j in jeux]
        # CheapShark accepte plusieurs steamAppID séparés par des virgules,
        # mais renvoie au plus 60 offres : on demande les jeux par paquets de 10
        for debut in range(0, len(appids), JEUX_PAR_APPEL):
            paquet = appids[debut:debut + JEUX_PAR_APPEL]
            try:
                brut = lire_json(appeler_cheapshark("deals", {"steamAppID": ",".join(paquet), "pageSize": 60}))
            except HTTPException:
                non_verifies += paquet
                continue
            for ligne in brut:
                offre = nettoyer_offre(ligne, boutiques.get(str(ligne.get("storeID")), "Boutique inconnue"))
                if offre is not None and offre["steam_appid"]:
                    appid = str(offre["steam_appid"])
                    if appid not in offres_par_jeu:
                        offres_par_jeu[appid] = []
                    offres_par_jeu[appid].append(offre)

    lignes = []
    for jeu in jeux:
        appid = str(jeu["appid"])
        ligne = {
            "nom": jeu["nom"],
            "joueurs": jeu["joueurs"],
            "proprietaires": jeu["proprietaires"],
            "pct_positif": jeu["pct_positif"],
            "meilleur_prix": None,
            "prix_normal": None,
            "reduction": None,
            "boutique": None,
            "nb_boutiques": 0,
        }
        if appid in non_verifies:
            ligne["statut"] = "prix non vérifiés"
        elif appid not in offres_par_jeu:
            # souvent un jeu gratuit, ou vendu seulement sur Steam
            ligne["statut"] = "pas d'offre trouvée"
        else:
            offres = offres_par_jeu[appid]
            meilleure = min(offres, key=lambda o: o["prix"])
            ligne["meilleur_prix"] = meilleure["prix"]
            ligne["prix_normal"] = meilleure["prix_normal"]
            ligne["reduction"] = meilleure["reduction"]
            ligne["boutique"] = meilleure["boutique"]
            ligne["nb_boutiques"] = len(offres)
            ligne["statut"] = "en promotion" if meilleure["reduction"] > 0 else "pas en promotion"
        lignes.append(ligne)

    reponse = {
        "date": datetime.now().isoformat(timespec="seconds"),
        "cheapshark_disponible": len(non_verifies) < len(jeux),
        "nb_non_verifies": len(non_verifies),
        "jeux": lignes,
    }
    # on ne garde en cache que si tous les prix ont été vérifiés
    if len(non_verifies) == 0:
        cache[cle] = {"heure": time.time(), "reponse": reponse}
    return reponse


@app.get("/")
def accueil():
    return {"message": "API globale du dashboard GameScope", "documentation": "/docs"}


@app.get("/actualiser")
def actualiser():
    """Vide le cache des deux sources."""
    cache.clear()
    return {"message": "Cache vidé"}

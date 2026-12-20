# Backend du dashboard CheapShark (TD1, exercice 8)
#
# Même principe qu'à l'exercice 4 : notre API appelle CheapShark à la place du
# navigateur, nettoie les offres (les prix arrivent en texte) et garde les réponses
# en cache pour éviter les appels inutiles.
#
# Lancement :
#   pip install fastapi uvicorn requests
#   uvicorn main:app --reload --port 8001
# Documentation : http://127.0.0.1:8001/docs

import time
from datetime import datetime

import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GameScope - API CheapShark", description="Offres CheapShark nettoyées pour le dashboard")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

URL_CHEAPSHARK = "https://www.cheapshark.com/api/1.0/"
OFFRES_PAR_BOUTIQUE = 60      # maximum autorisé par CheapShark pour une page

cache = {}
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


@app.get("/")
def accueil():
    return {"message": "API CheapShark du dashboard GameScope", "documentation": "/docs"}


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


@app.get("/actualiser")
def actualiser():
    """Vide le cache : les prochains appels redemanderont les données à CheapShark."""
    cache.clear()
    return {"message": "Cache vidé"}

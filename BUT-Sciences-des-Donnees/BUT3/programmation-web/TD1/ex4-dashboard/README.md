# Exercice 4 : dashboard SteamSpy

Dashboard qui répond aux 5 questions du dirigeant de GameScope (partie 1), en suivant la maquette de l'exercice 2 et avec Chart.js (choisi à l'exercice 3).

![Capture du dashboard](capture.png)

## Lancer le dashboard

```powershell
cd ex4-dashboard\backend
pip install fastapi uvicorn requests
uvicorn main:app --reload
```

Puis ouvrir `dashboard/index.html` dans le navigateur (double-clic ou Live Server). Il faut une connexion internet (SteamSpy et Chart.js).

## Pourquoi un backend

- SteamSpy n'envoie pas l'en-tête `Access-Control-Allow-Origin` : le navigateur bloque les appels directs (CORS). Le backend FastAPI appelle SteamSpy à la place du navigateur.
- Éviter les appels inutiles : les listes de jeux sont gardées 1 h en cache et les genres 24 h. Les appels sont espacés d'une seconde (limite demandée par SteamSpy). Côté page, les filtres travaillent sur les données déjà reçues.
- Volume : pour un genre, SteamSpy renvoie la liste de tous ses jeux. Le backend ne garde que le nombre de jeux, la page reçoit 12 nombres.
- Le backend nettoie aussi les données : `owners` est une fourchette en texte (on prend le milieu), le prix arrive en centimes et en texte, une ligne illisible est écartée et comptée.

Routes : `/jeux?liste=recents` (top 100 des 2 dernières semaines), `/jeux?liste=proprietaires` (top 100 en propriétaires), `/genres`, `/actualiser` (vide le cache).

## Fichiers

- `backend/main.py` : l'API FastAPI
- `dashboard/index.html` : la page
- `dashboard/css/style.css` : la mise en forme
- `dashboard/js/api.js` : appels au backend et messages d'erreur
- `dashboard/js/graphiques.js` : fonctions Chart.js (barres, nuage de points)
- `dashboard/js/popularite.js` : chaque bloc du dashboard
- `dashboard/js/app.js` : lancement et bouton Actualiser

## Questions du dirigeant

| Question | Graphique | Données |
|---|---|---|
| Q1. Plus grandes communautés | barres horizontales | `top100owned`, milieu de la fourchette `owners` |
| Q2. Genres les plus représentés | barres | nombre de jeux par genre (12 genres) |
| Q3. Jeux qui mobilisent le plus | barres horizontales | `top100in2weeks`, `ccu` |
| Q4. Lien propriétaires / joueurs | nuage de points, axes log | `owners` et `ccu` |
| Q5. Temps de jeu / appréciation | nuage de points, axe X log | `average_forever` et % d'avis positifs |

Le % d'avis positifs des indicateurs est calculé sur le total des avis et pas en faisant la moyenne des % de chaque jeu, sinon un jeu avec 10 avis compterait autant qu'un jeu avec 2 millions d'avis.

## Gestion des erreurs

| Situation | Ce qui s'affiche |
|---|---|
| Backend arrêté | « Impossible de joindre le serveur des données » et bouton Réessayer dans chaque bloc |
| SteamSpy ne répond pas, rien en cache | erreur 502 du backend, message et bouton Réessayer |
| SteamSpy ne répond pas, anciennes données en cache | les anciennes données sont affichées avec un bandeau qui donne leur date |
| Ligne de données invalide | ligne écartée, le bandeau dit combien de jeux ont été ignorés |
| Temps de jeu à 0 pour tous les jeux | Q5 affiche « donnée indisponible » au lieu d'un graphique faux |
| Un genre n'a pas pu être récupéré | Q2 affiché avec les autres genres, le bandeau liste ceux qui manquent |
| Filtre ou recherche sans résultat | « Aucun jeu ne correspond » |
| Chart.js pas chargé | message dans chaque bloc graphique |

Le cas du temps de jeu est vraiment arrivé : le 9 novembre 2026, `average_forever` valait 0 pour les 100 jeux, le 7 décembre il était de nouveau rempli.

## Limites

- Le cache est en mémoire : il est vidé quand on arrête le backend.
- Les données SteamSpy sont des estimations, et le nombre de jeux suivis par genre change beaucoup d'un jour à l'autre (587 jeux de stratégie le 7 décembre contre 17 354 le 9 novembre). Q2 montre donc la répartition dans les données SteamSpy du jour.

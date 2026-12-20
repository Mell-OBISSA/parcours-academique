# Exercice 8 : dashboard CheapShark

Dashboard qui répond aux 5 questions de la partie 2 (prix et promotions), avec la maquette de l'exercice 6 et Chart.js (exercice 7).

![Capture du dashboard](capture.png)

## Lancer le dashboard

```powershell
cd ex8-dashboard-cheapshark\backend
pip install fastapi uvicorn requests
uvicorn main:app --reload --port 8001
```

Puis ouvrir `dashboard/index.html` dans le navigateur. Le port 8001 permet de lancer en même temps le backend de l'exercice 4 (port 8000). Le premier chargement prend une trentaine de secondes : le backend fait un appel par boutique, espacés d'une seconde.

## Pourquoi un backend

Comme à l'exercice 4 :

- éviter les appels inutiles : les offres sont gardées 1 h en cache, la liste des boutiques 24 h ;
- ne pas se faire bloquer : CheapShark peut répondre 429 (trop d'appels), le backend espace ses appels et renvoie un message clair si ça arrive ;
- nettoyer les données : les prix et les réductions arrivent en texte (`"7.49"`), les notes à 0 veulent dire « pas de note ».

Routes : `/offres` (pour chaque boutique active, le nombre d'offres estimé et ses 60 premières offres), `/reductions?limit=10` (plus fortes réductions, une offre par jeu), `/actualiser`.

## Fichiers

- `backend/main.py` : l'API FastAPI
- `dashboard/index.html`, `dashboard/css/style.css` : la page et sa mise en forme (même style qu'à l'exercice 4)
- `dashboard/js/api.js`, `dashboard/js/graphiques.js` : les mêmes qu'à l'exercice 4
- `dashboard/js/promotions.js` : chaque bloc du dashboard
- `dashboard/js/app.js` : lancement et bouton Actualiser

## Questions du dirigeant

| Question | Affichage | Données |
|---|---|---|
| Q1. Boutiques avec le plus d'offres | barres horizontales | en-tête `X-Total-Page-Count` x 60 pour chaque boutique |
| Q2. Réduction moyenne | indicateur | moyenne de `savings` sur toutes les offres, et sur les offres en promotion |
| Q3. Plus fortes réductions | barres horizontales, top 10 | `/deals?sortBy=Savings&onSale=1`, une offre par jeu |
| Q4. Répartition par prix | histogramme (tranches de prix) | `salePrice` |
| Q5. Différences entre boutiques | 2 diagrammes en barres, mêmes boutiques dans le même ordre | moyenne de `salePrice` et de `savings` par boutique |

Pour Q5, deux graphiques plutôt qu'un seul avec deux axes : un prix en $ et un pourcentage n'ont pas la même unité.

## Gestion des erreurs

| Situation | Ce qui s'affiche |
|---|---|
| Backend arrêté | message et bouton Réessayer dans chaque bloc |
| CheapShark ne répond pas | erreur 502 du backend, message et bouton Réessayer (anciennes données avec un bandeau si elles sont en cache) |
| Une boutique ne répond pas | les autres boutiques sont affichées, le bandeau dit laquelle manque |
| CheapShark limite les appels (429) | « réessayez dans une minute » |
| Filtres sans résultat | « Aucune offre ne correspond » |

## Limites

- On ne récupère que les 60 premières offres de chaque boutique (tri par défaut de CheapShark, ses « meilleures affaires »). Les boutiques sont comparées sur le même nombre d'offres, mais Q4 et Q5 portent sur ces offres-là, pas sur tout le catalogue. C'est écrit sous les graphiques.
- Le nombre d'offres de Q1 est une estimation à 60 offres près.

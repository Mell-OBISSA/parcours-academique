# TD1 : GameScope

GameScope accompagne des studios de jeux vidéo indépendants. Le dirigeant veut un dashboard web pour suivre le marché à partir de données publiques.

Le TD est découpé en trois parties :

1. Popularité des jeux sur Steam, avec l'API [SteamSpy](https://steamspy.com/api.php)
2. Prix et promotions, avec l'API [CheapShark](https://apidocs.cheapshark.com/)
3. Un dashboard unique qui regroupe les deux sources

## Avancement

| Exercice | Sujet | Fichier |
|---|---|---|
| 1 | Choix des visualisations (SteamSpy) | [ex1-choix-visualisations.md](ex1-choix-visualisations.md) |
| 2 | Maquette du dashboard | [ex2-maquette.md](ex2-maquette.md), [maquette/](maquette/) |
| 3 | Comparaison Chart.js, ECharts, Plotly | [ex3-comparaison-bibliotheques.md](ex3-comparaison-bibliotheques.md) |
| 4 | Développement du dashboard SteamSpy | [ex4-dashboard/](ex4-dashboard/) |
| 5 | Choix des visualisations (CheapShark) | [ex5-choix-visualisations-cheapshark.md](ex5-choix-visualisations-cheapshark.md) |
| 6 | Maquette du dashboard prix et promotions | [ex6-maquette-cheapshark.md](ex6-maquette-cheapshark.md) |
| 7 | Bibliothèque pour la partie 2 | [ex7-choix-bibliotheque.md](ex7-choix-bibliotheque.md) |
| 8 | Développement du dashboard CheapShark | [ex8-dashboard-cheapshark/](ex8-dashboard-cheapshark/) |
| 9 | Maquette du dashboard global | [ex9-maquette-globale.md](ex9-maquette-globale.md) |
| 10 | Bibliothèque pour la partie 3 | [ex10-choix-bibliotheque.md](ex10-choix-bibliotheque.md) |
| 11 | Dashboard global (SteamSpy + CheapShark) | [ex11-dashboard-global/](ex11-dashboard-global/) |

## Lancer les dashboards

Chaque dashboard a un backend FastAPI (dans son dossier `backend`) et une page dans `dashboard/index.html`. Une seule installation suffit : `pip install fastapi uvicorn requests`.

| Dashboard | Commande (dans `backend`) | Adresse de l'API |
|---|---|---|
| Exercice 4 (SteamSpy) | `uvicorn main:app --reload` | http://localhost:8000 |
| Exercice 8 (CheapShark) | `uvicorn main:app --reload --port 8001` | http://localhost:8001 |
| Exercice 11 (global) | `uvicorn main:app --reload --port 8002` | http://localhost:8002 |

Ensuite on ouvre `dashboard/index.html` dans le navigateur.

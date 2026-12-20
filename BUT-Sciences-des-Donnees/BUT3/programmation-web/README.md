# Programmation web (BUT3)

Ressource de BUT3, parcours VCOD. Concevoir des tableaux de bord web à partir de données récupérées sur des API, en partant du besoin du client jusqu'au développement, avec la gestion des erreurs et des gros volumes de données.

## Ce que j'ai fait

TD1, GameScope : un dirigeant veut suivre le marché du jeu vidéo sur Steam à partir de données publiques.

- Analyse de l'API SteamSpy avant de choisir les graphiques : format réel des champs, données manquantes ou inutilisables, contraintes d'appel (CORS, limite de requêtes).
- Choix d'une visualisation pour chaque question du dirigeant, avec la justification (comparaison, relation, répartition) et les pièges repérés : un jeu peut avoir plusieurs genres, donc pas de camembert ; le temps de jeu n'est pas toujours renseigné par l'API, il faut prévoir le cas où il manque.
- Maquette du tableau de bord : organisation des zones, indicateurs clés, filtres et états prévus (chargement, erreur, résultat vide, données partielles).
- Comparaison de trois bibliothèques JavaScript (Chart.js, Apache ECharts, Plotly.js) et choix de Chart.js, le plus léger et suffisant pour le volume de données du TD.
- Développement du dashboard SteamSpy : un petit backend FastAPI fait l'intermédiaire avec l'API (contournement du blocage CORS, cache, comptage des genres), et la page affiche les cinq questions avec Chart.js. Chaque bloc gère ses états : chargement, erreur avec un bouton Réessayer, résultat vide, donnée absente. Si SteamSpy ne répond pas, la page le dit et affiche la date des données en cache.

Partie 2, prix et promotions avec l'API CheapShark : même démarche (choix des visualisations, maquette, choix de la bibliothèque), puis un deuxième dashboard sur les promotions en cours.

Partie 3 : un dashboard global en trois onglets qui regroupe SteamSpy et CheapShark, en réutilisant le code des deux premiers.

## Le but

Apprendre à construire un outil décisionnel web dans le bon ordre : comprendre le besoin, vérifier que les données permettent d'y répondre, choisir les représentations, puis seulement développer.

## Outils

API REST (SteamSpy, CheapShark), JSON, HTML, CSS, JavaScript, Chart.js, Python (FastAPI, uvicorn, requests).

## Intérêt en entreprise

Un tableau de bord n'est utile que s'il répond aux questions de la personne qui le lit et s'il ne montre pas un chiffre faux sans le signaler. Vérifier les données avant de dessiner quoi que ce soit, et prévoir ce qui se passe quand l'API ne répond pas, c'est ce qui fait la différence entre une démo et un outil sur lequel on peut prendre une décision.

## Contenu publié

Le dossier `TD1/` contient mes réponses aux 11 exercices :
- `ex1` à `ex3` : choix des visualisations, maquette (`maquette/`) et comparaison des bibliothèques pour SteamSpy.
- `ex4-dashboard/` : le dashboard SteamSpy.
- `ex5` à `ex7` : la même démarche pour CheapShark.
- `ex8-dashboard-cheapshark/` : le dashboard prix et promotions.
- `ex9`, `ex10` : maquette et bibliothèque du dashboard global.
- `ex11-dashboard-global/` : le dashboard qui regroupe les deux sources.

Chaque dashboard a un dossier `backend/` (FastAPI) et un dossier `dashboard/` (la page). Le README de `TD1/` explique comment les lancer.

Le sujet du TD et les supports de cours ne sont pas republiés.

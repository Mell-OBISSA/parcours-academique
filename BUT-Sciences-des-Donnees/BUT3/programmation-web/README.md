# Programmation web (BUT3)

Ressource de BUT3, parcours VCOD. Concevoir des tableaux de bord web à partir de données récupérées sur des API, en partant du besoin du client jusqu'au développement, avec la gestion des erreurs et des gros volumes de données.

## Ce que j'ai fait

TD1, GameScope : un dirigeant veut suivre le marché du jeu vidéo sur Steam à partir de données publiques.

- Analyse de l'API SteamSpy avant de choisir les graphiques : format réel des champs, données manquantes ou inutilisables, contraintes d'appel (CORS, limite de requêtes).
- Choix d'une visualisation pour chaque question du dirigeant, avec la justification (comparaison, relation, répartition) et les pièges repérés : un jeu peut avoir plusieurs genres, donc pas de camembert ; le temps de jeu renvoyé vaut 0 pour tous les jeux, donc la question correspondante ne peut pas être traitée en l'état.
- Maquette du tableau de bord : organisation des zones, indicateurs clés, filtres et états prévus (chargement, erreur, résultat vide, données partielles).
- Comparaison de trois bibliothèques JavaScript (Chart.js, Apache ECharts, Plotly.js) et choix de Chart.js, le plus léger et suffisant pour le volume de données du TD.

La suite du TD (développement du tableau de bord, intégration de l'API CheapShark) est en cours.

## Le but

Apprendre à construire un outil décisionnel web dans le bon ordre : comprendre le besoin, vérifier que les données permettent d'y répondre, choisir les représentations, puis seulement développer.

## Outils

API REST (SteamSpy, CheapShark), JSON, HTML, CSS, JavaScript.

## Intérêt en entreprise

Un tableau de bord n'est utile que s'il répond aux questions de la personne qui le lit et s'il ne montre pas un chiffre faux sans le signaler. Vérifier les données avant de dessiner quoi que ce soit, et prévoir ce qui se passe quand l'API ne répond pas, c'est ce qui fait la différence entre une démo et un outil sur lequel on peut prendre une décision.

## Contenu publié

Le dossier `TD1/` contient mes réponses :
- `ex1-choix-visualisations.md` : données et visualisation pour chaque question, indicateurs complémentaires.
- `ex2-maquette.md` et `maquette/` : la maquette (page HTML et capture) avec l'explication de chaque zone.
- `ex3-comparaison-bibliotheques.md` : tableau comparatif des bibliothèques et justification du choix.

Le sujet du TD et les supports de cours ne sont pas republiés.

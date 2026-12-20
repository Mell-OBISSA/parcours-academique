# Exercice 10 : faut-il changer de bibliothèque pour le dashboard global ?

## 1. Réponse

Non, je garde **Chart.js**.

## 2. Justification

- Le dashboard global reprend les graphiques des parties 1 et 2, qui sont tous déjà faits avec Chart.js (barres, nuages de points avec axes logarithmiques, histogramme). Changer de bibliothèque obligerait à tout réécrire, sans rien gagner pour le dirigeant.
- Le seul graphique nouveau (onglet « Jeux à suivre ») est un diagramme en barres horizontales, que Chart.js sait déjà faire.
- Le volume ne change pas : 100 jeux d'un côté, environ 1 000 offres de l'autre, et les graphiques n'affichent que des agrégats ou des tops 10.
- Avec des onglets, un graphique caché ne se dessine pas à la bonne taille au départ. Chart.js se redimensionne tout seul quand son bloc devient visible (option `responsive`, activée par défaut). Je l'ai vérifié en passant d'un onglet à l'autre.
- Une seule bibliothèque à charger pour toute la page : la page reste légère.

ECharts aurait été intéressant si le dirigeant avait demandé un graphique qui relie les deux sources de façon plus visuelle (par exemple un nuage de points joueurs / réduction avec zoom sur des milliers de jeux). Ce n'est pas le cas ici.

# Exercice 3 : choix de la bibliothèque de visualisation

Il faut choisir une bibliothèque JavaScript pour dessiner les graphiques du dashboard GameScope (partie 1, données SteamSpy). Je compare les trois outils demandés : Chart.js, Apache ECharts et Plotly.js.

Avant de comparer, je rappelle ce dont le dashboard a besoin (voir exercices 1 et 2) :

- des barres horizontales triées (Q1, Q3) et des barres verticales (Q2) ;
- un nuage de points avec des axes en échelle logarithmique (Q4) ;
- des infobulles au survol pour lire la valeur exacte ;
- quelques centaines de points au maximum (top 100, une vingtaine de genres) ;
- une intégration simple dans une page HTML, sans framework.

## 1. Tableau comparatif

| Critère | Chart.js | Apache ECharts | Plotly.js |
|---|---|---|---|
| Types de graphiques | 8 types de base : barres, courbes, secteurs, anneau, radar, aire polaire, nuage de points, bulles. Le reste (heatmap par exemple) passe par des plugins | Plus de 20 types : en plus des classiques, heatmap, boîtes à moustaches, cartes, treemap, sankey, graphes. 3D avec une extension | Très large, orienté scientifique : statistiques, cartes, 3D, finance |
| Interactions | Infobulles, légende cliquable pour masquer une série. Zoom avec un plugin | Infobulles, légende, zoom et défilement (dataZoom), sélection, boîte à outils (export, vue des données) | Zoom, déplacement, sélection, export en image, tout est actif par défaut |
| Personnalisation | Couleurs, axes, échelles (dont logarithmique), animations. Suffisant pour un dashboard classique | Très poussée : thèmes, formatage des étiquettes, mise en page fine | Très poussée, avec beaucoup d'options de mise en page |
| Intégration | Un seul script, un `<canvas>`, un objet de configuration. Le plus rapide à prendre en main | Un script, une `<div>`, un objet `option`. Il faut appeler `resize()` quand la page change de taille | Un script, une `<div>`, un appel à `Plotly.newPlot()`. Simple mais bibliothèque lourde |
| Documentation | Claire, avec des exemples courts pour chaque type | Très complète, gros catalogue d'exemples modifiables en ligne | Complète, beaucoup d'exemples, souvent pensés pour la data science |
| Gros volumes | Rendu en canvas, rapide pour des volumes moyens. Plugin de décimation pour les courbes, mais ce n'est pas son point fort | Point fort : rendu progressif et échantillonnage, la doc annonce des millions de points | Traces WebGL pour les nuages de points volumineux |
| Tarif | Gratuit, licence MIT | Gratuit, licence Apache 2.0 | Gratuit, licence MIT |
| Poids et complexité | Le plus léger (environ 45 à 60 Ko compressé), très peu de concepts à apprendre | Plus lourd (environ 150 à 175 Ko compressé), beaucoup d'options | Le plus lourd : même le paquet réduit "basic" fait près de 400 Ko compressé |

## 2. Choix

Je choisis **Chart.js** pour le dashboard de la partie 1.

## 3. Justification

- **Il couvre tous les graphiques prévus dans la maquette.** Barres horizontales et verticales, nuage de points et axe logarithmique sont disponibles sans plugin. Le seul type qui en aurait demandé un, la heatmap, n'est pas dans la maquette.
- **Le volume est faible.** Le dashboard affiche au plus une centaine de jeux et une vingtaine de genres. L'avantage d'ECharts sur les millions de points ne sert à rien ici.
- **C'est le plus simple et le plus léger.** L'énoncé demande d'éviter une "usine à gaz" pour un dashboard simple. Chart.js se met en place avec un script et quelques lignes de configuration, et la page reste légère.
- **Il est gratuit** (licence MIT), comme les deux autres, donc le tarif ne départage pas.
- **Plotly.js est écarté** parce qu'il est trop lourd pour ce besoin. Ses points forts (3D, graphiques scientifiques) ne correspondent à aucune question du dirigeant.

Ce choix vaut pour la partie 1. Si les parties 2 et 3 demandent beaucoup plus de données, des heatmaps ou du zoom sur les graphiques, je reconsidérerai ECharts aux exercices 7 et 10.

## Sources

- Documentation Chart.js, performances et décimation : https://www.chartjs.org/docs/latest/general/performance.html
- Fonctionnalités d'Apache ECharts : https://echarts.apache.org/feature.html
- Plotly.js, bundles et licence : https://github.com/plotly/plotly.js
- Comparatif de bibliothèques (tailles de bundle mesurées) : https://tanstack.com/charts/latest/docs/comparison

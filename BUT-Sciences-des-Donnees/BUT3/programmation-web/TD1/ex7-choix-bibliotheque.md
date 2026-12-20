# Exercice 7 : faut-il changer de bibliothèque ?

## 1. Les nouveaux besoins nécessitent-ils une autre bibliothèque ?

Non, je garde **Chart.js**.

Graphiques demandés par la partie 2 (exercices 5 et 6) :

| Besoin | Chart.js |
|---|---|
| barres horizontales triées (Q1, Q3) | oui, déjà utilisé en partie 1 |
| diagrammes en barres par boutique (Q5) | oui |
| histogramme (Q4) | oui : un diagramme en barres avec `barPercentage: 1` et `categoryPercentage: 1` pour que les barres se touchent |
| infobulles (prix avant/après, nom complet du jeu) | oui |
| volume | au plus une quinzaine de boutiques × 60 offres, soit environ 1 000 offres, et les graphiques n'affichent que des agrégats (15 barres, 7 tranches) |

## 2. Justification

- Tous les graphiques prévus existent dans Chart.js, sans plugin.
- Le volume reste faible. Les graphiques reçoivent des valeurs déjà calculées, jamais 1 000 points. L'avantage d'ECharts pour les gros volumes ne sert donc toujours pas.
- On réutilise le code de la partie 1 (`graphiques.js`), et le dashboard global de la partie 3 n'aura qu'une seule bibliothèque à charger.
- La seule chose un peu moins pratique est l'histogramme, qui n'est pas un type à part dans Chart.js. Mais un réglage de deux options suffit, ce n'est pas une raison pour changer d'outil.

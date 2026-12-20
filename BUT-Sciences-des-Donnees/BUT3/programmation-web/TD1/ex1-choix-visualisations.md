# Exercice 1 : choix des visualisations

Partie 1 du TD1 (GameScope), données de l'API SteamSpy : `https://steamspy.com/api.php?request=...`

## Ce que renvoie l'API

Avant de choisir les graphiques, j'ai appelé l'API pour voir le format réel des données. Exemple d'une ligne renvoyée par `request=top100in2weeks` le 9 novembre 2026 :

```json
{
  "appid": 1086940,
  "name": "Baldur's Gate 3",
  "positive": 736688,
  "negative": 23974,
  "userscore": 0,
  "owners": "20,000,000 .. 50,000,000",
  "average_forever": 0,
  "average_2weeks": 0,
  "price": "4499",
  "initialprice": "5999",
  "discount": "25",
  "ccu": 54771
}
```

Quelques points à retenir sur ces champs :

| Champ | Signification | Remarque |
|---|---|---|
| `owners` | nombre estimé de propriétaires | fourchette au format texte, à convertir (milieu de la fourchette par exemple) |
| `ccu` | pic de joueurs connectés en même temps la veille | représente les joueurs actifs |
| `positive`, `negative` | nombre d'avis positifs et négatifs | `userscore` n'est pas toujours rempli (0 pour tous les jeux le 9 novembre), donc on calcule `positive / (positive + negative)` |
| `average_forever` | temps de jeu moyen en minutes | valait 0 pour les 100 jeux le 9 novembre, de nouveau rempli le 7 décembre |
| `price` | prix en centimes, au format texte | `"4499"` correspond à 44,99 $ |
| `genre` | genres du jeu | présent uniquement avec `appdetails`, donc un appel par jeu |

Endpoints utilisés : `top100owned`, `top100in2weeks`, `genre&genre=X`, `appdetails&appid=X`.

## Question 1

### a) et b) Données et visualisation pour chaque question

**1. Quels sont les jeux qui possèdent la plus grande communauté de joueurs ?**

```
Données : top100owned, champs name et owners (converti en nombre)
Graphique : barres horizontales triées, top 10
```

C'est une comparaison entre jeux, donc des barres. Je les mets à l'horizontale parce que les noms de jeux sont longs.

**2. Quels sont les genres de jeux les plus représentés ?**

```
Données : request=genre&genre=X pour chaque genre (Action, Indie, Strategy, RPG...),
          on compte le nombre de jeux renvoyés
Graphique : barres triées
```

Pas de camembert ici. Un jeu peut appartenir à plusieurs genres (Counter-Strike est classé "Action, Free To Play"), donc la somme des parts dépasserait 100 %. Je n'utilise pas non plus `appdetails` jeu par jeu pour récupérer le genre, ça ferait des centaines d'appels pour rien.

**3. Quels sont les jeux qui mobilisent le plus de joueurs ?**

```
Données : top100in2weeks, champs name et ccu
Graphique : barres horizontales triées, top 10
```

Il ne faut pas confondre avec la question 1. La communauté, ce sont les gens qui possèdent le jeu (`owners`). Les joueurs mobilisés, ce sont ceux qui jouent en ce moment (`ccu`).

**4. Existe-t-il un lien entre le nombre estimé de propriétaires d'un jeu et son nombre de joueurs ?**

```
Données : même liste de jeux, owners en X et ccu en Y
Graphique : nuage de points, axes en échelle logarithmique
```

On cherche une relation entre deux variables, donc un nuage de points. L'échelle log est nécessaire car les valeurs vont de quelques milliers à 200 millions. Comme `owners` est une fourchette, les points vont s'aligner en colonnes verticales. Ce n'est pas une erreur, il faut juste le préciser sous le graphique.

**5. Quels sont les jeux qui présentent le meilleur rapport entre temps de jeu et appréciation des joueurs ?**

```
Données : average_forever en X, pourcentage d'avis positifs en Y
Graphique : nuage de points (les jeux intéressants sont en haut à droite)
```

Point d'attention : lors de mes premiers tests, le 9 novembre 2026, `average_forever` valait 0 pour tous les jeux et la question ne pouvait pas être traitée. Le 7 décembre, la donnée était de nouveau remplie. Le dashboard doit donc gérer les deux cas : le nuage de points quand la donnée existe, un message "donnée indisponible" sinon, plutôt qu'un graphique où tous les points sont à 0 (CM, partie sur la compréhension des données).

## Question 2 : indicateurs complémentaires

| Indicateur | Calcul | Affichage |
|---|---|---|
| Pourcentage d'avis positifs | `positive / (positive + negative)` | colonne du tableau, moyenne en KPI |
| Nombre total d'avis | `positive + negative` | barres |
| Part de jeux gratuits dans le top 100 | jeux avec `price == "0"` / 100 | KPI |
| Prix moyen des jeux payants | moyenne de `price / 100` sans les gratuits | KPI |
| Jeux en promotion | `discount > 0` | KPI et liste |
| Éditeurs les plus présents | nombre de jeux par `publisher` dans le top 100 | barres |
| Joueurs connectés au total | somme des `ccu` du top 100 | KPI |

## Notes pour l'exercice 4

- SteamSpy ne renvoie pas l'en-tête `Access-Control-Allow-Origin`. Un `fetch()` lancé directement depuis le navigateur sera bloqué par CORS. Il faudra passer par un petit backend (FastAPI, comme vu en cours) qui interroge l'API à la place du navigateur.
- L'API limite à environ une requête par seconde (une par minute pour `all`). Le serveur gardera les réponses en cache, ce qui évite aussi les appels inutiles demandés dans l'énoncé.
- Le dashboard doit afficher la date de récupération et préciser que les chiffres sont des estimations.

## Récapitulatif

| Question | Type | Graphique | Champs |
|---|---|---|---|
| Plus grande communauté | comparaison | barres horizontales | `owners` |
| Genres les plus représentés | comparaison | barres | nombre de jeux par genre |
| Jeux qui mobilisent le plus | comparaison | barres horizontales | `ccu` |
| Lien propriétaires / joueurs | relation | nuage de points (log) | `owners`, `ccu` |
| Temps de jeu / appréciation | relation | nuage de points | `average_forever` (pas toujours rempli), % positifs |

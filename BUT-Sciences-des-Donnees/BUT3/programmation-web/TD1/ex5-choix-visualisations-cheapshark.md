# Exercice 5 : choix des visualisations (partie 2, CheapShark)

Données de l'API CheapShark : `https://www.cheapshark.com/api/1.0/...`, sans clé.

## Ce que renvoie l'API

Endpoints utiles :

| Endpoint | Contenu |
|---|---|
| `/stores` | liste des boutiques : `storeID`, `storeName`, `isActive` (1 ou 0), logos |
| `/deals` | liste d'offres, 60 au maximum par page (`pageSize`, `pageNumber`). Filtres : `storeID`, `onSale`, `lowerPrice`, `upperPrice`, `title`, `steamAppID`... Tri : `sortBy` (`Deal Rating`, `Savings`, `Price`, `Title`, `Store`, `recent`...) |
| `/games?title=...` | recherche d'un jeu par titre |
| `/games?id=...` | toutes les offres d'un jeu |

Une offre (`/deals`) ressemble à ça :

```json
{
  "title": "Hollow Knight",
  "dealID": "...",
  "storeID": "1",
  "gameID": "146077",
  "salePrice": "7.49",
  "normalPrice": "14.99",
  "isOnSale": "1",
  "savings": "50.033356",
  "metacriticScore": "87",
  "steamRatingPercent": "97",
  "steamAppID": "367520",
  "dealRating": "9.4"
}
```

Points à retenir :

- les prix et les pourcentages arrivent **en texte** (`"7.49"`, `"50.033356"`) : il faut les convertir en nombres ;
- les prix sont en **dollars** ;
- `savings` est déjà la réduction en % par rapport à `normalPrice` ;
- `storeID` est un numéro : il faut `/stores` pour avoir le nom de la boutique ;
- `/deals` renvoie au maximum 60 offres par appel. L'en-tête HTTP `X-Total-Page-Count` donne le nombre de pages : avec `pageSize=60`, le nombre d'offres d'une boutique vaut environ `pages × 60` ;
- `steamAppID` est le même identifiant que l'`appid` de SteamSpy : c'est ce qui permettra de relier les deux sources en partie 3.

## Question 1

### a) et b) Données et visualisation pour chaque question

**1. Quelles sont les boutiques qui proposent le plus d'offres de jeux vidéo ?**

```
Données : /stores (noms, boutiques actives)
          + /deals?storeID=X&pageSize=60 pour chaque boutique, en-tête X-Total-Page-Count
Graphique : barres horizontales triées (nombre d'offres par boutique)
```

C'est une comparaison entre boutiques, donc des barres. Le nombre est une estimation à 60 offres près, il faut l'écrire sous le graphique.

**2. Quelle est la réduction moyenne proposée sur les jeux actuellement disponibles ?**

```
Données : savings des offres récupérées (moyenne)
Affichage : KPI (un seul chiffre)
```

Une seule valeur, donc pas de graphique (piège vu en CM). Je donne deux chiffres : la moyenne sur toutes les offres (y compris celles à 0 %) et la moyenne sur les offres en promotion seulement, sinon le chiffre est difficile à interpréter.

**3. Quels sont les jeux qui bénéficient des réductions les plus importantes ?**

```
Données : /deals?sortBy=Savings&onSale=1, champs title, savings, salePrice, normalPrice, storeID
Graphique : barres horizontales, top 10, + prix avant/après dans l'infobulle et le tableau
```

Attention aux doublons : un même jeu peut être en promo dans plusieurs boutiques. On garde sa meilleure offre.

**4. Quelle est la répartition des offres selon leur prix ?**

```
Données : salePrice des offres
Graphique : histogramme (tranches de prix : 0-5 $, 5-10 $, 10-20 $, 20-30 $, 30-40 $, 40-60 $, plus de 60 $)
```

C'est la distribution d'une variable numérique : histogramme, et pas diagramme en barres classique (CM 3A).

**5. Existe-t-il des différences entre les boutiques concernant les prix et les réductions proposées ?**

```
Données : pour chaque boutique, les offres récupérées : moyenne de salePrice et de savings,
          part des offres en promotion
Graphique : deux diagrammes en barres côte à côte (prix moyen par boutique, réduction moyenne par boutique),
            mêmes boutiques dans le même ordre
```

On compare des boutiques, donc des barres. Deux graphiques plutôt qu'un seul avec deux axes : un prix en $ et un pourcentage n'ont pas la même unité.

Limite : on ne récupère pas toutes les offres de chaque boutique (certaines en ont des milliers). On prend les 60 premières offres de chaque boutique (tri par défaut de CheapShark, `Deal Rating`). Toutes les boutiques sont donc comparées sur le même nombre d'offres, mais ce sont plutôt les « bonnes affaires » de chaque boutique. Il faut l'écrire sur le dashboard.

## Question 2 : indicateurs complémentaires

| Indicateur | Calcul | Affichage |
|---|---|---|
| Nombre de boutiques actives | `isActive = 1` dans `/stores` | KPI |
| Part des offres en promotion | `isOnSale = 1` / nombre d'offres | KPI |
| Prix moyen d'une offre | moyenne de `salePrice` | KPI |
| Économie moyenne en $ | moyenne de `normalPrice - salePrice` | colonne du tableau |
| Note Metacritic / avis Steam | `metacriticScore`, `steamRatingPercent` | colonnes du tableau, pour repérer les bons jeux en promo |
| Jeux gratuits du moment | `salePrice = 0` et `normalPrice > 0` | liste |
| Prix le plus bas jamais vu | `/games?id=X`, `cheapestPriceEver` | fiche d'un jeu (pour savoir si la promo actuelle est vraiment intéressante) |

## Récapitulatif

| Question | Type | Graphique | Champs |
|---|---|---|---|
| Boutiques avec le plus d'offres | comparaison | barres horizontales | `X-Total-Page-Count` par `storeID` |
| Réduction moyenne | valeur unique | KPI | `savings` |
| Plus fortes réductions | comparaison | barres horizontales, top 10 | `savings`, `title` |
| Répartition par prix | distribution | histogramme | `salePrice` |
| Différences entre boutiques | comparaison | 2 diagrammes en barres | `salePrice`, `savings` par `storeID` |

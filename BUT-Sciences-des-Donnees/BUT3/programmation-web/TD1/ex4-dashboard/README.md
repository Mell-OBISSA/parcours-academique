# Exercice 4 : dashboard SteamSpy

Dashboard web qui répond aux questions du dirigeant de GameScope (partie 1 du TD1), en suivant la maquette de l'exercice 2 et la bibliothèque choisie à l'exercice 3 (Chart.js).

![Capture du dashboard](capture.png)

## Lancer le dashboard

Il faut Python 3.8 ou plus, rien d'autre à installer.

```powershell
cd ex4-dashboard
python serveur.py
```

Puis ouvrir http://localhost:8000 dans le navigateur. `Ctrl+C` dans le terminal pour arrêter.

Une connexion à internet est nécessaire : le serveur interroge SteamSpy et la page charge Chart.js depuis un CDN.

## Pourquoi un serveur

On ne peut pas appeler SteamSpy directement depuis la page :

- **CORS** : SteamSpy ne renvoie pas l'en-tête `Access-Control-Allow-Origin`, donc le navigateur bloque la réponse. Le serveur Python fait l'appel à la place du navigateur.
- **Éviter les appels inutiles** : SteamSpy demande au plus une requête par seconde. Le serveur garde les listes en cache pendant 1 h et les genres pendant 24 h, et espace ses appels d'au moins une seconde. Côté page, une réponse déjà reçue n'est pas redemandée quand on change un filtre.
- **Volume** : pour compter les jeux d'un genre, SteamSpy renvoie la liste complète des jeux (jusqu'à 500 Ko par genre). Le serveur fait le comptage et n'envoie au navigateur que douze nombres.

## Organisation du code

```
ex4-dashboard/
├── serveur.py              serveur local : fichiers statiques, appels SteamSpy, cache
├── public/
│   ├── index.html          structure de la page
│   ├── css/style.css       mise en forme
│   └── js/
│       ├── api.js          appels au serveur et types d'erreurs
│       ├── donnees.js      validation et calcul des indicateurs (sans lien avec la page)
│       ├── graphiques.js   graphiques Chart.js
│       └── app.js          chargement, filtres, états de chaque bloc, tableau
└── tests/
    └── donnees.test.mjs    tests unitaires de donnees.js
```

Routes du serveur :

| Route | Contenu |
|---|---|
| `GET /api/jeux?liste=recents` | top 100 des deux dernières semaines (`top100in2weeks`) |
| `GET /api/jeux?liste=proprietaires` | top 100 en nombre de propriétaires (`top100owned`) |
| `GET /api/genres` | nombre de jeux par genre, calculé par le serveur |

Chaque réponse indique la date de récupération, si elle vient du cache, et si elle est périmée.

## Questions du dirigeant

| Question | Graphique | Données |
|---|---|---|
| Q1. Plus grandes communautés | barres horizontales | `top100owned`, milieu de la fourchette `owners` |
| Q2. Genres les plus représentés | barres | nombre de jeux par genre (douze genres) |
| Q3. Jeux qui mobilisent le plus | barres horizontales | `top100in2weeks`, `ccu` |
| Q4. Lien propriétaires / joueurs | nuage de points, axes log | `owners` et `ccu` |
| Q5. Temps de jeu / appréciation | nuage de points, axe X log | `average_forever` et pourcentage d'avis positifs |

Le pourcentage d'avis positifs des indicateurs est calculé sur les totaux (somme des avis positifs / somme des avis), pas comme une moyenne des pourcentages de chaque jeu. Sinon un jeu avec 10 avis compterait autant qu'un jeu avec 2 millions d'avis.

## Gestion des erreurs

| Situation | Ce que fait le dashboard |
|---|---|
| Serveur local arrêté | message "Impossible de joindre le serveur" et bouton Réessayer dans chaque bloc |
| SteamSpy ne répond pas, pas de cache | erreur 502 renvoyée par le serveur, message et bouton Réessayer |
| SteamSpy ne répond pas, cache ancien disponible | les anciennes données sont affichées avec un bandeau qui donne leur date |
| Ligne de données invalide (nombre illisible, nom manquant) | ligne écartée, bandeau qui indique combien de jeux ont été ignorés |
| Temps de jeu à 0 pour tous les jeux | Q5 affiche "donnée indisponible" au lieu d'un graphique faux |
| Un genre n'a pas pu être récupéré | graphique Q2 affiché avec les autres genres, bandeau qui liste les genres manquants |
| Filtre ou recherche sans résultat | message "aucun jeu ne correspond" |
| Chart.js non chargé (pas d'internet) | message dans chaque bloc graphique |

Le cas du temps de jeu n'est pas théorique : le 9 novembre 2026, `average_forever` valait 0 pour les 100 jeux renvoyés par SteamSpy ; le 7 décembre, il était de nouveau rempli.

## Tests

Les fonctions de `donnees.js` ne touchent pas à la page, on peut donc les tester sans navigateur (Node.js 18 ou plus) :

```powershell
node --test
```

Le reste a été testé à la main dans le navigateur : fonctionnement normal, SteamSpy injoignable avec et sans cache, ligne invalide, temps de jeu à 0, serveur arrêté, filtres sans résultat, affichage sur écran de téléphone.

## Limites

- Le cache est en mémoire : il est vidé quand on arrête le serveur.
- Les données SteamSpy sont des estimations, et le nombre de jeux suivis par genre change dans le temps (587 jeux de stratégie le 7 décembre, contre 17 354 le 9 novembre). Le graphique Q2 montre donc la répartition dans les données SteamSpy du jour, pas sur tout Steam.

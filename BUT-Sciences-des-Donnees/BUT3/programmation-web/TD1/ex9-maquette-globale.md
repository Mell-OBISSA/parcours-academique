# Exercice 9 : maquette du dashboard global

## Le problème

Il faut réunir les deux dashboards sans perdre d'information, mais sans tout empiler sur une seule page : le dashboard de la partie 1 a 6 blocs, celui de la partie 2 en a 6 aussi, plus deux zones de filtres qui ne filtrent pas les mêmes données (des jeux d'un côté, des offres de l'autre). Tout mettre sur un seul écran donnerait une page très longue où on ne sait plus quel filtre agit sur quoi.

## Choix : trois onglets

```
+------------------------------------------------------------------------+
| En-tête : titre, les 2 sources, bouton Actualiser (les deux à la fois)  |
+------------------------------------------------------------------------+
| [ Popularité des jeux ]  [ Prix et promotions ]  [ Jeux à suivre ]      |
|      SteamSpy                 CheapShark            les deux sources    |
+------------------------------------------------------------------------+
| Ligne d'info de l'onglet : source, fiabilité, date de récupération     |
| Bandeau (données partielles, source en panne...)                       |
+--------------------------------------------------------+---------------+
|                                                        | Filtres de    |
|      contenu de l'onglet                               | l'onglet      |
|                                                        |               |
+--------------------------------------------------------+---------------+
```

**Onglet 1, Popularité (SteamSpy)** : exactement le dashboard de l'exercice 4 (indicateurs, Q1 à Q5 de la partie 1, tableau des jeux, filtres). Rien n'est retiré.

**Onglet 2, Prix et promotions (CheapShark)** : exactement le dashboard de l'exercice 8 (indicateurs, Q1 à Q5 de la partie 2, tableau des offres, filtres). Rien n'est retiré.

**Onglet 3, Jeux à suivre (les deux sources)** : la nouveauté, qui met en relation un même jeu dans les deux sources.

```
+--------------------------------------------------------+---------------+
| Indicateurs : jeux trouvés sur CheapShark (x / 100),   | Liste SteamSpy|
| jeux en promo, jeux à suivre, jeux sans offre          | (récents /    |
+--------------------------------------------------------+ propriétaires)|
| Jeux populaires actuellement en promotion              |               |
| (barres horizontales : joueurs simultanés, top 10 des  | Seulement en  |
|  jeux avec au moins 30 % de réduction)                 | promotion     |
+--------------------------------------------------------+               |
| Tableau : jeu | joueurs | propriétaires | avis (Steam)  | Recherche     |
|   | meilleur prix | prix normal | réduction | boutique |               |
|   | nb boutiques | statut                              |               |
+--------------------------------------------------------+---------------+
```

## Comment ça répond aux consignes

- **Organiser les informations de manière cohérente** : un onglet par source, plus un onglet qui les croise. Chaque onglet garde l'organisation que le dirigeant connaît déjà (indicateurs en haut, graphiques, détail en bas, filtres à droite).
- **Distinguer popularité et prix** : ce sont deux onglets différents, et chaque onglet affiche sa source sous son nom.
- **Éviter de surcharger l'interface** : une seule partie à l'écran à la fois. Les filtres sont ceux de l'onglet ouvert.
- **Faciliter la consultation** : on passe d'un onglet à l'autre en un clic, et l'onglet ouvert est gardé dans l'adresse de la page (`#promotions`), donc un rafraîchissement ou un lien envoyé revient au même endroit.
- **Mettre en relation un même jeu** : onglet 3. Le lien se fait avec l'identifiant Steam du jeu (`appid` chez SteamSpy, `steamAppID` chez CheapShark). C'est plus sûr que le nom, qui peut être écrit différemment (« DOOM » / « Doom », éditions « GOTY »...).
- **Pas de perte d'information** : tous les blocs des deux dashboards sont repris tels quels dans les onglets 1 et 2.

## Cas à prévoir

| Cas | Affichage |
|---|---|
| Jeu SteamSpy sans offre sur CheapShark (souvent un jeu gratuit, ou vendu seulement sur Steam) | ligne gardée, statut « pas d'offre trouvée », colonnes de prix à « - » |
| CheapShark ne répond pas | onglet 2 en erreur ; onglet 3 affiche quand même les jeux SteamSpy, avec un bandeau « prix indisponibles » |
| SteamSpy ne répond pas | onglet 1 en erreur ; onglet 2 marche normalement ; onglet 3 en erreur (on ne sait pas quels jeux chercher) |
| Une partie des jeux n'a pas pu être vérifiée | statut « prix non vérifiés » pour ces jeux, bandeau |

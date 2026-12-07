# Exercice 2 : maquette du dashboard

La maquette est dans le dossier `maquette/` :

- `maquette.html` : la version à ouvrir dans un navigateur
- `maquette.png` : une capture de la page

Les chiffres affichés (3,2 M, 82 %...) sont inventés. La maquette sert à valider l'organisation, pas les valeurs.

![Maquette du dashboard GameScope](maquette/maquette.png)

## Organisation

```
+---------------------------------------------------------------+
| 1. En-tête : titre, source, date de mise à jour, Actualiser   |
+-----------------------------------------------+---------------+
| 2. Indicateurs clés (4 cartes)                | 7. Filtres    |
+-----------------------+-----------------------+               |
| 3. Q1 communauté      | Q3 joueurs actifs     |               |
+-----------------------+-----------------------+               |
| 4. Q4 nuage de points | Q2 genres             |               |
+-----------------------+-----------------------+               |
| 5. Q5 temps de jeu / appréciation             |               |
+-----------------------------------------------+               |
| 6. Tableau détaillé                           |               |
+-----------------------------------------------+---------------+
```

J'ai repris la disposition vue en CM : les indicateurs en haut, les graphiques au milieu, les filtres sur le côté et le détail en bas.

## Explication des zones

**1. En-tête**

Le titre, la source (SteamSpy), un avertissement sur la fiabilité des données, la date de dernière mise à jour et un bouton pour actualiser. L'énoncé précise que les chiffres de SteamSpy sont extrapolés, donc le dirigeant doit le savoir avant de lire quoi que ce soit. La date permet de ne pas prendre des données anciennes pour des données du jour.

**2. Indicateurs clés**

Quatre cartes : joueurs connectés au total, jeu le plus joué, pourcentage moyen d'avis positifs, part de jeux gratuits. C'est ce que le dirigeant lit en premier. Je me suis limité à quatre pour que ça reste lisible.

**3. Popularité (questions 1 et 3)**

Deux graphiques en barres horizontales côte à côte : à gauche les jeux les plus possédés, à droite les plus joués. Ce sont les deux questions principales, donc je les place juste sous les indicateurs. En les mettant l'un à côté de l'autre, on voit tout de suite qu'un jeu très acheté n'est pas forcément très joué.

**4. Relation et genres (questions 4 et 2)**

À gauche, le nuage de points propriétaires / joueurs actifs avec des axes logarithmiques. Une note sous le graphique explique pourquoi les points forment des colonnes. À droite, les genres en barres, pour la raison donnée dans l'exercice 1 (un jeu peut avoir plusieurs genres).

**5. Question 5**

Au moment de la maquette, le temps de jeu valait 0 pour tous les jeux dans l'API. La maquette montre donc le message prévu dans ce cas. Quand la donnée est fournie, la zone affiche le nuage de points (voir l'exercice 4).

**6. Tableau détaillé**

Un tableau avec toutes les colonnes utiles (éditeur, propriétaires, joueurs, avis, prix, promo), triable en cliquant sur les en-têtes et paginé par 20. Il permet de lire une valeur précise et d'explorer les données, ce que demande l'énoncé.

**7. Filtres**

Choix de la liste (top récent ou top propriétaires), nombre de jeux affichés, gratuits ou payants, recherche par nom. Les filtres travaillent sur les données déjà chargées, sans refaire d'appel à l'API.

## États prévus

Chaque bloc doit gérer quatre cas en plus de l'affichage normal :

- chargement en cours
- erreur, avec un bouton pour réessayer
- aucun résultat (par exemple après un filtre)
- données partielles, signalées par un bandeau

Ça correspond à la partie gestion des erreurs du CM et ça servira directement pour l'exercice 4.

## Récapitulatif

| Zone | Contenu | Question | Représentation |
|---|---|---|---|
| 1 | en-tête | | |
| 2 | indicateurs clés | synthèse | cartes |
| 3 | communauté, joueurs actifs | Q1, Q3 | barres horizontales |
| 4 | propriétaires / joueurs, genres | Q4, Q2 | nuage de points log, barres |
| 5 | temps de jeu / appréciation | Q5 | nuage de points, ou message "donnée indisponible" si la donnée manque |
| 6 | détail | exploration | tableau triable et paginé |
| 7 | filtres | exploration | listes déroulantes, recherche |

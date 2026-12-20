# Exercice 6 : maquette du dashboard « prix et promotions »

## Organisation

```
+------------------------------------------------------------------------+
| 1. En-tête : titre, source CheapShark, prix en $, date, Actualiser      |
+--------------------------------------------------------+---------------+
| 2. Indicateurs clés (4 cartes)                         | 7. Filtres    |
|  boutiques actives | réduction moyenne | % en promo |   |  boutique     |
|  prix moyen                                            |  promo seule  |
+---------------------------+----------------------------+  prix max     |
| 3. Q1 offres par boutique | Q3 top 10 des réductions   |  recherche    |
|    (barres horizontales)  |    (barres horizontales)   |               |
+---------------------------+----------------------------+               |
| 4. Q5 prix moyen          | Q5 réduction moyenne       |               |
|    par boutique (barres)  |    par boutique (barres)   |               |
+---------------------------+----------------------------+               |
| 5. Q4 répartition des offres par tranche de prix       |               |
|    (histogramme)                                       |               |
+--------------------------------------------------------+               |
| 6. Tableau des offres : jeu, boutique, prix, prix      |               |
|    normal, réduction, Metacritic, avis Steam, lien      |               |
|    (triable, paginé par 20)                             |               |
+--------------------------------------------------------+---------------+
```

Même disposition que la maquette de la partie 1 : indicateurs en haut, graphiques au milieu, détail en bas, filtres à droite. Le dirigeant retrouve ses repères.

## Explication des zones

**1. En-tête.** Source (CheapShark), date de récupération, rappel que les prix sont en dollars, bouton Actualiser.

**2. Indicateurs clés.** Ce que le dirigeant veut savoir en premier : combien de boutiques, la réduction moyenne (Q2), la part des offres en promo et le prix moyen. Sous la réduction moyenne, une ligne précise « sur toutes les offres » ou « sur les offres en promo ».

**3. Où sont les offres et où sont les meilleures affaires.** À gauche, les boutiques qui ont le plus d'offres (Q1). À droite, les 10 plus grosses réductions (Q3). C'est ce qui permet d'« identifier rapidement les offres intéressantes », comme le demande le sujet.

**4. Comparaison des boutiques (Q5).** Deux graphiques côte à côte, avec les boutiques dans le même ordre (celui de Q1) pour qu'on puisse lire une boutique d'un graphique à l'autre.

**5. Répartition des prix (Q4).** Histogramme pleine largeur : il a 7 tranches, il a besoin de place.

**6. Tableau des offres.** Pour lire une valeur précise et ouvrir l'offre dans la boutique (lien). Triable par colonne.

**7. Filtres.** Boutique, seulement les promos, prix maximum, recherche par nom. Ils s'appliquent aux données déjà chargées (pas de nouvel appel à l'API), sauf « Actualiser ».

## États prévus

Comme pour la partie 1 : chargement, erreur avec bouton Réessayer, aucun résultat (filtre trop strict), données partielles (une boutique n'a pas répondu : on affiche les autres avec un bandeau qui la nomme).

Le premier chargement est un peu long (un appel par boutique, espacés d'une seconde) : le bloc affiche « Récupération des offres de 15 boutiques en cours... ».

## Récapitulatif

| Zone | Contenu | Question | Représentation |
|---|---|---|---|
| 2 | indicateurs | Q2 + synthèse | cartes |
| 3 | offres par boutique, top réductions | Q1, Q3 | barres horizontales |
| 4 | prix et réduction par boutique | Q5 | 2 diagrammes en barres |
| 5 | répartition des prix | Q4 | histogramme |
| 6 | détail | exploration | tableau triable et paginé |
| 7 | filtres | exploration | listes, case à cocher, recherche |

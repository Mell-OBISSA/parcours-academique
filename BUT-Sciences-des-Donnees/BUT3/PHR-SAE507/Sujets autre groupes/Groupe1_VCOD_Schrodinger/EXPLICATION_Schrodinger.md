# Groupe 1 - VCOD "Schrödinger / Jeu de la Boîte" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (BUT3 Sciences des Données, IUT d'Aurillac).

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Le jeu se présente sous la forme d'une application Windows. À chaque niveau, on dispose d'une boîte (la Boîte A) qu'on peut ouvrir autant de fois qu'on veut. Chaque ouverture affiche un nombre. En ouvrant la boîte plusieurs fois, on obtient une suite de valeurs, et il faut deviner la logique qui génère cette suite, puis la décrire dans un champ de texte.

Il y a 11 niveaux. Les réponses sont saisies dans l'application et relues par l'enseignant. Le jeu permet d'exporter l'historique des ouvertures et des réponses, ce qui nous a servi de preuve.

## Comment on a fait

Pour chaque niveau, on a ouvert la boîte un grand nombre de fois afin d'avoir assez de valeurs pour reconnaître le motif. On a ensuite distingué deux cas :

1. les niveaux où la suite est déterministe, c'est-à-dire qu'une même règle donne toujours la même valeur suivante ;
2. les niveaux où les valeurs sont tirées au hasard, et où il faut reconnaître la loi de probabilité suivie.

Pour les suites déterministes, on a repéré la règle de passage d'un terme au suivant (addition constante, multiplication constante, somme des deux précédents, etc.). Pour les niveaux aléatoires, on a regardé le type de valeurs (entiers bornés, entiers positifs, nombres réels positifs) et leur répartition pour identifier la loi.

## Les résultats, niveau par niveau

1. Suite arithmétique de raison 1 : 0, 1, 2, 3, 4, … Chaque ouverture ajoute 1.
2. Alternance de 0 et 1 : 0, 1, 0, 1, … Cycle de période 2.
3. Suite arithmétique de raison 3 : 0, 3, 6, 9, … Chaque ouverture ajoute 3.
4. Suite géométrique de raison 2 : 1, 2, 4, 8, 16, … Chaque valeur est le double de la précédente.
5. Suite géométrique de raison 1,5 : 1 ; 1,5 ; 2,25 ; 3,375 ; … Chaque valeur est la précédente multipliée par 1,5.
6. Nombres triangulaires : 0, 1, 3, 6, 10, 15, … On ajoute à chaque fois un entier consécutif de plus (plus 1, plus 2, plus 3, etc.).
7. Suite de Fibonacci : 1, 1, 2, 3, 5, 8, 13, … Chaque terme est la somme des deux précédents.
8. Loi uniforme discrète : un entier tiré au hasard entre 0 et 9, chaque valeur ayant la même probabilité.
9. Loi binomiale : paramètres estimés n = 9 et p proche de 0,55. Chaque valeur compte un nombre de succès parmi 9 essais.
10. Loi exponentielle : paramètre estimé lambda proche de 0,5. Les valeurs sont des nombres réels positifs.
11. Loi de Poisson : paramètre estimé lambda proche de 0,5. Les valeurs sont des entiers positifs ou nuls, souvent petits.

Les niveaux 1 à 7 sont donc des suites déterministes. Les niveaux 8 à 11 sont des tirages aléatoires. Pour ces derniers, la réponse attendue est surtout la loi de probabilité ; les paramètres sont estimés à partir des valeurs observées et peuvent varier un peu d'une série de tirages à l'autre.

## Les traces conservées

Le jeu permet d'exporter l'historique. On garde trois exports dans ce dossier :

1. `export_jeu_11h17.txt` : une partie complète avec nos réponses.
2. `export_jeu_11h22.txt` : une autre partie complète avec nos réponses.
3. `export_jeu_11h31_sans_reponses.txt` : un export des ouvertures sans les réponses, utile pour voir les valeurs brutes de chaque niveau.

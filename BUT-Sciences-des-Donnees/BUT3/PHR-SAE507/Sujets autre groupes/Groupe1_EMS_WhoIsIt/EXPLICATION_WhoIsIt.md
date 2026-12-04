# Groupe 1 - EMS "Who is it ?" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (BUT3 Sciences des Données, IUT d'Aurillac).

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Le but est de retrouver un joueur de rugby de la Coupe du monde 2015 qui détient un célèbre record dans son pays. On part d'une liste de 646 joueurs, et on applique une suite de 10 questions à faire dans l'ordre. Chaque question retire des joueurs. À la fin, il n'en reste qu'un seul, et c'est la réponse.

Deux règles importantes données par l'énoncé :
1. tout doit être fait en R, avec la graine aléatoire fixée à 1 ;
2. chaque question travaille sur le jeu de données obtenu à la question précédente, pas sur le jeu de départ.

L'énoncé donne aussi deux points de contrôle : il doit rester 555 lignes après la question 3, et 505 lignes après la question 5. Ils nous ont servi à vérifier qu'on ne s'était pas trompés en cours de route.

## Les données

1. `data_rugby.csv` : 646 joueurs, 9 colonnes. Six sont quantitatives (`caps`, `years_since_debut`, `age`, `approx_age_debuted`, `height_cm`, `weight_kg`) et trois sont textuelles (`team`, `name`, `position`).
2. `data_continent.csv` : la correspondance entre chaque équipe et son continent.

Détail technique : `data_rugby.csv` utilise le point-virgule comme séparateur et il est encodé en Latin-1 (à cause des accents dans certains noms). On en a tenu compte à la lecture.

## Comment on a fait, étape par étape

On a écrit un script R qui enchaîne les 10 questions. Voici ce que fait chaque étape, en clair.

1. **Question 1.** On importe les deux fichiers et on fixe la graine aléatoire à 1 (`set.seed(1)`). La graine sert à rendre le résultat du k-means (question 6) reproductible.

2. **Question 2.** On compte le nombre total de valeurs manquantes, c'est-à-dire les cases vides et les NA. On en trouve 9. Puis on supprime toutes les lignes qui ont au moins une valeur manquante. Il reste 643 joueurs.

3. **Question 3.** On supprime les joueurs dont le nombre de sélections (`caps`) est strictement inférieur à ce nombre 9. Il reste 555 joueurs. Premier point de contrôle validé.

4. **Question 4.** On construit une régression linéaire qui explique `caps` à partir des cinq autres variables quantitatives. On calcule ensuite la distance de Cook de chaque joueur, qui mesure à quel point un joueur influence le modèle. On retire les joueurs dont la distance dépasse le seuil 4/n (joueurs trop atypiques). Il reste 517 joueurs.

5. **Question 5.** On fait une analyse en composantes principales (ACP) centrée et réduite sur les six variables quantitatives, en gardant 3 axes. On stocke les coordonnées des joueurs sur ces axes dans des colonnes X1, X2 et X3. On calcule les quantiles à 1 % et à 99 % de X3, et on retire les joueurs dont X3 est en dehors de cet intervalle (les plus extrêmes sur le troisième axe). Il reste 505 joueurs. Deuxième point de contrôle validé.

6. **Question 6.** On revient aux données (sans l'ACP). On standardise les variables, puis on sépare les joueurs en 2 groupes avec la méthode des k-means.

7. **Question 7.** On compare le poids moyen des deux groupes. Le premier groupe est à 100,9 kg de moyenne, le second à 105,5 kg. On garde le groupe le plus lourd. Il reste 184 joueurs.

8. **Question 8.** On construit une nouvelle régression qui explique `caps` à partir de toutes les autres variables sauf `name`. On calcule la prédiction et le résidu de chaque joueur. Le résidu est l'écart entre le nombre de sélections réel et celui prédit par le modèle. Pour chaque équipe, on garde seulement le joueur ayant la prédiction la plus élevée. Il reste 20 joueurs, un par équipe.

9. **Question 9.** On compte le nombre de joueurs par continent et par position. Le continent le plus représenté est l'Europe, et la position la plus représentée est Full Back (arrière). On garde seulement les joueurs qui sont à la fois européens et arrières. Il reste 3 joueurs.

10. **Question 10.** On garde le joueur dont le résidu (calculé à la question 8) est positif. Il n'en reste qu'un.

## Le résultat

Le joueur restant est **Merab Kvirikashvili**, de l'équipe de **Georgia**, au poste de Full Back, avec 88 sélections.

Ce résultat est cohérent avec l'énoncé, qui parle d'un joueur détenant un célèbre record dans son pays : Merab Kvirikashvili est le meilleur réalisateur de l'histoire du rugby géorgien.

La réponse a été envoyée à M. Migdal par mail, avec le nom et le prénom du joueur.

## Pourquoi on est sûrs du résultat

1. Les deux points de contrôle de l'énoncé tombent exactement : 555 lignes après la question 3, 505 après la question 5.
2. Le pipeline se termine sur un seul joueur, comme l'énoncé l'annonce.
3. Le joueur trouvé détient bien un record national, ce qui correspond à l'indice de départ.

## Reproduire le résultat

Le script complet est dans `whoisit_solution.R`. Il se lance dans R avec les deux fichiers CSV dans le même dossier. Il contient deux vérifications automatiques qui s'arrêtent si on ne trouve pas 555 puis 505 lignes, ce qui garantit que les étapes sont faites dans le bon ordre.

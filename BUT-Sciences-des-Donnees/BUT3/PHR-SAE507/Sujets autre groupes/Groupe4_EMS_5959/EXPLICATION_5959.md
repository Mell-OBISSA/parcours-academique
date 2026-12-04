# Groupe 4 - EMS "Opération 59:59" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Opération 59:59 est un escape game multijoueur dans le navigateur, par équipe de trois, avec un compte à rebours de 59 min 59 s. Scénario : un dispositif fictif est caché dans Aurillac, il faut analyser des données interceptées, reconstituer les déplacements des suspects et neutraliser l'engin avant la fin du chrono.

Chaque agent tient un rôle et une épreuve :

- **Hacker** : le disque dur chiffré (une image avec un message caché, une archive chiffrée).
- **Géospécialiste** : les traces GPS (nettoyage de dates, distances, carte).
- **Analyste** : le désamorçage (choisir, parmi cinq éléments, le seul qui neutralise l'engin).

Une fois les trois épreuves validées, la page de synthèse réunit les trois réponses pour reconstituer une clé. Cette clé déchiffre le protocole d'arrêt, qui donne le code d'arrêt final à saisir.

Notre partie : équipe EQ06. Résultat : **mission accomplie, rang S, 0 dispositif explosé, 0 indice, 0 pénalité, en 24 min 59 s de jeu actif.**

## Comment on a fait

### Épreuve 1, Hacker : le disque dur chiffré

Un mot de passe est caché dans une image (stéganographie, outil Pillow), puis sert à ouvrir une archive chiffrée qui contient la réponse. Notre réponse pour cette partie : `VolcanNoir-Cantal-5959-Lune`.

### Épreuve 2, Géospécialiste : les traces GPS

À partir d'un relevé de traces GPS (nettoyage des formats de dates, calcul de distances avec pandas, visualisation sur une carte Folium), on reconstitue le point de rendez-vous des suspects. Notre réponse : les coordonnées `44.9179, 2.4400` (dans Aurillac).

### Épreuve 3, Analyste : le désamorçage

C'est l'épreuve data la plus poussée, et celle qu'on détaille le plus. Trois fichiers sont fournis :

1. `carnet_essais.csv` : 200 essais passés, avec pour chacun les caractéristiques d'un fil (couleur, position, tension en volts, température, type de gaine) et le résultat (`desamorce` ou `echec`).
2. `dispositif.csv` : les cinq fils du dispositif à désamorcer, décrits par les mêmes caractéristiques.
3. `dossier_essais.zip` : les pièces d'appui.

Le dispositif de notre partie :

| couleur | position | tension (V) | température (°C) | gaine |
|---|---|---|---|---|
| rouge | 1 | 5,3 | 29,4 | mate |
| vert | 2 | 3,6 | 26,1 | brillante |
| jaune | 3 | 5,9 | 33,0 | brillante |
| bleu | 4 | 3,4 | 31,2 | mate |
| violet | 5 | 4,9 | 24,7 | mate |

On a traité ça comme un problème de classification supervisée : à partir du carnet, apprendre la règle qui sépare `desamorce` de `echec`, puis l'appliquer aux cinq fils.

Un premier réflexe trompeur : la gaine. Parmi les 200 essais, 48 % des fils à gaine mate désamorcent, contre seulement 3,7 % des gaines brillantes. La gaine mate a l'air d'être la bonne réponse, mais le jeu prévient : « méfiez-vous de ce qui est offert ». Et de fait, la gaine mate ne suffit pas : beaucoup de fils mate échouent aussi.

On a donc construit un arbre de décision (critère de Gini) sur les cinq variables. La règle qui ressort, avec environ 95 % de bonnes prédictions sur le carnet, est claire :

**un fil désamorce si et seulement si sa gaine est mate ET sa tension est inférieure ou égale à environ 4,35 V.**

Appliquée aux cinq fils :

| fil | gaine | tension | verdict |
|---|---|---|---|
| rouge | mate | 5,3 | échec (tension trop haute) |
| vert | brillante | 3,6 | échec (gaine) |
| jaune | brillante | 5,9 | échec |
| **bleu** | **mate** | **3,4** | **désamorce** |
| violet | mate | 4,9 | échec (tension au-dessus du seuil) |

Un seul fil remplit les deux conditions : le **fil bleu** (position 4). C'est le piège du violet qui fait la différence : il est mate, donc tentant, mais sa tension (4,9 V) est juste au-dessus du seuil. Réponse validée par le serveur du premier coup.

### La synthèse : reconstituer la clé

La page de synthèse réunit les trois réponses (le mot de passe du hacker, les coordonnées du géospécialiste, le fil de l'analyste). Le serveur les valide et renvoie la clé de l'équipe : `SENTINELLE-5959-CANTAL`.

### Le déchiffrement du protocole et le code d'arrêt

Le protocole d'arrêt est fourni chiffré (une suite hexadécimale). On le déchiffre par un XOR répété avec la clé `SENTINELLE-5959-CANTAL`. Le texte clair obtenu :

```
PROTOCOLE D'ARRET - MODULE DE COMMANDE 5959
Code d'arret a saisir sur le panneau de neutralisation : ZENITH-4821-AURILLAC
Fin de transmission.
```

Le code d'arrêt est donc **`ZENITH-4821-AURILLAC`**. Saisi sur le panneau, il neutralise le dispositif.

## Le résultat

Mission accomplie : le dispositif est neutralisé avant la moindre détonation, Aurillac est sauvée.

- Rang : **S**
- Temps de jeu actif : **24:59**
- Dispositifs explosés : **0 / 3**
- Indices utilisés : **0**
- Pénalités : **0**

## Note de méthode

Les valeurs de cette partie (le mot de passe du hacker, les coordonnées, le fil bleu, la clé `SENTINELLE-5959-CANTAL` et le code `ZENITH-4821-AURILLAC`) sont propres à l'équipe EQ06 : chaque équipe a ses propres clés. Pour une autre équipe, les nombres changent, mais la démarche reste la même, en particulier pour le désamorçage : apprendre la règle de décision sur le carnet d'essais, se méfier du signal « trop facile » (la gaine), et vérifier chaque fil sur la règle complète (gaine mate ET tension sous le seuil).

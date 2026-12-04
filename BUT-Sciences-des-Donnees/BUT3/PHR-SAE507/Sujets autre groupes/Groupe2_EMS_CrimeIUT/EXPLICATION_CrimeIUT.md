# Groupe 2 - EMS "Crime IUT : le mystère de la cagnotte du BDE" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (BUT3 Sciences des Données, IUT d'Aurillac).

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Le jeudi 5 novembre 2026, le BDE garde 480 euros dans un tiroir. À 18h00, la trésorière constate que le tiroir est vide. L'argent a disparu dans l'après-midi. Les passages dans la salle sont enregistrés par badge, mais une heure de sortie n'a pas été enregistrée. Des témoignages ont été recueillis et une caméra surveille le couloir.

Notre mission : trouver la personne responsable et l'heure à laquelle elle a quitté la salle du BDE. La réponse doit être donnée au format "Prénom, HH:MM".

## Les fichiers fournis

1. `badges.csv` : l'historique des passages par badge (salle, date, heure d'entrée, heure de sortie).
2. `etudiants.csv` : la correspondance entre les badges et les étudiants.
3. `temoignages.csv` : les déclarations recueillies.
4. `defi_steganographie.png` : une image qui cache un indice complémentaire.

Les fichiers CSV sont séparés par des points-virgules, et les dates et heures sont écrites dans plusieurs formats (par exemple 2026-11-05 ou 05/11/2026, et 17:28 ou 17h28). On a donc commencé par uniformiser ces formats.

## Comment on a fait

### Étape 1 : la fenêtre de temps, grâce aux témoignages

Trois témoignages fixent le moment du vol :
1. Camille Durand a compté la cagnotte à 16h00 (480 euros) et l'a remise dans le tiroir.
2. Hugo Lefèvre et Lina Garnier sont partis ensemble à 17h30 et ont vérifié le tiroir : l'argent était encore là.
3. Sofia Martin, arrivée à 17h45, a trouvé le tiroir déjà vide.

Le vol a donc eu lieu entre 17h30 et 17h45.

### Étape 2 : qui était dans la salle, grâce aux badges

On a filtré les passages dans la salle du BDE le 5 novembre (en tenant compte des variantes d'écriture de la salle : BDE, Salle BDE, bde). En les triant par heure, on constate que tout le monde est sorti au plus tard à 17h30, sauf une personne : Juan Petit, entré à 17h28, dont l'heure de sortie n'est pas enregistrée. Entre 17h30 et 17h45, Juan Petit est donc seul dans la salle. C'est exactement la fenêtre du vol.

### Étape 3 : l'heure de sortie, grâce à l'image

Le badge de Juan n'ayant pas d'heure de sortie, il fallait la retrouver ailleurs. L'indice était caché dans l'image PNG par stéganographie, dans les bits de poids faible des pixels. En lisant ces bits, on trouve un en-tête "STEGZIP1" suivi d'une archive ZIP. Cette archive contient le journal de la caméra du couloir, `log_camera_couloir.csv`, qui indique :

2026-11-05, 17:50:12, caméra du couloir, sortie salle BDE, badge B1042, événement SORTIE.

Le badge B1042 est celui de Juan Petit. La caméra donne donc l'heure de sortie manquante : 17h50.

## Le résultat

La personne responsable est Juan Petit, et il a quitté la salle du BDE à 17h50.

Réponse : **Juan, 17:50**

## Reproduire le résultat

Le script `solve_crime.py` enchaîne les trois étapes et affiche la réponse. Il lit les badges, isole le passage sans heure de sortie, extrait l'archive cachée dans l'image, puis lit le journal de la caméra pour obtenir l'heure de sortie. Le journal récupéré est aussi enregistré à part dans `log_camera_couloir.csv`.

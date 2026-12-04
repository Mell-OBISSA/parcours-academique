# Groupe 2 - EMS : "Crime IUT, le mystère de la cagnotte du BDE"

Résolution du challenge EMS du Groupe 2, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Le 5 novembre 2026, 480 euros disparaissent du tiroir du BDE. À partir des passages par badge, des témoignages et d'une image, il faut trouver la personne responsable et son heure de sortie, au format "Prénom, HH:MM".

## Technique

1. Les témoignages fixent la fenêtre du vol (entre 17 h 30 et 17 h 45).
2. Les badges, après uniformisation des formats de date et d'heure, montrent une seule personne restée dans la salle sur ce créneau, sans heure de sortie enregistrée.
3. L'heure de sortie manquante est cachée dans une image PNG par stéganographie (bits de poids faible). On y trouve un en-tête `STEGZIP1` suivi d'une archive ZIP contenant le journal de la caméra du couloir.

## Résultat

Réponse : **Juan, 17:50** (Juan Petit, sorti à 17 h 50 d'après le journal de la caméra récupéré dans l'image).

## Contenu du dossier

- `solve_crime.py` : le script Python qui enchaîne les trois étapes (badges, extraction stéganographique, journal caméra).
- `EXPLICATION_CrimeIUT.md` / `explication_crimeiut.pdf` / `.tex` : l'explication détaillée.
- `log_camera_couloir_RECUPERE.csv` : le journal caméra extrait de l'image.
- `Consigne.pdf` et `Énoncé et données du crime/` : l'énoncé et les données d'origine (badges, étudiants, témoignages, image).
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

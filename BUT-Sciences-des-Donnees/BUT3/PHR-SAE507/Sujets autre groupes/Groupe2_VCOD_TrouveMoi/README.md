# Groupe 2 - VCOD : "Trouve-Moi"

Résolution du challenge VCOD du Groupe 2, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Une chasse web : on passe de page en page, chacune bloquée par un mot de passe à découvrir. Onze mots de passe au total, essais illimités. Le site est à l'adresse `https://groupea.infinityfree.me`, où l'on entre d'abord la lettre de son groupe.

## Technique

Le fil conducteur est la série Doctor Who. Chaque énigme pointe vers un terme ou un code de cet univers (chaîne BBC, acteur David Tennant, Anges Pleureurs), à retrouver en lisant la page et son code source. La dernière étape se résout par une manipulation d'URL (`final.php`).

## Résultat

Les neuf mots de passe retrouvés, dans l'ordre : `orange`, `bbc`, `David Tennant`, `AngesPleureurs`, `SCP`, `19.3.16`, `5gpp100p5`, `rouge`, puis `final.php` à placer dans l'URL pour l'écran final.

## Contenu du dossier

- `EXPLICATION_TrouveMoi.md` / `explication_trouvemoi.pdf` / `.tex` : l'explication et la liste ordonnée des mots de passe.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

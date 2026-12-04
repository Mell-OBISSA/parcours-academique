# Groupe 2 - VCOD "Trouve-Moi" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Trouve-Moi est une chasse web : on passe de page en page, et chaque page est bloquée par un mot de passe à découvrir. Le nombre d'essais est illimité, et il y a onze mots de passe au total.

On accède au jeu à l'adresse `https://groupea.infinityfree.me`, on saisit la lettre correspondant à notre groupe, puis on suit les instructions page après page.

Le fil conducteur est la série Doctor Who : on reconnaît la chaîne BBC, l'acteur David Tennant (le dixième Docteur), les Anges Pleureurs (Weeping Angels), et des références de l'univers de la série. Chaque énigme pointe vers un terme ou un code de cet univers, qu'il faut retrouver en lisant attentivement la page (texte, images, code source) et, pour la dernière, en manipulant l'URL.

## Les mots de passe, dans l'ordre

| # | Mot de passe | Piste |
|---|---|---|
| 1 | `orange` | couleur / indice d'échauffement |
| 2 | `bbc` | la chaîne qui diffuse la série |
| 3 | `David Tennant` | l'acteur du dixième Docteur |
| 4 | `AngesPleureurs` | les Weeping Angels de la série |
| 5 | `SCP` | référence demandée par l'énigme |
| 6 | `19.3.16` | code à reconstituer (format date / référence) |
| 7 | `5gpp100p5` | code mêlant chiffres et lettres, à décoder sur la page |
| 8 | `rouge` | couleur demandée |
| 9 | `final.php` | à placer dans l'URL pour atteindre l'écran final |

La dernière étape ne se résout pas par un mot de passe saisi dans un champ, mais par une manipulation d'URL : on remplace la page courante par `final.php` dans l'adresse pour accéder directement à l'écran de victoire.

## Technique

L'épreuve combine de la culture (reconnaître les références Doctor Who à partir d'indices visuels et textuels) et des réflexes web de base : lecture attentive de chaque page, inspection du code source quand l'indice n'est pas visible directement, reconstitution de codes, et manipulation de l'URL pour la dernière étape. C'est une bonne illustration de reconnaissance et d'exploration d'un site, sans attaque ni force brute (les essais sont libres, mais c'est la bonne lecture des indices qui débloque chaque page).

## Note

On a consigné ici les neuf mots de passe retrouvés, dans l'ordre de progression, jusqu'à l'écran final atteint via `final.php`. Les onze étapes annoncées incluent le test d'introduction et des variantes selon la lettre de groupe ; la démarche reste la même d'un bout à l'autre : lire la page, identifier la référence, saisir le terme exact (la casse et l'orthographe comptent, par exemple `AngesPleureurs` en un seul mot).

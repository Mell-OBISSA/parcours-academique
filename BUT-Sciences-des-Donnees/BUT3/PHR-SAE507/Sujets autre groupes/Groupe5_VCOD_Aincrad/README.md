# Groupe 5 - VCOD : "Aincrad's Hidden Floors"

Résolution du challenge VCOD du Groupe 5, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Un CTF web sur le thème Sword Art Online : "Pour t'échapper du jeu, grimpe les étages du donjon. Chaque étage franchi te livre le mot de passe du suivant." Le jeu expose une API web (JSON) et deux bases de données (relationnelle et graphe). Il est en ligne à l'adresse `https://aincrad-hidden-floors.onrender.com/`. Deux étages de trois niveaux.

## Technique

- Étage 1 : faille IDOR (lire l'inventaire d'un autre joueur via l'API), chiffre de César, requête SQL.
- Étage 2 : versioning d'API (une v1 obsolète contourne un verrou de la v2), chiffre de Vigenère, base graphe Neo4j interrogée en Cypher.

Le butin d'un niveau sert de clé au suivant, et chaque base demande de bien lire l'énoncé pour éviter les pièges (variantes de monstres, armes frappées toujours par les mêmes mains).

## Résultat

Les deux étages et leurs six niveaux sont franchis : sortie de l'Aincrad. Réponses, dans l'ordre : `11`, `Roi Kobold Grimfang`, `Croc_de_Givre`, `ABYSSE`, `Golem Morvath`, `Lance_Aurore`.

## Contenu du dossier

- `EXPLICATION_Aincrad.md` / `explication_aincrad.pdf` / `.tex` : l'explication niveau par niveau, avec les requêtes et les pièges.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

# Groupe 5 - EMS : "Mission Satoshi" (en cours)

Résolution du challenge EMS du Groupe 5, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Un escape game multijoueur conçu comme un RPG rétro. Par équipe, il faut récupérer les douze mots d'une seed phrase Bitcoin, verrouillés par six missions techniques du "Village Satoshi" (bases de données, statistiques, algorithmique).

## Technique

Les deux premières missions (rôle analyste réseau) :

- Mission 1.1, Neo4j : interrogation d'un graphe logistique (`mario_network.cypher`) avec Cypher, filtres sur les routes vers `Bowser_Castle` et les pièces récoltées.
- Mission 1.2, Douanes : filtrage du fichier `douanes.csv` (pandas) à partir des résultats précédents, puis décodage Base64 des notes d'inspecteurs (Python).

## Résultat (partiel)

Quatre des douze mots de la seed phrase obtenus : **`waluigi`**, **`noir`**, **`champignon`**, **`orbit`**. Les missions suivantes restent à faire en équipe.

## Contenu du dossier

- `EXPLICATION_MissionSatoshi.md` / `explication_missionsatoshi.pdf` / `.tex` : l'explication des deux premières missions et les mots obtenus.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

# Groupe 4 - VCOD : "Opération ONYX"

Résolution du challenge VCOD du Groupe 4, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Un jeu de piste en huit étapes. Victor Moreau, PDG condamné pour fraude, s'apprête à faire disparaître des millions par un virement frauduleux ; en tant qu'agents de l'unité ONYX, il faut infiltrer son système, retrouver ses huit clés et bloquer le virement. Après une étape d'entrée par SSH, les huit étapes s'enchaînent, chacune donnant un flag `FLAG{ONYX-...}` qui ouvre la suivante.

## Technique

Le parcours couvre un large éventail de techniques : stéganographie image et analyse de spectrogramme audio (accès SSH), manipulation de cookies, cryptanalyse XOR à clé répétée, chiffre de Vigenère, analyse de capture réseau (Wireshark), lecture de journaux système, factorisation de Fermat et signature JWT avec défi (RSA), puis statistique robuste (médiane) et déchiffrement AES-128-CBC. Chaque étape comporte un piège volontaire que l'explication signale.

## Résultat

Les huit étapes validées, flag final : **`FLAG{ONYX-FINAL-MOREAU-TOMBE-EQ4-944FD9}`** (équipe EQ4).

## Contenu du dossier

- `EXPLICATION_ONYX.md` / `explication_onyx.pdf` / `.tex` : le détail étape par étape, les valeurs saisies et les pièges évités.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

## Note

Les clés, flags et valeurs (le module `N`, la clé AES) sont propres à l'équipe EQ4 ; pour une autre équipe, ils changent, mais la démarche reste la même.

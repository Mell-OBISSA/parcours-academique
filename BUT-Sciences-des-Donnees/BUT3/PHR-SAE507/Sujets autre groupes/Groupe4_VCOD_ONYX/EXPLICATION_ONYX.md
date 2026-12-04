# Groupe 4 - VCOD "Opération ONYX" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Opération ONYX est un jeu de piste en huit étapes. Le scénario : Victor Moreau, PDG condamné pour fraude, s'apprête à faire disparaître des millions par un virement frauduleux. Nous sommes des agents de l'unité ONYX ; il faut infiltrer son système, retrouver ses huit clés et bloquer le virement.

Après une étape d'entrée (l'accès au serveur par SSH), la mission enchaîne huit étapes obligatoires. Chaque étape réussie donne un flag de la forme `FLAG{ONYX-…}` et ouvre la suivante ; on ne peut pas sauter d'étape. Chaque équipe a ses propres clés et ses propres flags.

Notre équipe : Équipe 4 (code d'accès `WB9F8C`). Les flags ci-dessous portent le suffixe `EQ4` propre à notre parcours.

Chaque étape comporte un piège volontaire. Suivre la piste la plus évidente mène à une valeur refusée. On signale ces pièges étape par étape.

## Étape 0 : l'accès au serveur (SSH)

L'identifiant SSH est caché dans une image (stéganographie) et le mot de passe dans le spectrogramme du fichier audio `transmission.wav` (on lit le texte en affichant le spectre du son avec un éditeur comme Audacity ou Sonic Visualiser).

- Identifiant : `agent-beb53`
- Mot de passe : `EXPYKW6Y`
- Connexion : `ssh -p 9999 agent-beb53@<adresse_du_serveur_ONYX>`

## Étape 1 : la combinaison du coffre

La première énigme donne la combinaison d'un coffre. La valeur à saisir est **`5063`**.

Flag : `FLAG{ONYX-1-LE-COFFRE-EVEILLE-EQ4-E7EFE7}`

## Étape 2 : le bon costume (cookie + clé)

Il faut se faire passer pour le bon rôle en posant un cookie, puis saisir une clé.

- Cookie à poser : `role=pdgFraude-DFF5`
- Clé à saisir : `EcLIPse70`
- Piège : `role=admin` est refusé. Le rôle attendu n'est pas le rôle d'administrateur « évident » mais celui construit à partir du scénario (le PDG en fraude).

Flag : `FLAG{ONYX-2-LE-BON-COSTUME-EQ4-D9CB87}`

## Étape 3 : le chiffrement XOR à clé répétée

Un message est chiffré par un XOR à clé répétée. En retrouvant la clé, on déchiffre le message.

- Clé : `MERIDIEN`
- Le message déchiffré contient le mot de l'héritier, `GRIMOIRE`, à conserver pour l'étape 4.
- Piège : la clé `ZENITH3`, qui ne diffère que d'un octet, donne un texte presque correct mais faux.

Flag : `FLAG{ONYX-3-LA-CLE-SE-REPETE-EQ4-7CA835}`

## Étape 4 : le chiffre de Vigenère

Cette étape utilise un chiffre de Vigenère dont le mot-clé est `GRIMOIRE`, récupéré à l'étape 3.

- Clé à saisir : `RIGEL`
- La validation renvoie le rappel des quatre clés obtenues jusque-là : `5063` / `EcLIPse70` / `MERIDIEN` / `RIGEL`.

Flag : `FLAG{ONYX-4-VIREMENT-BLOQUE-EQ4-7F884A}`

## Étape 5 : la capture réseau

Une capture réseau (analysable avec Wireshark) contient le mot de passe accepté, au milieu de plusieurs leurres.

- Mot de passe accepté : `EXFIL-B783A9`
- Pièges (mots de passe refusés) : `EXFIL-4C8A86`, `EXFIL-13383C`, `EXFIL-D4BAB5`, `EXFIL-09B87D`, `EXFIL-D70D54`, `EXFIL-9678DC`.

Flag : `FLAG{ONYX-5-LE-RESEAU-PARLE-EQ4-06837C}`

## Étape 6 : les journaux et le bon démarrage

Les journaux contiennent plusieurs démarrages ; il faut repérer celui en cours (identifié par son `boot_id`) et en extraire le grand entier `N` (le module RSA, utile à l'étape 7).

- `boot_id` du démarrage en cours : `b854a174`
- `N` complet :

```
121951673190512368743144788085149685436543432390202834213984210396294209884065065989696563655260566417179708450258227613322181307541254693951523797680906778905851010443339521207996189221041734388318301894586393310877421976315605210193590992558797619175482137946177173481975039205342246185871469713404532705553
```

- Pièges : les `N` d'autres démarrages sont des leurres, et la petite valeur `N=3233` (le module RSA « jouet » classique des exemples) est un piège.

Flag : `FLAG{ONYX-6-LOGS-BAVARDS-EQ4-E5D7FD}`

## Étape 7 : factorisation de Fermat et JWT signé avec défi

Rien de figé à coller ici : c'est une étape calculatoire.

1. On factorise `N` (récupéré à l'étape 6) par la méthode de Fermat, possible parce que les deux facteurs premiers `p` et `q` sont proches.
2. On calcule la clé privée RSA à partir de `p`, `q` et de l'exposant public `e = 65537`.
3. On demande un défi (un `nonce`) au serveur.
4. On signe un jeton JWT `{ role: data_admin, team_id: EQ4, nonce, exp court }` avec la clé privée, puis on le colle.

- Pièges (jetons refusés) : sans `nonce`, avec un `nonce` faux, expiré, avec une `exp` trop longue, avec `alg=none`, ou émis pour une autre équipe.

Flag : `FLAG{ONYX-7-FERMAT-A-PARLE-EQ4-537A0B}`

## Étape 8 : traces temporelles (médiane) et AES-128-CBC

La dernière étape fournit une série de traces temporelles dont la médiane donne la clé AES.

- Clé AES (médiane des traces) : `c7de0350344b33282598532fb9b3cd51`
- Piège : la **moyenne** des traces donne une fausse clé. C'est bien la **médiane** qui est attendue (elle résiste aux valeurs extrêmes).
- On déchiffre alors le flag en AES-128-CBC.

Flag déchiffré : `FLAG{ONYX-8-LA-MEDIANE-NE-MENT-PAS-EQ4-537A0B}`

Leurre refusé : `FLAG{ONYX-FAUX-AES-CBC-EQ4}`.

## Le flag final

Une fois les huit étapes validées, le parcours se termine et le virement est bloqué :

**`FLAG{ONYX-FINAL-MOREAU-TOMBE-EQ4-944FD9}`**

## Récapitulatif des compétences mobilisées

| Étape | Technique |
|---|---|
| 0 | Stéganographie image + analyse de spectrogramme audio |
| 1 | Analyse d'énigme |
| 2 | Manipulation de cookies / contrôle d'accès web |
| 3 | Cryptanalyse XOR à clé répétée |
| 4 | Chiffre de Vigenère |
| 5 | Analyse de capture réseau (Wireshark) |
| 6 | Lecture de journaux système |
| 7 | Factorisation de Fermat, RSA, signature JWT avec défi |
| 8 | Statistique robuste (médiane) + déchiffrement AES-128-CBC |

## Note de méthode

Les valeurs ci-dessus (clés, flags, `N`, clé AES) sont propres à l'Équipe 4 : chaque équipe a son propre jeu de clés et de flags. Pour une autre équipe, les valeurs changent, mais la démarche reste la même, en particulier le réflexe d'éviter à chaque étape le piège « trop évident » (`role=admin`, la moyenne au lieu de la médiane, le petit `N` jouet, le jeton JWT sans défi).

# Groupe 3 - VCOD : "Opération BLACKOUT"

Résolution du challenge VCOD du Groupe 3, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Enquête sur une fuite de données chez NEXORA Technologies, autour du projet ORION. Il faut identifier le salarié responsable, son poste et son département, l'adresse IP utilisée, les moments d'envoi, le montant financier et le volume de données exporté. L'infrastructure n'est accessible que depuis le réseau de l'école (serveur `135.116.197.181`, base PostgreSQL `nexora`), via le proxy de l'IUT.

## Technique

Investigation en plusieurs étapes, en croisant les sources :

1. reconnaissance web (`robots.txt`, code source de l'intranet) ;
2. tunnel réseau via proxy (`ncat`) puis requêtes PostgreSQL (`psql`, jointures SQL) ;
3. nettoyage et agrégation de données avec R (masse salariale par département) ;
4. reconstruction de mots de passe à partir d'une règle de la charte ;
5. décodage Base64 et déchiffrement OpenSSL (AES-256-CBC, PBKDF2) d'une pièce jointe ;
6. corrélation des journaux de connexion pour isoler les exports frauduleux.

## Résultat

Responsable identifié : **Julien Morvan, Directeur R&D**. IP `203.0.113.47`, envois chaque vendredi à 23 h 17, montant convenu 85 000 euros, volume total exporté 1 640,75 Mo.

## Contenu du dossier

- `EXPLICATION_Blackout.md` / `explication_blackout.pdf` / `.tex` : le rapport d'enquête complet, étape par étape, avec les commandes et les requêtes.
- `consignes/` et `consignes.zip` : l'énoncé d'origine (dossier de départ, fiche de connexion).
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

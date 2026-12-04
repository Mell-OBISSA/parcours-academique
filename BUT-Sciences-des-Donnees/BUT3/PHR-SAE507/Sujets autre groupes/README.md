# SAÉ 5-07 PHR - Résolution des challenges des autres groupes

BUT3 Sciences des Données, IUT d'Aurillac. SAÉ 5-07 "PHR" (Pentest, Hacking éthique et Renforcement).

Dans cette SAÉ, chaque groupe conçoit son propre challenge, puis résout ceux des autres groupes. Ce dépôt rassemble nos résolutions des challenges des cinq autres groupes. Chaque groupe propose deux épreuves : une "VCOD" (visualisation et conception d'outils, orientée données et web) et une "EMS".

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Les challenges

| Dossier | Type | Titre | Technique principale | Statut |
|---|---|---|---|---|
| `Groupe1_VCOD_Schrodinger` | VCOD | Schrödinger / Jeu de la Boîte | Suites et lois de probabilité | Résolu |
| `Groupe1_EMS_WhoIsIt` | EMS | Who is it ? | Pipeline statistique R (ACP, k-means, régression) | Résolu |
| `Groupe2_VCOD_TrouveMoi` | VCOD | Trouve-Moi | Chasse web, exploration de pages | Résolu |
| `Groupe2_EMS_CrimeIUT` | EMS | Crime IUT | Enquête, stéganographie LSB | Résolu |
| `Groupe3_VCOD_Blackout` | VCOD | Opération BLACKOUT | SQL, forensic, déchiffrement OpenSSL | Résolu |
| `Groupe3_EMS_GIA` | EMS | GIA | Jeu 3D, huit énigmes data | Résolu |
| `Groupe4_VCOD_ONYX` | VCOD | Opération ONYX | CTF crypto (RSA/Fermat, JWT, AES, XOR) | Résolu |
| `Groupe4_EMS_5959` | EMS | Opération 59:59 | Escape game, classification supervisée | Résolu (rang S) |
| `Groupe5_VCOD_Aincrad` | VCOD | Aincrad's Hidden Floors | CTF web (IDOR, César, SQL, Vigenère, Neo4j) | Résolu |
| `Groupe5_EMS_MissionSatoshi` | EMS | Mission Satoshi | Neo4j, analyse de données | En cours (4 mots sur 12) |

## Structure d'un dossier

Chaque dossier de challenge contient :

- un `README.md` qui présente le défi, la technique et le résultat ;
- une explication détaillée au format Markdown (`EXPLICATION_*.md`) et PDF (`explication_*.pdf`), avec sa source LaTeX (`.tex`) ;
- les scripts, données et traces utilisés pour la résolution, quand il y en a ;
- `GP6.pdf`, le sujet complet de l'ensemble des challenges remis par l'enseignant.

## À propos des valeurs

Plusieurs challenges génèrent leurs données ou leurs clés par équipe ou par partie (GIA, 59:59, ONYX). Les valeurs indiquées dans nos explications sont celles de notre équipe ou de notre partie ; pour une autre équipe, elles changent. Dans chaque cas, c'est la méthode qui est l'objet du travail.

# Groupe 3 - VCOD "Opération BLACKOUT" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Contexte et objectifs

NEXORA Technologies a détecté une activité suspecte autour de son projet stratégique ORION, une plateforme de maintenance prédictive dont les algorithmes et les jeux de données sont des actifs sensibles.

Notre enquête devait déterminer :

- quel salarié avait participé à la fuite des données ;
- son poste et son département ;
- l'adresse IP utilisée ;
- les moments où les données avaient été envoyées ;
- le montant financier associé ;
- le volume de données exporté.

On a procédé par étapes, en croisant le site intranet, les données RH, les comptes utilisateurs, un message chiffré et les journaux de connexion. L'infrastructure n'est accessible que depuis le réseau de l'école (serveur `135.116.197.181`, base PostgreSQL `nexora`), via le proxy de l'IUT.

## Environnement technique

| Outil | Utilisation |
|---|---|
| `ncat` | Établir un tunnel réseau vers le serveur distant via le proxy |
| `wget` | Télécharger les fichiers exposés sur le serveur |
| `psql` | Interroger la base PostgreSQL |
| SQL | Identifier les salariés et analyser les accès |
| `base64` | Décoder la pièce jointe |
| `openssl` | Déchiffrer le message récupéré |
| R | Calculer la masse salariale par département |
| Navigateur | Explorer l'intranet et les espaces utilisateurs |

Le tunnel réseau vers la base a été monté ainsi :

```
ncat -lk 127.0.0.1 15432 --sh-exec \
  "ncat --proxy proxyau.iut.uca.fr:8080 --proxy-type http 135.116.197.181 443" &
psql "host=127.0.0.1 port=15432 dbname=nexora user=enqueteur"
```

Deux comptes PostgreSQL ont servi selon les droits : `enqueteur` (données RH, départements, postes, droits d'accès) et `journaux` (journaux de connexion).

## Étape 1 : découverte des ressources accessibles

Le fichier `robots.txt` du serveur révèle des chemins sensibles :

```
Disallow: /intranet/
Disallow: /archives-paie-2026/export_paie_2026.csv
```

On télécharge le fichier de paie :

```
wget http://135.116.197.181/archives-paie-2026/export_paie_2026.csv
```

Il contient, par salarié : identifiant, poste, département, salaire mensuel, ancienneté, niveau hiérarchique. Les salaires sont écrits dans des formats hétérogènes (`3200€`, `3 550 €`, `2 750,00 €`), qu'il faut nettoyer avant tout calcul.

## Étape 2 : la masse salariale, mot de passe de la base

Le mot de passe du compte `enqueteur` est la masse salariale mensuelle du département le plus coûteux. On lit le CSV avec R (séparateur `;`), on nettoie les montants, on somme par département. Le département Recherche et développement (R&D) ressort avec :

**141 000 €**

Cette valeur sert de mot de passe PostgreSQL pour le compte `enqueteur`.

## Étape 3 : les salariés ayant accès à ORION

Une fois connecté, on croise les tables `employes`, `departements`, `postes` et `acces_serveurs` pour isoler les salariés ayant des droits de modification ou d'administration sur ORION :

```sql
SELECT e.id_employe, e.nom, e.prenom, e.email,
       d.nom_departement, p.intitule,
       a.nom_serveur, a.niveau_acces, a.date_attribution
FROM employes e
JOIN departements d ON e.id_departement = d.id_departement
JOIN postes p       ON e.id_poste = p.id_poste
JOIN acces_serveurs a ON e.id_employe = a.id_employe
WHERE a.nom_serveur ILIKE '%ORION%'
  AND a.niveau_acces IN ('lecture_ecriture', 'administrateur')
ORDER BY d.nom_departement, e.nom;
```

Cinq salariés privilégiés ressortent : Arthur Lefèvre (Responsable informatique), Virginie Wagner (Administrateur systèmes), Hélène Marchetti (Chef de projet R&D), Julien Morvan (Directeur R&D), Claire Vasseur (Ingénieur R&D senior). On retient les trois du département R&D pour la suite.

## Étape 4 : les comptes intranet

Le code source de la page de connexion de l'intranet contient un commentaire HTML révélateur :

```html
<!-- TODO dev : retirer la sauvegarde des comptes R&D avant la mise en ligne :
/sauvegardes/2026-11/comptes_rd_export.csv -->
```

Ce fichier de sauvegarde contient les identifiants, les sels et les empreintes SHA-256 des comptes R&D. La charte informatique indique que le mot de passe se construit à partir du prénom, de l'année d'embauche et d'un caractère spécial ; en appliquant cette règle, on accède aux espaces des trois salariés R&D.

- **Espace d'Hélène Marchetti** : elle avait signalé des volumes sortants anormaux sur ORION le 6 novembre. Une réponse de l'équipe cybersécurité (10 novembre) mentionne un courriel suspect avec une pièce jointe chiffrée en AES-256-CBC + PBKDF2, avec une phrase secrète inconnue à ce stade.
- **Espace de Julien Morvan** : une note contient une phrase secrète, `tamaris-K7-orage-1958-saphir`, une alerte d'activité anormale sur ORION le 9 novembre à 8 h 42, et une information bancaire (un salarié de NEXORA a reçu un transfert inhabituel de 85 000 € le samedi 7 novembre 2026).

## Étape 5 : déchiffrement de la pièce jointe

On récupère le contenu Base64 de la pièce jointe depuis l'espace authentifié, puis :

```
base64 -d piece_jointe.txt > piece_jointe.bin
file piece_jointe.bin        # openssl enc'd data with salted password
openssl enc -d -aes-256-cbc -pbkdf2 \
  -in piece_jointe.bin -out message_dechiffre.txt \
  -pass pass:'tamaris-K7-orage-1958-saphir'
```

Le message déchiffré :

```
VEGA, livraison 3/3 effectuée.
Comme convenu, les envois sont passés chaque vendredi
à 23 h 17 par votre relais 203.0.113.47.
Pour vérifier vous-même que rien ne remonte chez NEXORA :
compte journaux, mot de passe [confidentiel].
J'attends le solde de 85 000 € après validation complète
des documents. Après cela, plus de contact.
```

Il donne : un destinataire « VEGA », trois livraisons, des envois chaque vendredi à 23 h 17, l'IP de relais `203.0.113.47`, un solde de 85 000 €, et l'accès au compte `journaux`.

## Étape 6 : les journaux de connexion

Avec le compte `journaux`, on cible les exports sur ORION correspondant aux indications du message (vendredi, 23 h 17) :

```sql
SELECT *
FROM connexions
WHERE nom_serveur = 'SERVEUR_ORION'
  AND EXTRACT(ISODOW  FROM date_connexion) = 5
  AND EXTRACT(HOUR    FROM date_connexion) = 23
  AND EXTRACT(MINUTE  FROM date_connexion) = 17
ORDER BY date_connexion;
```

Trois événements correspondent exactement, tous par le salarié d'identifiant 42, depuis l'IP `203.0.113.47`, action « Export » :

| Date | Heure | Volume |
|---|---|---|
| 23/10/2026 | 23:17:08 | 412,60 Mo |
| 30/10/2026 | 23:17:41 | 538,25 Mo |
| 06/11/2026 | 23:17:12 | 689,90 Mo |

Volume total exporté : 412,60 + 538,25 + 689,90 = **1 640,75 Mo** (environ 1,64 Go).

## Étape 7 : l'identité du salarié

De retour sur le compte `enqueteur`, on identifie l'employé 42 :

```sql
SELECT e.id_employe, e.prenom, e.nom, p.intitule, d.nom_departement
FROM employes e
JOIN postes p       ON e.id_poste = p.id_poste
JOIN departements d ON e.id_departement = d.id_departement
WHERE e.id_employe = 42;
```

Résultat : **Julien Morvan, Directeur R&D**.

## Les informations finales

| Champ | Valeur |
|---|---|
| Nom et prénom | Julien Morvan |
| Poste | Directeur R&D |
| Adresse IP | 203.0.113.47 |
| Heure des envois | Chaque vendredi à 23 h 17 |
| Montant convenu | 85 000 € |
| Volume total exporté | 1 640,75 Mo |

## Conclusion

Les éléments techniques désignent Julien Morvan, Directeur R&D, comme le salarié associé aux trois exports suspects du serveur ORION (23 octobre, 30 octobre, 6 novembre 2026, à 23 h 17, depuis l'IP 203.0.113.47). Le message déchiffré annonçait exactement trois livraisons à ce créneau, par ce relais, et un solde de 85 000 € corroboré par l'alerte bancaire.

On reste prudent sur un point : les journaux prouvent l'utilisation du compte 42, pas à eux seuls l'identité physique de la personne derrière chaque connexion. Une vérification complémentaire resterait nécessaire pour établir définitivement la responsabilité individuelle et confirmer le bénéficiaire du transfert.

## Compétences mobilisées

Reconnaissance d'un environnement web (`robots.txt`, code source), tunnel réseau via proxy, requêtes SQL et jointures, nettoyage et agrégation de données (R), reconstruction de mots de passe à partir d'une règle, décodage Base64, déchiffrement OpenSSL (AES-256-CBC / PBKDF2), et corrélation de journaux d'événements.

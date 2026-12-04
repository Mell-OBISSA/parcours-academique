# Groupe 5 - VCOD "Aincrad's Hidden Floors" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Aincrad's Hidden Floors est un CTF web sur le thème Sword Art Online : on grimpe les étages d'un donjon, et chaque étage franchi livre le mot de passe du suivant. Le jeu expose une API web (réponses JSON) et deux bases de données (une relationnelle, une graphe). Il est en ligne à l'adresse `https://aincrad-hidden-floors.onrender.com/`.

Deux étages de trois niveaux chacun. Résultat : **tous les étages franchis, sortie de l'Aincrad.**

## Étage 1 : Le Tutoriel

### Niveau 1 - L'Inventaire (faille IDOR)

On interroge `/api/e1/moi`, qui renvoie notre identifiant (id 4) et l'adresse de notre inventaire : `/api/e1/inventaire?id=4`. Le serveur ne vérifie pas à qui appartient l'inventaire demandé : en changeant l'`id`, on lit les inventaires des autres joueurs. Celui de l'id 1, "Cesar" (rôle admin), contient la "Clé du Grimoire" avec le champ `cle_grimoire: 11`.

Réponse : **11**.

### Niveau 2 - Le Grimoire codé (chiffre de César)

Le grimoire est chiffré par un simple décalage de l'alphabet, de la valeur trouvée au niveau 1 (11, cohérent avec l'admin "Cesar"). On déchiffre le fichier en décalant chaque lettre de 11 positions en arrière. Le texte clair donne le nom du gardien de l'étage.

Réponse : **Roi Kobold Grimfang**.

### Niveau 3 - La faiblesse du Boss (SQL)

La base du boss contient trois tables : `Joueurs`, `Attaques` (joueur, arme, élément, dégâts) et `Faiblesses_Monstres` (éléments craints par chaque monstre). On interroge via une console SQL (`POST /api/sql`).

Piège : il existe de nombreuses variantes de Grimfang. Le gardien exact est "Roi Kobold Grimfang", qui craint l'élément **Glace** (et non "Eau", qui correspond à d'autres variantes). Parmi les attaques d'élément Glace dépassant 90 dégâts, une seule arme apparaît.

```sql
SELECT arme, COUNT(*), MAX(degats)
FROM Attaques
WHERE element = 'Glace' AND degats > 90
GROUP BY arme;
```

Résultat unique : **Croc_de_Givre**.

## Étage 2 : Le Labyrinthe des Golems

### Niveau 1 - Les Coffres scellés (versioning d'API)

L'API de l'étage est en `/api/e2/...`. `/api/e2/aide` documente la v2 et mentionne qu'une v1 est obsolète et non documentée. Le coffre du Gardien (`/api/e2/coffres/3`) est verrouillé en v2 (erreur 403), mais la v1 oubliée l'expose encore : `/api/e2/v1/coffres/3`.

Ce coffre contient :
- un Sceau du Labyrinthe, code `ABYSSE` (la réponse) ;
- un Parchemin : "Le second grimoire est chiffré avec le chiffre de Vigenère. Sa clé est le nom de l'arme qui a terrassé le gardien du premier étage, en majuscules, sans le symbole `_`." Autrement dit `CROCDEGIVRE`.

Réponse : **ABYSSE**.

### Niveau 2 - Le second Grimoire (chiffre de Vigenère)

Le second grimoire est chiffré par un chiffre de Vigenère dont la clé est `CROCDEGIVRE` (donnée par le parchemin). Les espaces et la ponctuation ne consomment aucune lettre de la clé. On déchiffre le fichier avec cette clé : le texte clair donne le nom du gardien du Labyrinthe et précise que ses archives sont un graphe de noeuds.

Réponse : **Golem Morvath**.

### Niveau 3 - La dernière faiblesse (Neo4j / Cypher)

Les archives du gardien sont une base graphe Neo4j, interrogée en Cypher (`POST /api/cypher`). Modèle :

```
(Joueur)-[:A_LANCE]->(Attaque)-[:AVEC]->(Arme)-[:DE_ELEMENT]->(Element)
(Attaque)-[:CONTRE]->(Monstre)-[:CRAINT]->(Element)
```

Le grimoire précise l'arme recherchée : parmi les éléments que craint Morvath (Foudre et Lumiere), une seule arme l'a vraiment blessé, celle qui a été maniée contre lui par au moins trois aventuriers différents. Les autres l'ont frappé souvent, mais toujours par les mêmes mains.

```cypher
MATCH (j:Joueur)-[:A_LANCE]->(a:Attaque)-[:AVEC]->(w:Arme)-[:DE_ELEMENT]->(e:Element),
      (a)-[:CONTRE]->(m:Monstre {nom:'Golem Morvath'}),
      (m)-[:CRAINT]->(e)
RETURN w.nom AS arme, count(DISTINCT j) AS nb_joueurs
ORDER BY nb_joueurs DESC;
```

Résultat : `Lance_Aurore` (3 aventuriers distincts), `Epee_Solaire` (2), `Marteau_Orage` (1). Une seule arme atteint trois aventuriers différents.

Réponse : **Lance_Aurore**.

## Le résultat

Les deux étages et leurs six niveaux sont franchis : on s'échappe de l'Aincrad.

## Compétences mobilisées

| Niveau | Technique |
|---|---|
| 1.1 | Faille IDOR (contrôle d'accès cassé sur une API) |
| 1.2 | Chiffre de César |
| 1.3 | SQL (jointures, agrégation, piège sur le nom exact du monstre) |
| 2.1 | Versioning d'API (une v1 obsolète contourne la v2) |
| 2.2 | Chiffre de Vigenère |
| 2.3 | Base graphe Neo4j / Cypher (parcours de relations, comptage distinct) |

Le fil rouge du jeu est bien conçu : le butin d'un niveau sert de clé au suivant (la clé 11 déchiffre le grimoire, l'arme Croc_de_Givre devient la clé Vigenère CROCDEGIVRE), et chaque base de données demande de bien lire l'énoncé pour éviter les pièges (variantes de Grimfang, armes frappées toujours par les mêmes mains).

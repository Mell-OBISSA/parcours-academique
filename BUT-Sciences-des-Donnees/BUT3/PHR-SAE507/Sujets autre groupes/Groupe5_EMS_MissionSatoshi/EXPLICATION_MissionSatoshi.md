# Groupe 5 - EMS "Mission Satoshi" : notre résolution (en cours, 4 mots sur 12)

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

Mission Satoshi est un escape game multijoueur conçu comme un RPG rétro. Par équipe de 3 à 6, il faut récupérer le plus vite possible les douze mots d'une seed phrase Bitcoin, verrouillés par six missions techniques réparties dans le « Village Satoshi » (bases de données, statistiques, algorithmique).

Ce document couvre les deux premières missions (rôle analyste réseau), qui donnent les **quatre premiers mots** de la seed phrase. Les missions suivantes restent à faire.

## Mission 1.1 : Neo4j (le réseau logistique)

On exploite le fichier `mario_network.cypher`, qui décrit le réseau logistique du Royaume sous forme de graphe (Neo4j). À partir du mémo de la Princesse, on identifie les conditions de filtrage : les routes longues menant à `Bowser_Castle` et le nombre de pièces récoltées. En interrogeant le graphe avec Cypher, on identifie le personnage recherché et la couleur du tuyau qu'il empruntait le plus souvent.

Mots obtenus : **`waluigi`** et **`noir`**.

## Mission 1.2 : Douanes (le convoi suspect)

On analyse le fichier `douanes.csv` en réutilisant les résultats de la première mission pour cibler les convois. On filtre les données selon le personnage (`waluigi`) et le tuyau (`noir`), puis on décode les notes des inspecteurs avec Python et la méthode Base64. Cela isole un convoi suspect et fournit les deux mots suivants.

Mots obtenus : **`champignon`** et **`orbit`**.

## Bilan d'étape

| Mission | Technique | Mots |
|---|---|---|
| 1.1 Neo4j | Interrogation d'un graphe (Cypher), filtres sur routes et pièces | `waluigi`, `noir` |
| 1.2 Douanes | Pandas / filtrage CSV + décodage Base64 (Python) | `champignon`, `orbit` |

Quatre des douze mots de la seed phrase sont obtenus : `waluigi`, `noir`, `champignon`, `orbit`. Les compétences mobilisées (bases de données graphe, analyse de données, décodage Python) correspondent à l'esprit du défi. Les missions suivantes, qui débloquent les huit mots restants, sont à poursuivre en équipe.

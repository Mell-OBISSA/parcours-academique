# Entrepôt de données et intégration ETL (SAE 3.02)

Projet de BUT2, parcours VCOD. Concevoir un entrepôt de données et l'alimenter à partir de sources hétérogènes, puis produire les éléments de restitution.

## Ce que j'ai fait

- Analyse du besoin et conception du modèle de données : modèle conceptuel (MCD) puis schéma de l'entrepôt adapté à l'analyse décisionnelle.
- Écriture des scripts SQL de création des tables et d'insertion des données.
- Mise en place de flux d'intégration (ETL) avec Talend Open Studio pour extraire, transformer et charger les données dans l'entrepôt.
- Rédaction d'un rapport de projet (contexte, modélisation, choix techniques, résultats).

## Le but

Rassembler des données dispersées dans une structure unique, propre et pensée pour l'analyse, de façon à pouvoir produire des indicateurs fiables. C'est le passage d'un ensemble de fichiers et de bases séparés à une source de vérité exploitable pour le pilotage.

## Outils

SQL, Talend Open Studio (ETL), modélisation de données (MCD, schéma en étoile), rédaction technique.

## Intérêt en entreprise

C'est exactement la brique de base d'un système décisionnel. Toute organisation qui veut suivre son activité (ventes, ressources humaines, qualité, suivi de dossiers) a besoin de centraliser ses données dans un entrepôt alimenté automatiquement. Je réutilise directement ces compétences dans mon alternance, où j'administre et fais évoluer une chaîne complète source vers entrepôt vers tableaux de bord.

## Contenu publié

Le code SQL est dans `code/` :
- `schema-source.sql` : le schéma de la base source intégrée (8 tables : clients, commandes, détail des commandes, produits, fournisseurs, employés, messagers, catégories). Version remise au propre, avec les clés primaires et les relations (clés étrangères) explicitées pour rendre le modèle relationnel lisible.

Les données (fournies par la formation), les installeurs Talend et les supports de cours ne sont pas republiés. Le modèle décisionnel (MCD, schéma de l'entrepôt) et le rapport pourront être ajoutés sous forme de diagramme propre.

# Collecte automatisée de données web (SAE 4-02)

Projet de BUT2, parcours VCOD. Récupérer automatiquement des données depuis le web et les préparer pour l'analyse.

## Ce que j'ai fait

- Mise en place d'une collecte automatisée de données depuis des pages ou des sources web.
- Nettoyage et structuration des données récupérées pour les rendre exploitables.
- Organisation du traitement de façon à pouvoir le relancer (collecter, nettoyer, enregistrer).

## Le but

Constituer un jeu de données à partir de sources qui ne fournissent pas de fichier prêt à l'emploi, en automatisant la récupération plutôt qu'en copiant à la main.

## Outils

Python, collecte web (scraping, requêtes), nettoyage et structuration de données.

## Intérêt en entreprise

Beaucoup de données utiles ne sont disponibles que sur le web, sans export propre : prix de concurrents, annonces, indicateurs publics. Savoir les collecter proprement et de façon automatisée, puis les mettre en forme, permet d'alimenter une analyse ou un tableau de bord avec des données qu'on n'aurait pas autrement. C'est aussi une question de rigueur : collecter en respectant les règles d'usage des sites et la réglementation sur les données.

## Contenu publié

Le code est dans `code/` :
- `scraping_ligue1.py` : collecte des données de la Ligue 1 (classement, buteurs, passeurs depuis Wikipedia, budgets des clubs depuis Sportune), chacune enregistrée en CSV. Version remise au propre : le code d'origine répétait le téléchargement pour chaque table, tout est désormais factorisé en deux fonctions.

Outils : Python, requests, BeautifulSoup, pandas. Les données récupérées ne sont pas republiées.

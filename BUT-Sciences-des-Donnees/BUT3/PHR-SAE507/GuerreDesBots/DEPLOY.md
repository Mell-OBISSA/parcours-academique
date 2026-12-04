# Déploiement du challenge : La Guerre des Bots

Ce challenge est un exercice d'analyse de données. Il n'y a pas de serveur ni de site à lancer. Déployer veut donc dire préparer l'environnement qui permet d'ouvrir et d'analyser les données, puis vérifier que tout se charge correctement.

## Prérequis

1. Python 3 (testé avec la version 3.10).
2. La bibliothèque pandas (testée avec la version 2.3.3).
3. La bibliothèque matplotlib, seulement si vous voulez regénérer les graphiques. Elle n'est pas nécessaire pour résoudre le challenge.

## Étape 1 : récupérer le projet

Depuis le dépôt Git, au choix :

```
git clone https://github.com/Mell-OBISSA/PHR-SAE507-GuerreDesBots.git
```

ou téléchargez l'archive ZIP du dépôt et décompressez-la.

Placez-vous ensuite dans le dossier du projet :

```
cd PHR-SAE507-GuerreDesBots
```

## Étape 2 : installer les dépendances

```
pip install pandas matplotlib
```

## Étape 3 : vérifier que les données se chargent

```
python -c "import pandas as pd; print(pd.read_csv('donnees/comptes.csv').shape, pd.read_csv('donnees/posts.csv').shape)"
```

Le résultat attendu est de l'ordre de 60 comptes et 4592 publications. Si ces deux nombres s'affichent, le déploiement est bon.

## Étape 4 : vérifier la résolution


```
python outils/demo_resolution.py
```

Il affiche la liste des comptes identifiés comme bots, le compte meneur et le code trouvé. Le résultat attendu est détaillé dans `SOLUCE.md`.

## Regénérer les données (facultatif)

Les deux fichiers CSV sont fabriqués par un script, de façon reproductible grâce à une graine fixée à 2026. Pour les reconstruire à l'identique :

```
python outils/generer_donnees.py
```

## Ce qui est transmis aux camarades le jour du Challenge

Seulement le fichier `INSTRUCTIONS.md` et le dossier `donnees/`. Les fichiers de solution ne sont pas transmis : `SOLUCE.md`, le dossier `solution_figures/` et le dossier `outils/`.

## Déploiement testé

Testé le 16 novembre 2026 sous Windows, avec Python 3.10.12 et pandas 2.3.3. Le chargement des données et le script de résolution fonctionnent sans erreur.

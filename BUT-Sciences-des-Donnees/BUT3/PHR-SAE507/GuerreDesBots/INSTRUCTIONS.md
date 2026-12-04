# Instructions du challenge : La Guerre des Bots

## Contexte

À l'approche d'une élection fictive à Aurillac, le hashtag #AurillacMerite2026 devient viral. On soupçonne qu'une partie de cette agitation ne vient pas de vrais utilisateurs, mais de comptes automatisés. On vous confie un échantillon de comptes et de publications. À vous d'enquêter.

## Objectif

1. Déterminer quels comptes sont des bots, et le justifier avec des éléments chiffrés tirés des données.
2. Retrouver un code secret au format PHR{...} dissimulé dans les données. Ce code est la preuve que vous avez réussi.

## Les données

Les données se trouvent dans le dossier `donnees/`, sous forme de fichiers CSV. À vous de les ouvrir et de les comprendre.

Toutes les données sont inventées. Aucun compte réel, aucune personne, aucun parti et aucune élection réelle ne sont concernés.

## Mise en place dans le terminal

1. Installez Python 3 s'il n'est pas déjà présent, depuis https://www.python.org. Vérifiez la version :

```
python --version
```

Elle doit afficher 3 quelque chose. Sous Windows, si `python` ne répond pas, utilisez `py --version`.

2. Installez les bibliothèques. pandas sert à lire et analyser des données. matplotlib sert à tracer des graphiques.

```
pip install pandas
pip install matplotlib
```

## Ce que vous devez rendre

1. Votre méthode et les éléments que vous avez analysés.
2. La liste des comptes que vous classez comme bots, avec les chiffres qui le justifient.
3. Le code PHR{...} et la façon dont vous l'avez obtenu.
4. Vos propositions pour détecter et limiter ce type d'activité.

## Compétences utiles

Python, traitement de texte, statistiques, visualisation, et classification si vous le souhaitez.

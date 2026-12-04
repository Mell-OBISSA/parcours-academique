# Groupe 1 - VCOD : "Schrödinger / Jeu de la Boîte"

Résolution du challenge VCOD du Groupe 1, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Une application propose onze niveaux. À chaque niveau, on ouvre une boîte autant de fois qu'on veut : chaque ouverture affiche un nombre. Il faut deviner la logique qui génère la suite de valeurs et la décrire.

## Technique

On ouvre la boîte un grand nombre de fois pour reconnaître le motif, en distinguant deux cas :

- les suites déterministes (addition constante, multiplication constante, nombres triangulaires, Fibonacci) ;
- les tirages aléatoires, où il faut reconnaître la loi de probabilité (uniforme discrète, binomiale, exponentielle, Poisson) et estimer ses paramètres.

## Résultat

Les onze niveaux sont identifiés (voir le détail dans l'explication) : suites arithmétiques et géométriques, nombres triangulaires, Fibonacci, puis lois uniforme, binomiale, exponentielle et de Poisson.

## Contenu du dossier

- `EXPLICATION_Schrodinger.md` / `explication_schrodinger.pdf` / `.tex` : l'explication niveau par niveau.
- `export_jeu_11h17.txt`, `export_jeu_11h22.txt`, `export_jeu_11h31_sans_reponses.txt` : les exports de parties conservés comme traces.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

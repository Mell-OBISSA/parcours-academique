# Groupe 1 - EMS : "Who is it ?"

Résolution du challenge EMS du Groupe 1, dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

À partir d'un jeu de données de joueurs de rugby et d'un fichier de correspondance continent, il faut identifier un joueur précis en suivant une série de contraintes statistiques (valeurs manquantes à traiter, points atypiques à retirer, réduction de dimension, regroupement, puis régression).

## Technique

Pipeline statistique en R :

1. nettoyage des valeurs manquantes ;
2. détection des points influents par la distance de Cook (seuil 4/n) ;
3. analyse en composantes principales (ACP normée) ;
4. classification non supervisée (k-means, graine fixée pour la reproductibilité) ;
5. régression linéaire et lecture des résidus pour isoler le joueur.

Le CSV principal est en latin1 et séparé par des points-virgules, ce qui demande une lecture robuste avant tout calcul.

## Résultat

Joueur identifié : **Merab Kvirikashvili** (Géorgie).

## Contenu du dossier

- `whoisit_solution.R` : le script R complet et reproductible.
- `EXPLICATION_WhoIsIt.md` / `explication_whoisit.pdf` / `.tex` : l'explication détaillée de la méthode.
- `REPONSE.md` : la réponse et son résumé.
- `data_rugby.csv`, `data_continent.csv` : les données fournies.
- `challenge_who_is_it/` et les archives : l'énoncé et les données d'origine.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

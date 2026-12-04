# Groupe 4 - EMS : "Opération 59:59"

Résolution du challenge EMS du Groupe 4, dans le cadre de la SAÉ 5-07 PHR, BUT3 Sciences des Données, IUT d'Aurillac.

## Le défi

Un escape game multijoueur dans le navigateur, par équipe de trois, avec un compte à rebours de 59 min 59 s. Un dispositif fictif est caché dans Aurillac ; il faut analyser des données interceptées et le neutraliser avant la fin du chrono. Chaque agent tient un rôle et une épreuve : hacker (disque chiffré), géospécialiste (traces GPS), analyste (désamorçage). La synthèse des trois réponses donne une clé, qui déchiffre le protocole d'arrêt.

## Technique

- Hacker : stéganographie dans une image, archive chiffrée.
- Géospécialiste : nettoyage de dates, calcul de distances, carte (pandas, Folium).
- Analyste : classification supervisée. On apprend sur un carnet d'essais la règle qui sépare "désamorce" de "échec" (arbre de décision), en se méfiant du signal trop facile (la gaine), puis on l'applique au dispositif.
- Synthèse : reconstitution de la clé, puis déchiffrement XOR du protocole pour obtenir le code d'arrêt.

## Résultat

Mission accomplie, rang S, en 24 min 59 s, sans explosion ni indice ni pénalité. Pour notre partie (équipe EQ06) : clé `SENTINELLE-5959-CANTAL`, code d'arrêt **`ZENITH-4821-AURILLAC`**.

## Contenu du dossier

- `EXPLICATION_5959.md` / `explication_5959.pdf` / `.tex` : l'explication des trois épreuves, de la synthèse et du déchiffrement.
- `GP6.pdf` : le sujet de l'ensemble des challenges, remis par l'enseignant.

## Note

Chaque équipe a ses propres clés. Les valeurs ci-dessus sont propres à l'équipe EQ06 ; la démarche, elle, reste la même.

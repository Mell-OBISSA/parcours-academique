# Code du projet d'analyse de séquences ADN (R)

Pipeline organisé en étapes, chacune dans son script. Les données brutes et finales ne sont pas incluses (fournies par la formation), le code sert à montrer la démarche.

- `01_importer_fasta.R` : lit les fichiers FASTA, extrait le pays depuis le nom du fichier, empile les séquences dans une seule table, puis produit des rapports de contrôle qualité (nombre de séquences par pays, longueurs, taux de gaps, caractères non standard).
- `04_consolider_dataset.R` : fonction générique qui fusionne plusieurs fichiers CSV partageant un même préfixe (biomédical, cancer, social, séquences), retire les doublons et enregistre le résultat consolidé.
- `05_genes_et_export.R` : standardise les colonnes, nettoie les séquences, puis détecte des motifs génétiques dans chaque séquence. La détection se fait en mode exact ou en mode tolérant (jusqu'à deux erreurs), avec un repli automatique sur Biostrings si le paquet est disponible. Contrôles avant et après, puis export.

L'ensemble suit une organisation en dossiers numérotés (données brutes, préparation, données finales, scripts, résultats de contrôle, documentation) pour un travail reproductible.

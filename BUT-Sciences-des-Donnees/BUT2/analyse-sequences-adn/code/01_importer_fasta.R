
library(seqinr)

importer_fasta <- function(chemin_fichier) {
  
  # Lire le fichier
  align <- read.alignment(file = chemin_fichier, format = "fasta")
  
  # Extraire le pays depuis le nom du fichier
  nom_fichier <- basename(chemin_fichier)
  pays <- sub("^hiv_db_", "", nom_fichier)   # enlève le début
  pays <- sub("_0\\.fasta$", "", pays)       # enlève la fin
  
  
  # Créer la table
  df <- data.frame(
    id = align$nam,
    sequence = sapply(align$seq, paste0, collapse = ""),
    pays = pays,
    stringsAsFactors = FALSE
  )
  
  return(df)
}

fichiers <- list.files("01_donnees_brutes", pattern = "\\.fasta$", full.names = TRUE)
liste_df <- lapply(fichiers, importer_fasta)
df_tout <- do.call(rbind, liste_df)

table(df_tout$pays)




# Lister tous les fichiers FASTA bruts
fichiers <- list.files("01_donnees_brutes", pattern = "\\.fasta$", full.names = TRUE)
fichiers
length(fichiers)

# Importer tous les fichiers avec ta fonction
liste_df <- lapply(fichiers, importer_fasta)


# Fusionner (empiler) en une seule table
df_tout <- do.call(rbind, liste_df)

dim(df_tout)
table(df_tout$pays)


write.csv(df_tout,
          file = "03_donnees_finales/sequences_consolidees.csv",
          row.names = FALSE)

saveRDS(df_tout,
        file = "03_donnees_finales/sequences_consolidees.rds")

rapport_qc <- data.frame(
  pays = names(table(df_tout$pays)),
  nombre_sequences = as.numeric(table(df_tout$pays))
)

write.csv(rapport_qc,
          file = "05_resultats_controles/rapport_quantite_par_pays.csv",
          row.names = FALSE)


# df_tout existe déjà chez toi

liste_pays <- sort(unique(df_tout$pays))

qc_par_pays <- lapply(liste_pays, function(p) {
  dfp <- df_tout[df_tout$pays == p, ]
  
  longueurs <- nchar(dfp$sequence)
  
  # % de gaps '-' par séquence (puis moyenne)
  pct_gaps <- sapply(dfp$sequence, function(s) {
    100 * sum(strsplit(s, "")[[1]] == "-") / nchar(s)
  })
  
  # caractères observés (en minuscules)
  chars <- unique(unlist(strsplit(tolower(paste(dfp$sequence, collapse="")), "")))
  chars_non_standard <- setdiff(chars, c("a","c","g","t","-"))
  
  data.frame(
    pays = p,
    nb_sequences = nrow(dfp),
    ids_dupliques = sum(duplicated(dfp$id)),
    longueur_min = min(longueurs),
    longueur_max = max(longueurs),
    longueur_moy = round(mean(longueurs), 1),
    gaps_moy_pct = round(mean(pct_gaps), 2),
    caracteres_non_standard = paste(sort(chars_non_standard), collapse = " "),
    stringsAsFactors = FALSE
  )
})

rapport_qualite <- do.call(rbind, qc_par_pays)

write.csv(rapport_qualite,
          "05_resultats_controles/rapport_qualite_complet.csv",
          row.names = FALSE)

rapport_qualite







consolider_dataset <- function(prefixe, fichier_sortie) {
  
  # Lister tous les fichiers CSV qui commencent par le prefixe
  fichiers <- list.files("01_donnees_brutes",
                         pattern = paste0("^", prefixe, ".*\\.csv$"),
                         full.names = TRUE)
  
  message("Nombre de fichiers trouvés : ", length(fichiers))
  
  if(length(fichiers) == 0){
    stop("Aucun fichier trouvé pour : ", prefixe)
  }
  
  # Lire les fichiers
  liste_df <- lapply(fichiers, read.csv, stringsAsFactors = FALSE)
  
  # Fusionner
  df_total <- do.call(rbind, liste_df)
  
  # Supprimer doublons éventuels
  df_total <- unique(df_total)
  
  message("Nombre de lignes après fusion : ", nrow(df_total))
  
  # Sauvegarder
  write.csv(df_total,
            file.path("03_donnees_finales", fichier_sortie),
            row.names = FALSE)
  
  return(df_total)
}


biomedical_total <- consolider_dataset("biomedical_", "biomedical_final.csv")

cancer_total <- consolider_dataset("cancer_", "cancer_final.csv")

social_total <- consolider_dataset("social_", "social_final.csv")

sequences_total <- consolider_dataset("sequences_", "sequences_final.csv")


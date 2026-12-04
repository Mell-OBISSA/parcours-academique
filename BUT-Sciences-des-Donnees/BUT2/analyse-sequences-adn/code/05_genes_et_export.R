# ============================================================
# 05_genes_et_export.R
# Objectif : créer des variables génétiques (patterns) dans la base fusionnée
# Auteur : Mell Florda OBISSA
# Date : 2026-02-12
# Projet : sequences ADN + cancer + biomedical + social
# ============================================================

rm(list = ls())
options(stringsAsFactors = FALSE)

# ---------------------------
# 0) Paramètres du script
# ---------------------------
chemin_input  <- "01_donnees_brutes/fusion_globale_1987_2023.csv"
chemin_output <- "03_donnees_finales/fusion_globale_1987_2023_genes.csv"

# Mode de détection des motifs :
# - "exact" : recherche exacte (rapide)
# - "fuzzy" : tolérance <= 2 erreurs (plus long), tente Biostrings sinon base R
mode_detection <- "exact"

# Tolérance d'erreurs si fuzzy
max_erreurs <- 2

# Motifs à détecter (fournis dans le sujet)
motifs <- c(
  gene_acctcca  = "acctcca",
  gene_ttttta   = "ttttta",
  gene_gggacggg = "gggacggg",
  gene_atatatat = "atatatat",
  gene_gtacacgt = "gtacacgt"
)

# ---------------------------
# 1) Fonctions utilitaires
# ---------------------------

# Crée le dossier de sortie si besoin
creer_dossier_si_absent <- function(path_fichier) {
  dossier <- dirname(path_fichier)
  if (!dir.exists(dossier)) dir.create(dossier, recursive = TRUE)
}

# Standardiser les colonnes (pays/country, nam/name, etc.)
standardiser_colonnes <- function(df) {
  # id
  if ("nam" %in% names(df)) {
    # ok
  } else if ("name" %in% names(df)) {
    names(df)[names(df) == "name"] <- "nam"
  } else if ("id" %in% names(df)) {
    names(df)[names(df) == "id"] <- "nam"
  } else {
    stop("Impossible de trouver la colonne d'identifiant (nam/name/id).")
  }
  
  # pays
  if ("pays" %in% names(df)) {
    # ok
  } else if ("country" %in% names(df)) {
    names(df)[names(df) == "country"] <- "pays"
  } else {
    stop("Impossible de trouver la colonne pays/country.")
  }
  
  # trimestre
  if (!("trimestre" %in% names(df))) stop("Colonne 'trimestre' introuvable.")
  
  # sequence
  if (!("sequence" %in% names(df))) stop("Colonne 'sequence' introuvable.")
  
  # annee (si absente, on la reconstruit depuis trimestre "YYYYQn")
  if (!("annee" %in% names(df))) {
    df$annee <- as.integer(substr(df$trimestre, 1, 4))
  } else {
    # s'assurer qu'elle est numérique
    df$annee <- suppressWarnings(as.integer(df$annee))
    if (all(is.na(df$annee))) {
      df$annee <- as.integer(substr(df$trimestre, 1, 4))
    }
  }
  
  return(df)
}

# Nettoyer séquence : passer en minuscules, gérer NA
nettoyer_sequence <- function(x) {
  ifelse(is.na(x), NA_character_, tolower(x))
}

# Compter occurrences EXACTES (rapide)
compter_exact <- function(sequence, motif) {
  if (is.na(sequence)) return(NA_integer_)
  pos <- gregexpr(motif, sequence, fixed = TRUE)[[1]]
  if (length(pos) == 1 && pos[1] == -1) return(0L)
  return(length(pos))
}

# Compter occurrences avec tolérance (<= max_erreurs) : méthode base R
# => glisse une fenêtre de taille nchar(motif) et compte les fenêtres dont nb mismatches <= max_erreurs
compter_fuzzy_base <- function(sequence, motif, max_erreurs = 2) {
  if (is.na(sequence)) return(NA_integer_)
  L <- nchar(sequence)
  m <- nchar(motif)
  if (L < m) return(0L)
  
  # extraction de toutes les sous-chaînes (peut être long si séquences très longues)
  # on optimise un peu : on parcourt en boucle mais en évitant de splitter toute la séquence en chars
  count <- 0L
  for (i in 1:(L - m + 1)) {
    sub_seq <- substr(sequence, i, i + m - 1)
    # mismatch = nb positions différentes
    # (on compare caractère par caractère)
    # petit motif => ok
    mism <- sum(strsplit(sub_seq, "", fixed = TRUE)[[1]] != strsplit(motif, "", fixed = TRUE)[[1]])
    if (mism <= max_erreurs) count <- count + 1L
  }
  return(count)
}

# Compter occurrences avec tolérance via Biostrings si dispo (bien plus rapide)
compter_fuzzy_biostrings <- function(sequence, motif, max_erreurs = 2) {
  if (is.na(sequence)) return(NA_integer_)
  # On garde tel quel (minuscules ok), Biostrings aime l'ADN en majuscules,
  # mais tolère selon alphabets ; on met en majuscule
  sequence <- toupper(sequence)
  motif <- toupper(motif)
  
  # matchPattern accepte max.mismatch
  hits <- Biostrings::matchPattern(motif, sequence, max.mismatch = max_erreurs, with.indels = FALSE)
  length(hits)
}

# Wrapper fuzzy : tente Biostrings sinon base R
compter_fuzzy <- function(sequence, motif, max_erreurs = 2) {
  if (requireNamespace("Biostrings", quietly = TRUE)) {
    return(compter_fuzzy_biostrings(sequence, motif, max_erreurs))
  } else {
    return(compter_fuzzy_base(sequence, motif, max_erreurs))
  }
}

# ---------------------------
# 2) Lecture des données
# ---------------------------
if (!file.exists(chemin_input)) {
  stop(paste0("Fichier introuvable : ", chemin_input))
}

fusion <- read.csv(chemin_input, sep = ",", stringsAsFactors = FALSE, check.names = FALSE)
fusion <- standardiser_colonnes(fusion)

# Nettoyage de base
fusion$sequence <- nettoyer_sequence(fusion$sequence)

# ---------------------------
# 3) Contrôles rapides (avant genes)
# ---------------------------
cat("---- CONTROLES AVANT GENES ----\n")
cat("Dimensions :", dim(fusion)[1], "lignes |", dim(fusion)[2], "colonnes\n")

# Doublons sur clé (nam, pays, trimestre)
nb_doublons <- sum(duplicated(fusion[, c("nam", "pays", "trimestre")]))
cat("Doublons (nam+pays+trimestre) :", nb_doublons, "\n")

# NA sur colonnes clés
cat("NA nam :", sum(is.na(fusion$nam)), "\n")
cat("NA pays :", sum(is.na(fusion$pays)), "\n")
cat("NA trimestre :", sum(is.na(fusion$trimestre)), "\n")
cat("NA sequence :", sum(is.na(fusion$sequence)), "\n")

# Longueur des séquences (si sequence présente)
fusion$longueur <- ifelse(is.na(fusion$sequence), NA_integer_, nchar(fusion$sequence))
cat("Résumé longueur sequences (hors NA) :\n")
print(summary(fusion$longueur))

# ---------------------------
# 4) Création des variables génétiques
# ---------------------------
cat("\n---- CREATION DES VARIABLES GENETIQUES ----\n")
cat("Mode detection :", mode_detection, "\n")

for (nom_col in names(motifs)) {
  motif <- motifs[[nom_col]]
  cat("->", nom_col, "motif =", motif, "\n")
  
  if (mode_detection == "exact") {
    fusion[[nom_col]] <- vapply(fusion$sequence, compter_exact, motif = motif, FUN.VALUE = integer(1))
  } else if (mode_detection == "fuzzy") {
    fusion[[nom_col]] <- vapply(fusion$sequence, compter_fuzzy, motif = motif, max_erreurs = max_erreurs, FUN.VALUE = integer(1))
  } else {
    stop("mode_detection doit être 'exact' ou 'fuzzy'.")
  }
}

# Somme des occurrences par motif (petite synthèse)
cat("\nSomme des occurrences par motif (NA ignorés) :\n")
for (nom_col in names(motifs)) {
  cat(nom_col, ":", sum(fusion[[nom_col]], na.rm = TRUE), "\n")
}

# ---------------------------
# 5) Contrôles après création
# ---------------------------
cat("\n---- CONTROLES APRES GENES ----\n")

# Vérifier lignes avec sequence NA mais genes non NA (ne devrait pas arriver)
for (nom_col in names(motifs)) {
  incoh <- sum(is.na(fusion$sequence) & !is.na(fusion[[nom_col]]))
  if (incoh > 0) cat("ATTENTION :", incoh, "lignes incohérentes pour", nom_col, "\n")
}

# Vérifier présence de caractères “non standards” dans les séquences (utile pour l'analyse)
# On ne bloque pas : on informe
cat("\nCaractères observés dans les séquences (échantillon) :\n")
ech <- fusion$sequence[!is.na(fusion$sequence)]
ech <- ech[1:min(length(ech), 200)]
caracteres <- unique(unlist(strsplit(paste(ech, collapse = ""), "", fixed = TRUE)))
print(sort(caracteres))

# ---------------------------
# 6) Export
# ---------------------------
creer_dossier_si_absent(chemin_output)
write.csv(fusion, chemin_output, row.names = FALSE, fileEncoding = "UTF-8")

cat("\nExport termine :", chemin_output, "\n")
cat("Colonnes finales :", paste(names(fusion), collapse = " | "), "\n")

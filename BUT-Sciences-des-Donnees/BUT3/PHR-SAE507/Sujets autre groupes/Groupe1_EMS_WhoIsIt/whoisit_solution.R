# Challenge "Who is it ?" - Groupe 1 EMS
# Resolution complete en R, graine fixee a 1.
# Lecture robuste des accents (fichier encode en Latin-1).

## Q1 : import + graine
set.seed(1)
raw <- readLines("data_rugby.csv", encoding = "latin1", warn = FALSE)
rugby <- read.csv(text = raw, sep = ";", dec = ".", header = TRUE,
                  stringsAsFactors = FALSE)
continent <- read.csv("data_continent.csv", sep = ",", header = TRUE,
                      stringsAsFactors = FALSE)

## Q2 : compter les valeurs manquantes (NA + chaines vides) puis supprimer lignes incompletes
is_missing <- function(df){
  m <- is.na(df)
  for(j in seq_along(df)) if(is.character(df[[j]])) m[,j] <- m[,j] | (trimws(df[[j]]) == "")
  m
}
M <- sum(is_missing(rugby))
rugby <- rugby[rowSums(is_missing(rugby)) == 0, ]

## Q3 : supprimer les lignes dont caps < M  (doit rester 555)
rugby <- rugby[rugby$caps >= M, ]
stopifnot(nrow(rugby) == 555)

## Q4 : regression caps ~ autres variables quantitatives, retirer points influents (Cook > 4/n)
quant_expl <- c("years_since_debut","age","approx_age_debuted","height_cm","weight_kg")
m4 <- lm(caps ~ ., data = rugby[, c("caps", quant_expl)])
rugby <- rugby[cooks.distance(m4) <= 4/nrow(rugby), ]

## Q5 : ACP centree-reduite, 3 axes, filtre quantiles 1% / 99% de X3 (doit rester 505)
quant_all <- c("caps", quant_expl)
p <- prcomp(rugby[, quant_all], center = TRUE, scale. = TRUE)
X <- as.data.frame(p$x[, 1:3]); colnames(X) <- c("X1","X2","X3")
q <- quantile(X$X3, probs = c(0.01, 0.99))
rugby <- rugby[X$X3 >= q[1] & X$X3 <= q[2], ]
stopifnot(nrow(rugby) == 505)

## Q6 : standardisation + k-means 2 groupes
Z <- scale(rugby[, quant_all])
km <- kmeans(Z, centers = 2)
rugby$cluster <- km$cluster

## Q7 : garder le groupe au poids moyen le plus eleve
grp_lourd <- as.integer(names(which.max(tapply(rugby$weight_kg, rugby$cluster, mean))))
rugby <- rugby[rugby$cluster == grp_lourd, ]
rugby$cluster <- NULL

## Q8 : regression caps ~ toutes variables sauf name ; prediction max par equipe
m8 <- lm(caps ~ ., data = rugby[, setdiff(names(rugby), "name")])
rugby$pred  <- predict(m8)
rugby$resid <- residuals(m8)
idx <- tapply(seq_len(nrow(rugby)), rugby$team, function(i) i[which.max(rugby$pred[i])])
rugby <- rugby[unlist(idx), ]

## Q9 : continent le plus represente ET position la plus representee
rugby <- merge(rugby, continent, by = "team", all.x = TRUE)
top_cont <- names(which.max(table(rugby$continent)))
top_pos  <- names(which.max(table(rugby$position)))
rugby <- rugby[rugby$continent == top_cont & rugby$position == top_pos, ]

## Q10 : residu positif -> joueur final
rugby <- rugby[rugby$resid > 0, ]

cat("Joueur restant :\n")
print(rugby[, c("name","team","position","caps")])

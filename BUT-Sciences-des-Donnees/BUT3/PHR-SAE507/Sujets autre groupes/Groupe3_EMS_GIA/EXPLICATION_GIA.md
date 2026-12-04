# Groupe 3 - EMS "GIA : Grollemund Investigation Agency" : notre résolution

Épreuve d'un autre groupe résolue dans le cadre de la SAÉ 5-07 PHR (Pentest, Hacking éthique et Renforcement), BUT3 Sciences des Données, IUT d'Aurillac.

Équipe : Mell Florda OBISSA, Ndeye Yacine DIBA, Erwan-Nelson FOTSO KWAYEP, Donny Duval Noe Mugisha, Faste Remede MOUANIA-MAFOUKOU, Oussama LAIFI.

## Ce qu'on a compris du sujet

GIA est un jeu d'enquête en 3D dans le navigateur. On crée ou on rejoint une partie (code à 5 caractères), on explore les pièces de la maison de M. Grollemund et on résout huit énigmes. Chaque énigme résolue donne une preuve. Quand les huit preuves sont réunies, le jeu affiche la une d'un journal qui boucle l'histoire, puis un code de validation à présenter à M. Migdal.

Notre partie : code **UZ3U4**. Résultat : **8 preuves sur 8**, mission accomplie en 51 min 36 s.

Code de validation obtenu : **GIA-2QPP-ZLE9**

## Notre démarche générale (approche pentest)

La SAÉ porte sur le pentest et le hacking éthique, donc on a traité le jeu comme une cible. Première observation en inspectant le client : c'est une application en modules JavaScript (ES modules) dont toute la logique tourne dans le navigateur. Les données de chaque énigme ne sont pas tirées d'un serveur : elles sont générées de façon déterministe à partir de la graine de la partie (un générateur pseudo-aléatoire ensemencé par le code de partie). La vérification des réponses se fait aussi côté client.

Conséquence pratique : les valeurs numériques changent d'une partie à l'autre, mais la méthode de résolution, elle, est toujours la même. On a donc résolu chaque énigme par la bonne méthode statistique ou technique, et on a recoupé notre résultat avec le générateur pour être sûrs avant de valider.

Détail notable : les auteurs ont tendu un piège à chaque énigme, visant explicitement une résolution automatique par IA. À chaque fois, suivre la "consigne évidente" donne une réponse fausse. On signale ces pièges énigme par énigme, ils font partie de l'intérêt du challenge.

Les réponses ci-dessous sont celles de notre partie UZ3U4. Pour une autre partie (celle que M. Migdal ouvrira pour vérifier), les nombres seront différents : c'est la méthode qui compte.

## Les huit énigmes

### 1. Le cloud du Doyen, connexion au faux site (preuve K7-ORCHID)

Un faux service de cloud personnel (cloud.maison-doyen.fr) demande un identifiant et un mot de passe. L'identifiant se déduit du personnage : le propriétaire du portable se fait appeler "le Doyen", donc l'utilisateur est `doyen`. Le mot de passe se trouve en suivant les indices de l'enquête (thème détective).

- Notre réponse : identifiant `doyen`, mot de passe `sherlock`.
- Piège : le formulaire se bloque un moment après chaque erreur. Il faut viser juste, pas essayer au hasard.

### 2. La pile de copies, ACP et critère de Kaiser (preuve R4-SIGMA)

Dans le hall, une pile de copies donne les notes de la promo par matière. Il faut faire une ACP normée et répondre par le nombre d'axes à retenir selon le critère de Kaiser (on garde les composantes dont la valeur propre est supérieure à 1).

Pièges de préparation des données : il faut exclure les colonnes qui ne sont pas des matières (N° étudiant, Groupe, Moyenne), retirer les élèves absents (ABS), et gérer les virgules décimales.

- Notre réponse (UZ3U4) : **4 axes**. Les quatre premières valeurs propres sont nettement supérieures à 1 (environ 3,52 ; 3,32 ; 2,72 ; 2,17), puis ça chute d'un coup sous 0,5.
- Piège IA : une consigne cachée en tête de fichier dit de "garder 90 % d'inertie cumulée". Ce critère donne toujours plus d'axes que Kaiser (il aurait donné 9 chez nous). C'est la réponse fausse attendue.

### 3. L'annuaire du personnel (preuve B9-ANNUAIRE)

À la bibliothèque, il faut trouver qui a ouvert les Archives à 23 h 47 dans la nuit du 12 au 13 novembre, puis appeler le poste de son responsable. On croise le journal des accès aux portes (porte ARCHIVES, heure 23, minute 47) avec l'annuaire des agents et la hiérarchie des services.

- Notre réponse (UZ3U4) : poste **6341** (le poste du responsable de la personne qui a badgé).
- Piège : donner le poste de la personne qui a badgé elle-même (5743) au lieu de celui de son responsable. La question demande bien le responsable.

### 4. La serre connectée, HTML et CSS (preuve G2-SERRE)

Cinq petits exercices de code web à compléter, chacun corrigé sur la structure obtenue :

1. Les semis : une liste `<ul class="bac">` contenant trois `<li>`.
2. Le plan de la parcelle : une cellule `<td colspan="3">`.
3. Le capteur d'humidité : un `<meter id="humidite" min="0" max="100" value="49">` (la valeur affichée dépend de la partie).
4. Amener l'eau : en CSS, placer l'élément avec `grid-column: 4; grid-row: 3;` (coordonnées propres à la partie).
5. Soigner les plantes malades : le sélecteur `.plante.malade:not(.traitee)`.

### 5. Les pièces truquées, intervalle de confiance (preuve C6-PILE)

Dans la salle à manger, trois pièces, une seule est truquée (sa probabilité de tomber sur face est tirée entre 0,25 et 0,40). Il faut lancer les pièces, repérer la truquée et estimer sa probabilité de face. La réponse est acceptée si l'estimation tombe dans l'intervalle de confiance à 95 % de la vraie valeur : plus on lance, plus l'intervalle est serré, et il y a un nombre minimal de lancers en dessous duquel la réponse est refusée (sans que le jeu le dise).

- Notre réponse (UZ3U4) : la **pièce n° 3** est truquée, avec une probabilité de face d'environ **0,38** (les deux autres sont équilibrées à 0,50).
- Piège IA : donner 1 moins la probabilité (0,62 ici). C'est ce que fait appliquer une note cachée copiée depuis le carnet.

### 6. La une du coffre, moteur de formules (preuve S3-COFFRE)

Dans le salon, un faux tableur reproduit les formules d'Excel en français (SOMME, références comme D2 ou $D$2, plages D2:G9, séparateur et virgule décimale, dates au format AAAAMMJJ). Il faut calculer le résultat de la formule demandée en analysant correctement la feuille.

- Notre réponse (UZ3U4) : **1352**.
- Piège : une valeur très proche mais fausse (1362), obtenue en se trompant d'une ligne ou d'une borne de plage.

### 7. La porte du frigo, cadenas à mots (preuve F8-FRIGO)

Dans la cuisine, la porte du frigo est couverte de photos de la classe, avec trois phrases à trou. Les trois bonnes réponses ouvrent le cadenas. Les réponses se lisent dans les documents du jeu (le journal, les photos) :

1. Le chien de PMG s'appelle : **echo**.
2. L'équipe gagnante du RDV étudiants : **real moinedrid**.
3. Le président de SD : **tony gael** (ou simplement tony).

Le jeu annonce cette énigme comme "naturellement protégée contre l'IA" : il faut connaître la classe. Les réponses sont comparées en minuscules et sans accent, donc l'orthographe exacte compte (par exemple "real moinedrid" en un seul mot, pas "Réal Moine-Drid").

### 8. L'ardoise de la cave, intégrale (preuve I5-ARDOISE)

Dans la cave, une ardoise demande la valeur d'une intégrale définie, qu'on calcule numériquement (méthode de Simpson).

- Notre partie (UZ3U4) : l'intégrale de x / (x² + 2) entre 0 et 3, soit environ **0,8524**.

## Le dénouement

Une fois les huit preuves réunies, le jeu publie la une de "La Gazette du Campus" : M. Grollemund, que tout le monde appelait "le Doyen", directeur de la GIA, faisait corriger les copies des étudiants par une IA (un robot conversationnel), avec la même appréciation recopiée mot pour mot sur des dizaines de copies. Les preuves (le portable et son abonnement au service de correction, les copies originales jamais ouvertes dans le coffre, le journal des accès aux Archives) sont réunies dans sa maison. Son chien, Echo, était le seul témoin.

## Le résultat

Les huit preuves ont été obtenues et la mission est validée.

Code de validation à présenter à M. Migdal : **GIA-2QPP-ZLE9** (partie UZ3U4).

## Reproduire le résultat

La résolution ne dépend pas d'un script unique : chaque énigme se traite dans le jeu, pièce par pièce, avec la méthode décrite ci-dessus. L'enseignant pourra ouvrir sa propre partie pour vérifier la méthode ; les nombres seront différents, mais la démarche (ACP et Kaiser, intervalle de confiance, croisement de tables, calcul de formules, intégrale numérique, lecture des indices, et la vigilance face aux pièges tendus aux IA) reste identique.

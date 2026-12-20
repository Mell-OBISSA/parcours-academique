// Partie « popularité des jeux » (SteamSpy) : questions Q1 à Q5 de la partie 1 du TD1

const POP_BLEU = "#2563eb";
const POP_VERT = "#16a34a";
const POP_VIOLET = "#7c3aed";
const POP_ORANGE = "#f59e0b";
const POP_JEUX_PAR_PAGE = 20;

// données déjà reçues du backend (on les garde pour les filtres)
let popListes = { recents: null, proprietaires: null };
let popErreurs = { recents: null, proprietaires: null };
let popGenres = null;
let popPage = 1;

// ---------- chargement ----------

async function chargerPopularite() {
  const blocs = ["pop-etat-kpis", "pop-etat-communaute", "pop-etat-mobilisation", "pop-etat-lien", "pop-etat-temps", "pop-etat-tableau"];
  for (const bloc of blocs) {
    afficherEtat(bloc, "chargement", "Récupération des données en cours...");
  }

  // les deux listes sont indépendantes : si l'une échoue, l'autre s'affiche quand même
  for (const liste of ["recents", "proprietaires"]) {
    try {
      popListes[liste] = await chargerJson("/jeux?liste=" + liste);
      popErreurs[liste] = null;
    } catch (e) {
      popListes[liste] = null;
      popErreurs[liste] = e.message;
    }
  }
  afficherPopularite();
  chargerGenres();
}

async function chargerGenres() {
  afficherEtat("pop-etat-genres", "chargement",
    "Comptage des jeux par genre en cours (12 appels à SteamSpy, environ 15 secondes la première fois)...");
  try {
    popGenres = await chargerJson("/genres");
    afficherGenres();
  } catch (e) {
    afficherEtat("pop-etat-genres", "erreur", "Impossible de récupérer les genres. " + e.message, chargerGenres);
  }
  afficherBandeauPopularite();
}

// ---------- filtres ----------

// Renvoie les jeux d'une liste après le filtre « modèle », ou null si on ne peut rien afficher
// (dans ce cas le message est déjà écrit dans le bloc).
function jeuxFiltres(liste, idEtat) {
  if (popErreurs[liste]) {
    afficherEtat(idEtat, "erreur", "Impossible de récupérer les données. " + popErreurs[liste], chargerPopularite);
    return null;
  }
  if (!popListes[liste]) {
    return null;
  }
  const modele = document.getElementById("pop-filtre-modele").value;
  let jeux = popListes[liste].jeux;
  if (modele === "gratuits") {
    jeux = jeux.filter(j => j.prix === 0);
  } else if (modele === "payants") {
    jeux = jeux.filter(j => j.prix > 0);
  }
  if (jeux.length === 0) {
    afficherEtat(idEtat, "vide", "Aucun jeu ne correspond à ces critères.");
    return null;
  }
  afficherEtat(idEtat, "", "");
  return jeux;
}

// Les n premiers jeux selon une colonne (du plus grand au plus petit)
function premiersJeux(jeux, colonne, n) {
  const copie = [...jeux];
  copie.sort((a, b) => b[colonne] - a[colonne]);
  return copie.slice(0, n);
}

// ---------- affichage ----------

function afficherIndicateurs() {
  const liste = document.getElementById("pop-filtre-liste").value;
  const jeux = jeuxFiltres(liste, "pop-etat-kpis");
  if (!jeux) return;

  let joueurs = 0;
  let positifs = 0;
  let avis = 0;
  for (const j of jeux) {
    joueurs += j.joueurs;
    positifs += j.avis_positifs;
    avis += j.avis_positifs + j.avis_negatifs;
  }
  const plusJoue = premiersJeux(jeux, "joueurs", 1)[0];
  const avecPrix = jeux.filter(j => j.prix !== null);
  const gratuits = avecPrix.filter(j => j.prix === 0);

  document.getElementById("pop-kpi-joueurs").textContent = nombreCourt(joueurs);
  document.getElementById("pop-kpi-plus-joue").textContent = plusJoue.nom;
  document.getElementById("pop-kpi-plus-joue-detail").textContent =
    "jeu le plus joué (" + nombreCourt(plusJoue.joueurs) + " joueurs)";
  // % calculé sur le total des avis et pas en moyenne des % de chaque jeu :
  // sinon un jeu avec 50 avis compterait autant qu'un jeu avec 2 millions d'avis
  document.getElementById("pop-kpi-avis").textContent = avis > 0 ? nombreFr(100 * positifs / avis) + " %" : "-";
  document.getElementById("pop-kpi-gratuits").textContent =
    avecPrix.length > 0 ? nombreFr(100 * gratuits.length / avecPrix.length) + " %" : "-";
}

function afficherCommunaute() {
  const jeux = jeuxFiltres("proprietaires", "pop-etat-communaute");
  if (!jeux) return;
  const n = Number(document.getElementById("pop-filtre-nombre").value);
  const top = premiersJeux(jeux, "proprietaires", n);
  try {
    barres("pop-graph-communaute", top.map(j => j.nom), top.map(j => j.proprietaires), "Propriétaires estimés", POP_BLEU, true);
  } catch (e) {
    afficherEtat("pop-etat-communaute", "erreur", e.message);
  }
}

function afficherMobilisation() {
  const jeux = jeuxFiltres("recents", "pop-etat-mobilisation");
  if (!jeux) return;
  const n = Number(document.getElementById("pop-filtre-nombre").value);
  const top = premiersJeux(jeux, "joueurs", n);
  try {
    barres("pop-graph-mobilisation", top.map(j => j.nom), top.map(j => j.joueurs), "Joueurs connectés", POP_VERT, true);
  } catch (e) {
    afficherEtat("pop-etat-mobilisation", "erreur", e.message);
  }
}

function afficherLien() {
  const liste = document.getElementById("pop-filtre-liste").value;
  const jeux = jeuxFiltres(liste, "pop-etat-lien");
  if (!jeux) return;
  // l'échelle logarithmique n'accepte pas 0 : on enlève les jeux à 0
  const points = jeux
    .filter(j => j.proprietaires > 0 && j.joueurs > 0)
    .map(j => ({ x: j.proprietaires, y: j.joueurs, nom: j.nom }));
  if (points.length === 0) {
    afficherEtat("pop-etat-lien", "vide", "Aucun jeu utilisable pour ce graphique.");
    return;
  }
  try {
    nuage("pop-graph-lien", points, "Propriétaires estimés (log)", "Joueurs connectés (log)", true, true, POP_VIOLET);
  } catch (e) {
    afficherEtat("pop-etat-lien", "erreur", e.message);
  }
}

function afficherTemps() {
  const liste = document.getElementById("pop-filtre-liste").value;
  const jeux = jeuxFiltres(liste, "pop-etat-temps");
  if (!jeux) return;
  const avecTemps = jeux.filter(j => j.temps_heures !== null && j.pct_positif !== null);
  if (avecTemps.length === 0) {
    // déjà arrivé le 9 novembre : SteamSpy renvoyait 0 pour tous les jeux.
    // Mieux vaut un message qu'un graphique avec tous les points à 0.
    afficherEtat("pop-etat-temps", "vide",
      "Donnée indisponible : SteamSpy ne renvoie pas de temps de jeu pour ces jeux en ce moment.");
    return;
  }
  const points = avecTemps.map(j => ({ x: j.temps_heures, y: j.pct_positif, nom: j.nom }));
  try {
    nuage("pop-graph-temps", points, "Temps de jeu moyen en heures (log)", "Avis positifs (%)", true, false, POP_ORANGE);
  } catch (e) {
    afficherEtat("pop-etat-temps", "erreur", e.message);
  }
}

function afficherGenres() {
  if (!popGenres) return;
  const genres = popGenres.genres.filter(g => g.nombre > 0);
  if (genres.length === 0) {
    afficherEtat("pop-etat-genres", "vide", "SteamSpy n'a renvoyé aucun jeu pour ces genres.");
    return;
  }
  afficherEtat("pop-etat-genres", "", "");
  try {
    barres("pop-graph-genres", genres.map(g => g.genre), genres.map(g => g.nombre), "Nombre de jeux", POP_BLEU);
  } catch (e) {
    afficherEtat("pop-etat-genres", "erreur", e.message);
  }
}

function afficherTableau() {
  const liste = document.getElementById("pop-filtre-liste").value;
  const corps = document.getElementById("pop-tableau");
  corps.innerHTML = "";
  let jeux = jeuxFiltres(liste, "pop-etat-tableau");
  if (!jeux) return;

  const recherche = document.getElementById("pop-recherche").value.trim().toLowerCase();
  if (recherche !== "") {
    jeux = jeux.filter(j => j.nom.toLowerCase().includes(recherche));
  }
  if (jeux.length === 0) {
    afficherEtat("pop-etat-tableau", "vide", "Aucun jeu ne correspond à « " + recherche + " ».");
    document.getElementById("pop-page-info").textContent = "";
    return;
  }

  // tri : par nom dans l'ordre alphabétique, sinon du plus grand au plus petit
  const tri = document.getElementById("pop-tri").value;
  jeux = [...jeux];
  if (tri === "nom") {
    jeux.sort((a, b) => a.nom.localeCompare(b.nom));
  } else {
    // les valeurs manquantes (null) vont à la fin
    jeux.sort((a, b) => (b[tri] === null ? -1 : b[tri]) - (a[tri] === null ? -1 : a[tri]));
  }

  // pagination : 20 jeux par page
  const nbPages = Math.ceil(jeux.length / POP_JEUX_PAR_PAGE);
  if (popPage > nbPages) popPage = nbPages;
  const debut = (popPage - 1) * POP_JEUX_PAR_PAGE;

  for (const j of jeux.slice(debut, debut + POP_JEUX_PAR_PAGE)) {
    const ligne = corps.insertRow();
    let prix = "-";
    if (j.prix === 0) {
      prix = "Gratuit";
    } else if (j.prix !== null) {
      prix = nombreFr(j.prix, 2) + " $";
    }
    const valeurs = [
      j.nom,
      j.editeur || "-",
      nombreCourt(j.proprietaires_min) + " à " + nombreCourt(j.proprietaires_max),
      nombreFr(j.joueurs),
      j.pct_positif === null ? "-" : nombreFr(j.pct_positif) + " %",
      j.temps_heures === null ? "-" : nombreFr(j.temps_heures) + " h",
      prix,
      j.remise > 0 ? "-" + j.remise + " %" : "-"
    ];
    // textContent (et pas innerHTML) : un nom de jeu pourrait contenir du HTML
    valeurs.forEach(v => ligne.insertCell().textContent = v);
  }

  document.getElementById("pop-page-info").textContent =
    "Page " + popPage + " sur " + nbPages + " (" + jeux.length + " jeux)";
  document.getElementById("pop-page-prec").disabled = (popPage <= 1);
  document.getElementById("pop-page-suiv").disabled = (popPage >= nbPages);
}

// Bandeau : date des données, données anciennes, lignes ignorées, genres manquants
function afficherBandeauPopularite() {
  const messages = [];
  for (const liste of ["recents", "proprietaires"]) {
    const d = popListes[liste];
    if (!d) continue;
    document.getElementById("pop-date").textContent = "Données récupérées le " + dateFr(d.date) + ".";
    if (d.perime) {
      messages.push("SteamSpy ne répond pas : la liste « " + liste + " » date du " + dateFr(d.date) + " et n'est pas à jour.");
    }
    if (d.nb_ignores > 0) {
      messages.push("Liste « " + liste + " » : " + d.nb_ignores + " jeu(x) ignoré(s) car leurs données sont invalides.");
    }
  }
  if (popGenres && popGenres.genres_en_echec.length > 0) {
    messages.push("Genres non récupérés : " + popGenres.genres_en_echec.join(", ") + ". Le graphique Q2 est incomplet.");
  }
  if (popGenres && popGenres.perime) {
    messages.push("Les genres affichés datent du " + dateFr(popGenres.date) + " (SteamSpy ne répond pas).");
  }

  const bandeau = document.getElementById("pop-bandeau");
  bandeau.textContent = messages.join(" ");
  bandeau.classList.toggle("cache", messages.length === 0);
}

function afficherPopularite() {
  afficherIndicateurs();
  afficherCommunaute();
  afficherMobilisation();
  afficherLien();
  afficherTemps();
  afficherTableau();
  afficherBandeauPopularite();
}

// ---------- événements ----------

function brancherPopularite() {
  for (const id of ["pop-filtre-liste", "pop-filtre-nombre", "pop-filtre-modele"]) {
    document.getElementById(id).addEventListener("change", () => {
      popPage = 1;
      afficherPopularite();
    });
  }
  document.getElementById("pop-recherche").addEventListener("input", () => {
    popPage = 1;
    afficherTableau();
  });
  document.getElementById("pop-tri").addEventListener("change", () => {
    popPage = 1;
    afficherTableau();
  });
  document.getElementById("pop-page-prec").addEventListener("click", () => {
    popPage--;
    afficherTableau();
  });
  document.getElementById("pop-page-suiv").addEventListener("click", () => {
    popPage++;
    afficherTableau();
  });
}

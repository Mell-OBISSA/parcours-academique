// Onglet « jeux à suivre » : un même jeu dans SteamSpy et dans CheapShark

const SUIVI_JEUX_PAR_PAGE = 20;
const SUIVI_REDUCTION_MINI = 30;    // en %, pour dire qu'un jeu populaire est « à suivre »

let suiviDonnees = null;
let suiviPage = 1;

async function chargerSuivi() {
  const liste = document.getElementById("suivi-filtre-liste").value;
  for (const bloc of ["suivi-etat-kpis", "suivi-etat-graph", "suivi-etat-tableau"]) {
    afficherEtat(bloc, "chargement", "Recherche des offres de chaque jeu sur CheapShark (environ 15 secondes la première fois)...");
  }
  try {
    suiviDonnees = await chargerJson("/correspondances?liste=" + liste);
  } catch (e) {
    // sans SteamSpy, on ne sait pas quels jeux chercher : tout l'onglet est en erreur
    suiviDonnees = null;
    document.getElementById("suivi-tableau").innerHTML = "";
    for (const bloc of ["suivi-etat-kpis", "suivi-etat-graph", "suivi-etat-tableau"]) {
      afficherEtat(bloc, "erreur", "Impossible de relier les deux sources. " + e.message, chargerSuivi);
    }
    return;
  }
  for (const bloc of ["suivi-etat-kpis", "suivi-etat-graph", "suivi-etat-tableau"]) {
    afficherEtat(bloc, "", "");
  }
  afficherSuivi();
}

function afficherIndicateursSuivi() {
  const jeux = suiviDonnees.jeux;
  const trouves = jeux.filter(j => j.statut === "en promotion" || j.statut === "pas en promotion");
  const enPromo = jeux.filter(j => j.statut === "en promotion");
  const aSuivre = jeux.filter(j => j.reduction !== null && j.reduction >= SUIVI_REDUCTION_MINI);
  const sansOffre = jeux.filter(j => j.statut === "pas d'offre trouvée");

  document.getElementById("suivi-kpi-trouves").textContent = trouves.length + " / " + jeux.length;
  document.getElementById("suivi-kpi-promo").textContent = enPromo.length;
  document.getElementById("suivi-kpi-a-suivre").textContent = aSuivre.length;
  document.getElementById("suivi-kpi-sans-offre").textContent = sansOffre.length;
}

function afficherGraphiqueSuivi() {
  const aSuivre = suiviDonnees.jeux.filter(j => j.reduction !== null && j.reduction >= SUIVI_REDUCTION_MINI);
  if (aSuivre.length === 0) {
    afficherEtat("suivi-etat-graph", "vide", "Aucun jeu de la liste n'a au moins " + SUIVI_REDUCTION_MINI + " % de réduction en ce moment.");
    return;
  }
  aSuivre.sort((a, b) => b.joueurs - a.joueurs);
  const top = aSuivre.slice(0, 10);
  afficherEtat("suivi-etat-graph", "", "");
  try {
    barres("suivi-graph", top.map(j => j.nom + " (-" + nombreFr(j.reduction) + " %)"), top.map(j => j.joueurs),
      "Joueurs connectés", "#16a34a", true);
  } catch (e) {
    afficherEtat("suivi-etat-graph", "erreur", e.message);
  }
}

function afficherTableauSuivi() {
  const corps = document.getElementById("suivi-tableau");
  corps.innerHTML = "";
  let jeux = suiviDonnees.jeux;

  if (document.getElementById("suivi-filtre-promo").checked) {
    jeux = jeux.filter(j => j.statut === "en promotion");
  }
  const recherche = document.getElementById("suivi-recherche").value.trim().toLowerCase();
  if (recherche !== "") {
    jeux = jeux.filter(j => j.nom.toLowerCase().includes(recherche));
  }
  if (jeux.length === 0) {
    afficherEtat("suivi-etat-tableau", "vide", "Aucun jeu ne correspond à ces critères.");
    document.getElementById("suivi-page-info").textContent = "";
    return;
  }
  afficherEtat("suivi-etat-tableau", "", "");

  // les jeux les plus joués en premier
  jeux = [...jeux];
  jeux.sort((a, b) => b.joueurs - a.joueurs);

  const nbPages = Math.ceil(jeux.length / SUIVI_JEUX_PAR_PAGE);
  if (suiviPage > nbPages) suiviPage = nbPages;
  const debut = (suiviPage - 1) * SUIVI_JEUX_PAR_PAGE;

  for (const j of jeux.slice(debut, debut + SUIVI_JEUX_PAR_PAGE)) {
    const ligne = corps.insertRow();
    const valeurs = [
      j.nom,
      nombreFr(j.joueurs),
      nombreCourt(j.proprietaires),
      j.pct_positif === null ? "-" : nombreFr(j.pct_positif) + " %",
      j.meilleur_prix === null ? "-" : nombreFr(j.meilleur_prix, 2) + " $",
      j.prix_normal === null ? "-" : nombreFr(j.prix_normal, 2) + " $",
      j.reduction ? "-" + nombreFr(j.reduction) + " %" : "-",
      j.boutique || "-",
      j.nb_boutiques > 0 ? j.nb_boutiques : "-",
      j.statut
    ];
    valeurs.forEach(v => ligne.insertCell().textContent = v);
  }

  document.getElementById("suivi-page-info").textContent =
    "Page " + suiviPage + " sur " + nbPages + " (" + jeux.length + " jeux)";
  document.getElementById("suivi-page-prec").disabled = (suiviPage <= 1);
  document.getElementById("suivi-page-suiv").disabled = (suiviPage >= nbPages);
}

function afficherBandeauSuivi() {
  const messages = [];
  if (!suiviDonnees.cheapshark_disponible) {
    messages.push("CheapShark ne répond pas : les jeux SteamSpy sont affichés, mais les prix sont indisponibles.");
  } else if (suiviDonnees.nb_non_verifies > 0) {
    messages.push(suiviDonnees.nb_non_verifies + " jeu(x) n'ont pas pu être vérifiés sur CheapShark (statut « prix non vérifiés »).");
  }
  document.getElementById("suivi-date").textContent = "Données récupérées le " + dateFr(suiviDonnees.date) + ".";
  const bandeau = document.getElementById("suivi-bandeau");
  bandeau.textContent = messages.join(" ");
  bandeau.classList.toggle("cache", messages.length === 0);
}

function afficherSuivi() {
  afficherIndicateursSuivi();
  afficherGraphiqueSuivi();
  afficherTableauSuivi();
  afficherBandeauSuivi();
}

function brancherSuivi() {
  document.getElementById("suivi-filtre-liste").addEventListener("change", () => {
    suiviPage = 1;
    chargerSuivi();    // autre liste de jeux : il faut un nouvel appel
  });
  document.getElementById("suivi-filtre-promo").addEventListener("change", () => {
    suiviPage = 1;
    if (suiviDonnees) afficherTableauSuivi();
  });
  document.getElementById("suivi-recherche").addEventListener("input", () => {
    suiviPage = 1;
    if (suiviDonnees) afficherTableauSuivi();
  });
  document.getElementById("suivi-page-prec").addEventListener("click", () => {
    suiviPage--;
    afficherTableauSuivi();
  });
  document.getElementById("suivi-page-suiv").addEventListener("click", () => {
    suiviPage++;
    afficherTableauSuivi();
  });
}

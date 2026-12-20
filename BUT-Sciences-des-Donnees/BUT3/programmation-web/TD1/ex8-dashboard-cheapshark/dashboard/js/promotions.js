// Partie « prix et promotions » (CheapShark) : questions Q1 à Q5 de la partie 2 du TD1

const PRIX_BLEU = "#2563eb";
const PRIX_VERT = "#16a34a";
const PRIX_ORANGE = "#f59e0b";
const PRIX_VIOLET = "#7c3aed";
const PRIX_OFFRES_PAR_PAGE = 20;

// tranches de l'histogramme (Q4), en dollars
const TRANCHES = [
  { nom: "0 à 5 $", min: 0, max: 5 },
  { nom: "5 à 10 $", min: 5, max: 10 },
  { nom: "10 à 20 $", min: 10, max: 20 },
  { nom: "20 à 30 $", min: 20, max: 30 },
  { nom: "30 à 40 $", min: 30, max: 40 },
  { nom: "40 à 60 $", min: 40, max: 60 },
  { nom: "plus de 60 $", min: 60, max: Infinity }
];

let prixDonnees = null;      // réponse de /offres
let prixErreur = null;
let prixPage = 1;

// ---------- chargement ----------

async function chargerPromotions() {
  const blocs = ["prix-etat-kpis", "prix-etat-boutiques", "prix-etat-prix-boutiques", "prix-etat-reduc-boutiques",
    "prix-etat-repartition", "prix-etat-tableau"];
  for (const bloc of blocs) {
    afficherEtat(bloc, "chargement",
      "Récupération des offres en cours (un appel par boutique, environ 30 secondes la première fois)...");
  }
  try {
    prixDonnees = await chargerJson("/offres");
    prixErreur = null;
    remplirListeBoutiques();
  } catch (e) {
    prixDonnees = null;
    prixErreur = e.message;
  }
  afficherPromotions();
  chargerReductions();
}

// Q3 vient d'un autre appel (offres triées par réduction), il a donc son propre état
async function chargerReductions() {
  afficherEtat("prix-etat-reductions", "chargement", "Récupération des données en cours...");
  try {
    const offres = await chargerJson("/reductions?limit=10");
    if (offres.length === 0) {
      afficherEtat("prix-etat-reductions", "vide", "Aucune offre en promotion en ce moment.");
      return;
    }
    afficherEtat("prix-etat-reductions", "", "");
    barres("prix-graph-reductions", offres.map(o => o.titre + " (" + o.boutique + ")"), offres.map(o => o.reduction),
      "Réduction (%)", PRIX_ORANGE, true);
  } catch (e) {
    afficherEtat("prix-etat-reductions", "erreur", e.message, chargerReductions);
  }
}

function remplirListeBoutiques() {
  const select = document.getElementById("prix-filtre-boutique");
  const choix = select.value;
  select.innerHTML = '<option value="toutes">Toutes les boutiques</option>';
  for (const b of prixDonnees.boutiques) {
    const option = document.createElement("option");
    option.value = b.boutique;
    option.textContent = b.boutique;
    select.appendChild(option);
  }
  select.value = choix;
  if (select.value === "") select.value = "toutes";
}

// ---------- filtres ----------

// Toutes les offres après les filtres, ou null si on ne peut rien afficher dans ce bloc
function offresFiltrees(idEtat) {
  if (prixErreur) {
    afficherEtat(idEtat, "erreur", "Impossible de récupérer les offres. " + prixErreur, chargerPromotions);
    return null;
  }
  if (!prixDonnees) return null;

  const boutique = document.getElementById("prix-filtre-boutique").value;
  const seulementPromo = document.getElementById("prix-filtre-promo").checked;
  const prixMax = document.getElementById("prix-filtre-max").value;

  let offres = [];
  for (const b of prixDonnees.boutiques) {
    if (boutique === "toutes" || boutique === b.boutique) {
      offres = offres.concat(b.offres);
    }
  }
  if (seulementPromo) {
    offres = offres.filter(o => o.en_promo);
  }
  if (prixMax !== "") {
    offres = offres.filter(o => o.prix <= Number(prixMax));
  }
  if (offres.length === 0) {
    afficherEtat(idEtat, "vide", "Aucune offre ne correspond à ces critères.");
    return null;
  }
  afficherEtat(idEtat, "", "");
  return offres;
}

function moyenne(valeurs) {
  if (valeurs.length === 0) return null;
  let somme = 0;
  for (const v of valeurs) somme += v;
  return somme / valeurs.length;
}

// ---------- affichage ----------

function afficherIndicateursPrix() {
  const offres = offresFiltrees("prix-etat-kpis");
  if (!offres) return;
  const enPromo = offres.filter(o => o.en_promo);
  const reductionToutes = moyenne(offres.map(o => o.reduction));
  const reductionPromo = moyenne(enPromo.map(o => o.reduction));

  document.getElementById("prix-kpi-boutiques").textContent = prixDonnees.boutiques.length;
  // Q2 : deux chiffres, sinon la moyenne est difficile à lire (les offres à 0 % la tirent vers le bas)
  document.getElementById("prix-kpi-reduction").textContent = nombreFr(reductionToutes) + " %";
  document.getElementById("prix-kpi-reduction-detail").textContent =
    "réduction moyenne sur toutes les offres (" + (reductionPromo === null ? "-" : nombreFr(reductionPromo) + " %") +
    " sur les offres en promotion)";
  document.getElementById("prix-kpi-promo").textContent = nombreFr(100 * enPromo.length / offres.length) + " %";
  document.getElementById("prix-kpi-prix").textContent = nombreFr(moyenne(offres.map(o => o.prix)), 2) + " $";
}

function afficherBoutiques() {
  if (prixErreur) {
    afficherEtat("prix-etat-boutiques", "erreur", "Impossible de récupérer les offres. " + prixErreur, chargerPromotions);
    return;
  }
  if (!prixDonnees) return;
  const boutiques = prixDonnees.boutiques.filter(b => b.nb_offres_estime !== null);
  if (boutiques.length === 0) {
    afficherEtat("prix-etat-boutiques", "vide", "CheapShark n'a pas donné le nombre d'offres des boutiques.");
    return;
  }
  boutiques.sort((a, b) => b.nb_offres_estime - a.nb_offres_estime);
  afficherEtat("prix-etat-boutiques", "", "");
  try {
    barres("prix-graph-boutiques", boutiques.map(b => b.boutique), boutiques.map(b => b.nb_offres_estime),
      "Nombre d'offres", PRIX_BLEU, true);
  } catch (e) {
    afficherEtat("prix-etat-boutiques", "erreur", e.message);
  }
}

// Q5 : prix moyen et réduction moyenne de chaque boutique, sur ses offres récupérées
function afficherComparaisonBoutiques() {
  if (prixErreur) {
    afficherEtat("prix-etat-prix-boutiques", "erreur", "Impossible de récupérer les offres. " + prixErreur, chargerPromotions);
    afficherEtat("prix-etat-reduc-boutiques", "erreur", "Impossible de récupérer les offres. " + prixErreur, chargerPromotions);
    return;
  }
  if (!prixDonnees) return;
  const lignes = [];
  for (const b of prixDonnees.boutiques) {
    if (b.offres.length > 0) {
      lignes.push({
        boutique: b.boutique,
        prix: moyenne(b.offres.map(o => o.prix)),
        reduction: moyenne(b.offres.map(o => o.reduction))
      });
    }
  }
  if (lignes.length === 0) {
    afficherEtat("prix-etat-prix-boutiques", "vide", "Aucune offre récupérée.");
    afficherEtat("prix-etat-reduc-boutiques", "vide", "Aucune offre récupérée.");
    return;
  }
  // même ordre dans les deux graphiques (du prix moyen le plus élevé au plus bas) pour pouvoir comparer
  lignes.sort((a, b) => b.prix - a.prix);
  afficherEtat("prix-etat-prix-boutiques", "", "");
  afficherEtat("prix-etat-reduc-boutiques", "", "");
  try {
    barres("prix-graph-prix-boutiques", lignes.map(l => l.boutique), lignes.map(l => Math.round(l.prix * 100) / 100),
      "Prix moyen ($)", PRIX_VERT, true);
    barres("prix-graph-reduc-boutiques", lignes.map(l => l.boutique), lignes.map(l => Math.round(l.reduction)),
      "Réduction moyenne (%)", PRIX_ORANGE, true);
  } catch (e) {
    afficherEtat("prix-etat-prix-boutiques", "erreur", e.message);
  }
}

function afficherRepartition() {
  const offres = offresFiltrees("prix-etat-repartition");
  if (!offres) return;
  const comptes = TRANCHES.map(t => offres.filter(o => o.prix >= t.min && o.prix < t.max).length);
  try {
    barres("prix-graph-repartition", TRANCHES.map(t => t.nom), comptes, "Nombre d'offres", PRIX_VIOLET);
  } catch (e) {
    afficherEtat("prix-etat-repartition", "erreur", e.message);
  }
}

function afficherTableauOffres() {
  const corps = document.getElementById("prix-tableau");
  corps.innerHTML = "";
  let offres = offresFiltrees("prix-etat-tableau");
  if (!offres) return;

  const recherche = document.getElementById("prix-recherche").value.trim().toLowerCase();
  if (recherche !== "") {
    offres = offres.filter(o => o.titre.toLowerCase().includes(recherche));
  }
  if (offres.length === 0) {
    afficherEtat("prix-etat-tableau", "vide", "Aucune offre ne correspond à « " + recherche + " ».");
    document.getElementById("prix-page-info").textContent = "";
    return;
  }
  // les plus fortes réductions en premier
  offres = [...offres];
  offres.sort((a, b) => b.reduction - a.reduction);

  const nbPages = Math.ceil(offres.length / PRIX_OFFRES_PAR_PAGE);
  if (prixPage > nbPages) prixPage = nbPages;
  const debut = (prixPage - 1) * PRIX_OFFRES_PAR_PAGE;

  for (const o of offres.slice(debut, debut + PRIX_OFFRES_PAR_PAGE)) {
    const ligne = corps.insertRow();
    const valeurs = [
      o.titre, o.boutique, nombreFr(o.prix, 2) + " $", nombreFr(o.prix_normal, 2) + " $",
      o.reduction > 0 ? "-" + nombreFr(o.reduction) + " %" : "-",
      o.metacritic === null ? "-" : nombreFr(o.metacritic),
      o.avis_steam === null ? "-" : nombreFr(o.avis_steam) + " %"
    ];
    valeurs.forEach(v => ligne.insertCell().textContent = v);
    // lien vers l'offre sur CheapShark (qui redirige vers la boutique)
    const cellule = ligne.insertCell();
    if (o.deal_id) {
      const lien = document.createElement("a");
      lien.href = "https://www.cheapshark.com/redirect?dealID=" + encodeURIComponent(o.deal_id);
      lien.target = "_blank";
      lien.textContent = "Voir";
      cellule.appendChild(lien);
    }
  }

  document.getElementById("prix-page-info").textContent =
    "Page " + prixPage + " sur " + nbPages + " (" + offres.length + " offres)";
  document.getElementById("prix-page-prec").disabled = (prixPage <= 1);
  document.getElementById("prix-page-suiv").disabled = (prixPage >= nbPages);
}

function afficherBandeauPrix() {
  const messages = [];
  if (prixDonnees) {
    document.getElementById("prix-date").textContent = "Données récupérées le " + dateFr(prixDonnees.date) + ".";
    if (prixDonnees.perime) {
      messages.push("CheapShark ne répond pas : les offres affichées datent du " + dateFr(prixDonnees.date) + ".");
    }
    if (prixDonnees.boutiques_en_echec.length > 0) {
      messages.push("Boutiques non récupérées : " + prixDonnees.boutiques_en_echec.join(", ") + ". Les chiffres portent sur les autres boutiques.");
    }
  }
  const bandeau = document.getElementById("prix-bandeau");
  bandeau.textContent = messages.join(" ");
  bandeau.classList.toggle("cache", messages.length === 0);
}

function afficherPromotions() {
  afficherIndicateursPrix();
  afficherBoutiques();
  afficherComparaisonBoutiques();
  afficherRepartition();
  afficherTableauOffres();
  afficherBandeauPrix();
}

// ---------- événements ----------

function brancherPromotions() {
  for (const id of ["prix-filtre-boutique", "prix-filtre-promo", "prix-filtre-max"]) {
    document.getElementById(id).addEventListener("change", () => {
      prixPage = 1;
      afficherIndicateursPrix();
      afficherRepartition();
      afficherTableauOffres();
    });
  }
  document.getElementById("prix-recherche").addEventListener("input", () => {
    prixPage = 1;
    afficherTableauOffres();
  });
  document.getElementById("prix-page-prec").addEventListener("click", () => {
    prixPage--;
    afficherTableauOffres();
  });
  document.getElementById("prix-page-suiv").addEventListener("click", () => {
    prixPage++;
    afficherTableauOffres();
  });
}

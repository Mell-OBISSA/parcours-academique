// Point d'entrée du dashboard : chargement des données, filtres et affichage.

import { chargerAvecMemoire, oublier } from "./api.js";
import {
  preparerJeux, filtrerJeux, top, calculerIndicateurs, jeuxAvecTempsDeJeu,
  formaterNombre, formaterProprietaires,
} from "./donnees.js";
import { barresHorizontales, barresVerticales, nuage } from "./graphiques.js";

const URL_LISTE = (liste) => `/api/jeux?liste=${liste}`;
const URL_GENRES = "/api/genres";
const LIGNES_PAR_PAGE = 20;

const etat = {
  listes: {},     // { recents: { jeux, rejets, meta } | { erreur } }
  genres: null,   // { meta } | { erreur }
  tri: { colonne: "joueursSimultanes", sens: -1 },
  page: 0,
};

const $ = (id) => document.getElementById(id);

function filtres() {
  return {
    liste: $("filtre-liste").value,
    nombre: Number($("filtre-nombre").value),
    modele: $("filtre-modele").value,
    recherche: $("filtre-recherche").value,
  };
}

// --- États des blocs (chargement, erreur, vide, ok) ---------------------------

function etatBloc(nom, typeEtat, message = "", reessayer = null) {
  const bloc = document.querySelector(`[data-bloc="${nom}"]`);
  const zone = bloc.querySelector(".etat");
  bloc.dataset.etat = typeEtat;
  zone.className = typeEtat === "erreur" ? "etat erreur" : "etat";
  zone.textContent = typeEtat === "ok" ? "" : message;
  if (reessayer) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = "Réessayer";
    bouton.addEventListener("click", reessayer);
    zone.append(document.createElement("br"), bouton);
  }
}

function bandeau(messages) {
  const zone = $("bandeau");
  zone.hidden = messages.length === 0;
  zone.innerHTML = "";
  for (const m of messages) {
    const p = document.createElement("div");
    p.textContent = m;
    zone.append(p);
  }
}

// --- Chargement ------------------------------------------------------------------

async function chargerListe(liste) {
  try {
    const reponse = await chargerAvecMemoire(URL_LISTE(liste));
    const { jeux, rejets } = preparerJeux(reponse.donnees);
    etat.listes[liste] = { jeux, rejets, meta: reponse };
  } catch (e) {
    etat.listes[liste] = { erreur: e.message };
  }
}

async function chargerGenres() {
  etatBloc("genres", "chargement", "Comptage des jeux par genre en cours (une douzaine d'appels à SteamSpy, la première fois peut prendre 15 secondes)...");
  try {
    etat.genres = { meta: await chargerAvecMemoire(URL_GENRES) };
  } catch (e) {
    etat.genres = { erreur: e.message };
  }
  afficherGenres();
  afficherBandeau();
}

async function toutCharger() {
  for (const nom of ["kpis", "communaute", "mobilisation", "relation", "temps", "detail"]) {
    etatBloc(nom, "chargement", "Récupération des données en cours...");
  }
  await Promise.all([chargerListe("recents"), chargerListe("proprietaires")]);
  afficherTout();
}

function reessayerListe(liste) {
  return async () => {
    oublier(URL_LISTE(liste));
    await toutCharger();
  };
}

// --- Affichage ---------------------------------------------------------------------

// Renvoie les jeux d'une liste après filtres, ou affiche l'état d'erreur/vide dans le bloc.
function jeuxPour(nomBloc, liste) {
  const donnees = etat.listes[liste];
  if (!donnees) return null;
  if (donnees.erreur) {
    etatBloc(nomBloc, "erreur", `Impossible de récupérer les données. ${donnees.erreur}`, reessayerListe(liste));
    return null;
  }
  const jeux = filtrerJeux(donnees.jeux, { modele: filtres().modele });
  if (jeux.length === 0) {
    etatBloc(nomBloc, "vide", "Aucun jeu ne correspond à ces critères.");
    return null;
  }
  etatBloc(nomBloc, "ok");
  return jeux;
}

function grapheDisponible(nomBloc) {
  if (typeof Chart !== "undefined") return true;
  etatBloc(nomBloc, "erreur", "La bibliothèque de graphiques (Chart.js) n'a pas pu être chargée. Vérifiez la connexion à internet.");
  return false;
}

function afficherIndicateurs() {
  const jeux = jeuxPour("kpis", filtres().liste);
  if (!jeux) return;
  const ind = calculerIndicateurs(jeux);
  $("kpi-joueurs").textContent = formaterNombre(ind.joueursTotal);
  $("kpi-plus-joue").textContent = ind.plusJoue.nom;
  $("kpi-plus-joue").title = ind.plusJoue.nom;
  $("kpi-plus-joue-detail").textContent = `jeu le plus joué (${formaterNombre(ind.plusJoue.joueursSimultanes)} joueurs)`;
  $("kpi-avis").textContent = ind.pctPositif === null ? "-" : `${ind.pctPositif.toFixed(0)} %`;
  $("kpi-gratuits").textContent = ind.partGratuits === null ? "-" : `${ind.partGratuits.toFixed(0)} %`;
}

function afficherCommunaute() {
  const jeux = jeuxPour("communaute", "proprietaires");
  if (!jeux || !grapheDisponible("communaute")) return;
  const selection = top(jeux, (j) => j.proprietaires.milieu, filtres().nombre);
  barresHorizontales("graph-communaute", selection.map((j) => j.nom),
    selection.map((j) => j.proprietaires.milieu), "Propriétaires estimés");
}

function afficherMobilisation() {
  const jeux = jeuxPour("mobilisation", "recents");
  if (!jeux || !grapheDisponible("mobilisation")) return;
  const selection = top(jeux, (j) => j.joueursSimultanes, filtres().nombre);
  barresHorizontales("graph-mobilisation", selection.map((j) => j.nom),
    selection.map((j) => j.joueursSimultanes), "Joueurs simultanés");
}

function afficherRelation() {
  const jeux = jeuxPour("relation", filtres().liste);
  if (!jeux || !grapheDisponible("relation")) return;
  // l'échelle log n'accepte pas 0 : on écarte les jeux sans joueur ou sans propriétaire
  const points = jeux
    .filter((j) => j.proprietaires.milieu > 0 && j.joueursSimultanes > 0)
    .map((j) => ({ x: j.proprietaires.milieu, y: j.joueursSimultanes, nom: j.nom }));
  if (points.length === 0) {
    etatBloc("relation", "vide", "Aucun jeu exploitable pour ce graphique.");
    return;
  }
  nuage("graph-relation", points, {
    titreX: "Propriétaires estimés (log)", titreY: "Joueurs simultanés (log)", logX: true, logY: true,
  });
}

function afficherTemps() {
  const jeux = jeuxPour("temps", filtres().liste);
  if (!jeux || !grapheDisponible("temps")) return;
  const avecTemps = jeuxAvecTempsDeJeu(jeux);
  if (avecTemps.length === 0) {
    etatBloc("temps", "vide",
      "Donnée indisponible : SteamSpy ne renvoie pas de temps de jeu exploitable pour ces jeux (valeur 0). Le graphique s'affichera quand la donnée sera de nouveau fournie.");
    return;
  }
  const points = avecTemps.map((j) => ({ x: j.tempsMoyenHeures, y: j.pctPositif, nom: j.nom }));
  nuage("graph-temps", points, {
    titreX: "Temps de jeu moyen en heures (log)", titreY: "Avis positifs", logX: true,
    formatY: (v) => `${Math.round(v)} %`,
  });
}

function afficherGenres() {
  const g = etat.genres;
  if (!g) return;
  if (g.erreur) {
    etatBloc("genres", "erreur", `Impossible de récupérer les genres. ${g.erreur}`, () => {
      oublier(URL_GENRES);
      chargerGenres();
    });
    return;
  }
  const genres = [...g.meta.donnees.genres].filter((x) => x.nb_jeux > 0).sort((a, b) => b.nb_jeux - a.nb_jeux);
  if (genres.length === 0) {
    etatBloc("genres", "vide", "SteamSpy n'a renvoyé aucun jeu pour ces genres.");
    return;
  }
  if (!grapheDisponible("genres")) return;
  etatBloc("genres", "ok");
  barresVerticales("graph-genres", genres.map((x) => x.genre), genres.map((x) => x.nb_jeux), "Nombre de jeux");
}

// --- Tableau ----------------------------------------------------------------------------

function valeurTri(jeu, colonne) {
  if (colonne === "proprietaires") return jeu.proprietaires.milieu;
  const v = jeu[colonne];
  return v === null || v === undefined ? -Infinity : v;
}

function afficherTableau() {
  const jeux = jeuxPour("detail", filtres().liste);
  const corps = $("corps-tableau");
  corps.innerHTML = "";
  if (!jeux) return;

  const recherche = filtres().recherche;
  const lignes = filtrerJeux(jeux, { recherche }).sort((a, b) => {
    const va = valeurTri(a, etat.tri.colonne);
    const vb = valeurTri(b, etat.tri.colonne);
    if (typeof va === "string") return etat.tri.sens * va.localeCompare(vb, "fr");
    return etat.tri.sens * (va - vb);
  });
  if (lignes.length === 0) {
    etatBloc("detail", "vide", `Aucun jeu ne correspond à "${recherche}".`);
    return;
  }

  const nbPages = Math.ceil(lignes.length / LIGNES_PAR_PAGE);
  etat.page = Math.min(etat.page, nbPages - 1);
  const debut = etat.page * LIGNES_PAR_PAGE;

  for (const j of lignes.slice(debut, debut + LIGNES_PAR_PAGE)) {
    const tr = document.createElement("tr");
    const cellules = [
      [j.nom, ""],
      [j.editeur || "-", ""],
      [formaterProprietaires(j.proprietaires), ""],
      [j.joueursSimultanes.toLocaleString("fr-FR"), "nombre"],
      [j.pctPositif === null ? "-" : `${j.pctPositif.toFixed(0)} %`, "nombre"],
      [j.tempsMoyenHeures > 0 ? `${Math.round(j.tempsMoyenHeures)} h` : "-", "nombre"],
      [j.prix === null ? "-" : j.prix === 0 ? "Gratuit" : `${j.prix.toFixed(2).replace(".", ",")} $`, "nombre"],
      [j.remise > 0 ? `-${j.remise} %` : "-", "nombre"],
    ];
    for (const [texte, classe] of cellules) {
      const td = document.createElement("td");
      td.textContent = texte;
      if (classe) td.className = classe;
      tr.append(td);
    }
    corps.append(tr);
  }

  $("page-info").textContent = `Page ${etat.page + 1} sur ${nbPages} (${lignes.length} jeux)`;
  $("page-prec").disabled = etat.page === 0;
  $("page-suiv").disabled = etat.page >= nbPages - 1;

  document.querySelectorAll("th[data-tri]").forEach((th) => {
    th.classList.remove("tri-asc", "tri-desc");
    if (th.dataset.tri === etat.tri.colonne) th.classList.add(etat.tri.sens > 0 ? "tri-asc" : "tri-desc");
  });
}

// --- Bandeau d'information (date, cache, données partielles) ----------------------------

function afficherBandeau() {
  const messages = [];
  const dates = [];

  for (const [liste, d] of Object.entries(etat.listes)) {
    if (!d.meta) continue;
    dates.push(d.meta.recupere_le);
    if (d.meta.perime) {
      messages.push(`SteamSpy ne répond pas : la liste "${liste}" affichée date du ${formaterDate(d.meta.recupere_le)} et n'est pas à jour.`);
    }
    if (d.rejets.length > 0) {
      messages.push(`Liste "${liste}" : ${d.rejets.length} jeu(x) ignoré(s) car leurs données sont invalides. Les indicateurs portent sur ${d.jeux.length} jeux.`);
    }
  }
  const g = etat.genres?.meta;
  if (g) {
    if (g.perime) messages.push(`Les genres affichés datent du ${formaterDate(g.recupere_le)} (SteamSpy ne répond pas).`);
    if (g.donnees.genres_en_echec.length > 0) {
      messages.push(`Genres non récupérés : ${g.donnees.genres_en_echec.join(", ")}. Le graphique Q2 est incomplet.`);
    }
  }

  bandeau(messages);
  if (dates.length > 0) {
    const plusAncienne = dates.sort()[0];
    $("date-maj").textContent = `Données récupérées le ${formaterDate(plusAncienne)}.`;
  }
}

function formaterDate(iso) {
  return new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

function afficherTout() {
  afficherIndicateurs();
  afficherCommunaute();
  afficherMobilisation();
  afficherRelation();
  afficherTemps();
  afficherTableau();
  afficherBandeau();
}

// --- Événements -----------------------------------------------------------------------------

function brancherEvenements() {
  for (const id of ["filtre-liste", "filtre-nombre", "filtre-modele"]) {
    $(id).addEventListener("change", () => {
      etat.page = 0;
      afficherTout();
    });
  }
  $("filtre-recherche").addEventListener("input", () => {
    etat.page = 0;
    afficherTableau();
  });
  $("page-prec").addEventListener("click", () => { etat.page--; afficherTableau(); });
  $("page-suiv").addEventListener("click", () => { etat.page++; afficherTableau(); });

  document.querySelectorAll("th[data-tri]").forEach((th) => {
    th.addEventListener("click", () => {
      const colonne = th.dataset.tri;
      etat.tri = etat.tri.colonne === colonne
        ? { colonne, sens: -etat.tri.sens }
        : { colonne, sens: colonne === "nom" || colonne === "editeur" ? 1 : -1 };
      afficherTableau();
    });
  });

  $("actualiser").addEventListener("click", async () => {
    $("actualiser").disabled = true;
    oublier(URL_LISTE("recents"));
    oublier(URL_LISTE("proprietaires"));
    oublier(URL_GENRES);
    await Promise.all([toutCharger(), chargerGenres()]);
    $("actualiser").disabled = false;
  });
}

brancherEvenements();
toutCharger();
chargerGenres();

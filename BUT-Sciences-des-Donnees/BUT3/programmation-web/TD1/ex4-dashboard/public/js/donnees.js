// Validation et transformation des données SteamSpy.
// Fonctions sans effet de bord : elles ne touchent pas à la page, ce qui permet
// de les tester sans navigateur (voir tests/donnees.test.mjs).

// "20,000,000 .. 50,000,000" -> { min: 20000000, max: 50000000, milieu: 35000000 }
export function lireProprietaires(texte) {
  if (typeof texte !== "string") return null;
  const morceaux = texte.split("..").map((m) => Number(m.replace(/[,\s]/g, "")));
  if (morceaux.length !== 2 || morceaux.some((n) => !Number.isFinite(n) || n < 0)) return null;
  const [min, max] = morceaux;
  if (max < min) return null;
  return { min, max, milieu: (min + max) / 2 };
}

function entierPositif(valeur) {
  const n = Number(valeur);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

// Transforme une ligne brute de l'API en objet propre, ou renvoie la raison du rejet.
export function nettoyerJeu(brut) {
  if (!brut || typeof brut !== "object") return { erreur: "ligne vide" };
  if (typeof brut.name !== "string" || brut.name.trim() === "") return { erreur: "nom manquant" };

  const proprietaires = lireProprietaires(brut.owners);
  if (!proprietaires) return { erreur: `propriétaires illisibles pour ${brut.name}` };

  const ccu = entierPositif(brut.ccu);
  const positifs = entierPositif(brut.positive);
  const negatifs = entierPositif(brut.negative);
  if (ccu === null || positifs === null || negatifs === null) {
    return { erreur: `valeur numérique invalide pour ${brut.name}` };
  }

  // le prix arrive en centimes et sous forme de texte ("4499")
  const prixCentimes = entierPositif(brut.price);
  const remise = entierPositif(brut.discount);
  const tempsMinutes = entierPositif(brut.average_forever);

  return {
    jeu: {
      id: brut.appid,
      nom: brut.name.trim(),
      editeur: typeof brut.publisher === "string" ? brut.publisher : "",
      proprietaires,
      joueursSimultanes: ccu,
      avisPositifs: positifs,
      avisNegatifs: negatifs,
      pctPositif: positifs + negatifs > 0 ? (100 * positifs) / (positifs + negatifs) : null,
      prix: prixCentimes === null ? null : prixCentimes / 100,
      remise: remise ?? 0,
      tempsMoyenHeures: tempsMinutes === null ? null : tempsMinutes / 60,
    },
  };
}

// L'API renvoie un objet { appid: ligne }. On garde les lignes valides et on compte les autres.
export function preparerJeux(reponse) {
  const jeux = [];
  const rejets = [];
  if (!reponse || typeof reponse !== "object") return { jeux, rejets: ["réponse vide"] };
  for (const brut of Object.values(reponse)) {
    const resultat = nettoyerJeu(brut);
    if (resultat.jeu) jeux.push(resultat.jeu);
    else rejets.push(resultat.erreur);
  }
  return { jeux, rejets };
}

export function filtrerJeux(jeux, { modele = "tous", recherche = "" } = {}) {
  const texte = recherche.trim().toLowerCase();
  return jeux.filter((j) => {
    if (modele === "gratuits" && j.prix !== 0) return false;
    if (modele === "payants" && !(j.prix > 0)) return false;
    if (texte && !j.nom.toLowerCase().includes(texte)) return false;
    return true;
  });
}

export function top(jeux, valeur, n) {
  return [...jeux].sort((a, b) => valeur(b) - valeur(a)).slice(0, n);
}

// Indicateurs du haut de page. Le pourcentage d'avis positifs est calculé sur les totaux
// (somme des positifs / somme des avis) et pas comme une moyenne de pourcentages,
// sinon un jeu avec 50 avis pèserait autant qu'un jeu avec 2 millions d'avis.
export function calculerIndicateurs(jeux) {
  if (jeux.length === 0) return null;
  const joueursTotal = jeux.reduce((s, j) => s + j.joueursSimultanes, 0);
  const plusJoue = top(jeux, (j) => j.joueursSimultanes, 1)[0];
  const positifs = jeux.reduce((s, j) => s + j.avisPositifs, 0);
  const avis = jeux.reduce((s, j) => s + j.avisPositifs + j.avisNegatifs, 0);
  const avecPrix = jeux.filter((j) => j.prix !== null);
  const gratuits = avecPrix.filter((j) => j.prix === 0).length;
  return {
    joueursTotal,
    plusJoue,
    pctPositif: avis > 0 ? (100 * positifs) / avis : null,
    partGratuits: avecPrix.length > 0 ? (100 * gratuits) / avecPrix.length : null,
  };
}

// SteamSpy ne renvoie pas toujours le temps de jeu : le 9 novembre 2026 il valait 0
// pour tous les jeux. On ne trace la question 5 que si la donnée existe.
export function jeuxAvecTempsDeJeu(jeux) {
  return jeux.filter((j) => j.tempsMoyenHeures > 0 && j.pctPositif !== null);
}

export function formaterNombre(n) {
  if (n === null || n === undefined) return "-";
  if (n >= 1e6) return (n / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " M";
  if (n >= 1e3) return (n / 1e3).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " k";
  return n.toLocaleString("fr-FR");
}

export function formaterProprietaires(p) {
  return `${formaterNombre(p.min)} à ${formaterNombre(p.max)}`;
}

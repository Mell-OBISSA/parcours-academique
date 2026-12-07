// Appels au serveur local (qui interroge SteamSpy à notre place).
// On distingue trois cas d'échec, comme vu en CM :
// - pas de réponse du tout (serveur arrêté, réseau, délai dépassé),
// - une réponse avec un code d'erreur HTTP,
// - une réponse qui n'est pas du JSON exploitable.

const DELAI_MAX_MS = 30000;

export class ErreurChargement extends Error {
  constructor(message, type) {
    super(message);
    this.type = type; // "reseau" | "http" | "format"
  }
}

export async function chargerJson(url) {
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MAX_MS);

  let reponse;
  try {
    reponse = await fetch(url, { signal: controleur.signal });
  } catch (e) {
    const message = e.name === "AbortError"
      ? "Le serveur met trop de temps à répondre."
      : "Impossible de joindre le serveur. Est-il bien lancé ?";
    throw new ErreurChargement(message, "reseau");
  } finally {
    clearTimeout(minuteur);
  }

  let corps = null;
  try {
    corps = await reponse.json();
  } catch {
    // corps reste null, on décide plus bas selon le code HTTP
  }

  // fetch ne lève pas d'erreur sur un 404 ou un 502, il faut tester response.ok
  if (!reponse.ok) {
    const detail = corps && corps.erreur ? ` : ${corps.erreur}` : "";
    throw new ErreurChargement(`Erreur ${reponse.status}${detail}`, "http");
  }
  if (!corps || typeof corps !== "object" || !("donnees" in corps)) {
    throw new ErreurChargement("Réponse du serveur illisible.", "format");
  }
  return corps;
}

// Les réponses déjà reçues sont gardées pendant la session : changer un filtre
// ou revenir sur une liste ne rappelle pas le serveur.
const memoire = new Map();

export async function chargerAvecMemoire(url) {
  if (!memoire.has(url)) {
    const promesse = chargerJson(url);
    memoire.set(url, promesse);
    promesse.catch(() => memoire.delete(url)); // en cas d'échec, on pourra réessayer
  }
  return memoire.get(url);
}

export function oublier(url) {
  memoire.delete(url);
}

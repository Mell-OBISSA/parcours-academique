// Appels au backend et gestion des erreurs (cf. CM 3A)

const API = "http://localhost:8001";

// Les réponses déjà reçues sont gardées ici : quand on change un filtre,
// on ne rappelle pas l'API, on réutilise les données déjà chargées.
const reponsesRecues = {};

async function chargerJson(chemin) {
  if (reponsesRecues[chemin]) {
    return reponsesRecues[chemin];
  }

  let reponse;
  try {
    reponse = await fetch(API + chemin);
  } catch (e) {
    // pas de réponse du tout : le backend n'est pas lancé
    throw new Error("Impossible de joindre le serveur des données. Est-il bien lancé ?");
  }

  // fetch ne lève pas d'erreur sur un 404 ou un 502 : il faut tester response.ok
  if (!reponse.ok) {
    let message = "Le serveur a renvoyé une erreur (" + reponse.status + ").";
    try {
      const corps = await reponse.json();
      if (corps.detail) {
        message = corps.detail;   // message écrit par notre backend (ex : "SteamSpy est injoignable")
      }
    } catch (e) {
      // pas de JSON dans la réponse : on garde le message général
    }
    throw new Error(message);
  }

  let donnees;
  try {
    donnees = await reponse.json();
  } catch (e) {
    throw new Error("La réponse du serveur est illisible.");
  }

  reponsesRecues[chemin] = donnees;
  return donnees;
}

// Pour le bouton Actualiser : on oublie ce qui a été reçu
function oublierReponses() {
  for (const chemin in reponsesRecues) {
    delete reponsesRecues[chemin];
  }
}

// Affiche un message dans la zone d'état d'un bloc : "chargement", "vide", "erreur" ou "" (rien).
// Pour une erreur, on peut ajouter un bouton Réessayer.
function afficherEtat(idBloc, type, message, fonctionReessayer) {
  const bloc = document.getElementById(idBloc);
  bloc.className = "etat " + type;
  bloc.textContent = message || "";

  if (type === "erreur" && fonctionReessayer) {
    const bouton = document.createElement("button");
    bouton.textContent = "Réessayer";
    bouton.addEventListener("click", fonctionReessayer);
    bloc.appendChild(bouton);
  }
}

// Nombre à la française (1 234,5). "-" si la valeur manque.
function nombreFr(n, decimales = 0) {
  if (n === null || n === undefined) {
    return "-";
  }
  return n.toLocaleString("fr-FR", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

// Grand nombre en abrégé : 35 000 000 -> "35 M", 12 500 -> "12,5 k"
function nombreCourt(n) {
  if (n === null || n === undefined) {
    return "-";
  }
  if (n >= 1000000) {
    return nombreFr(n / 1000000, 1) + " M";
  }
  if (n >= 1000) {
    return nombreFr(n / 1000, 1) + " k";
  }
  return nombreFr(n);
}

function dateFr(texteDate) {
  return new Date(texteDate).toLocaleString("fr-FR");
}

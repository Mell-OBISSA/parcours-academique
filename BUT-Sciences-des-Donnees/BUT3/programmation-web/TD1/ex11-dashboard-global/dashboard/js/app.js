// Lancement du dashboard global : onglets, bouton Actualiser et chargement des 3 parties

let suiviCharge = false;

function ouvrirOnglet(nom) {
  for (const onglet of ["popularite", "promotions", "suivi"]) {
    document.getElementById("onglet-" + onglet).classList.toggle("cache", onglet !== nom);
  }
  for (const bouton of document.querySelectorAll(".onglets button")) {
    bouton.classList.toggle("actif", bouton.dataset.onglet === nom);
  }
  // on garde l'onglet dans l'adresse (#promotions) : un rafraîchissement revient au même endroit
  location.hash = nom;

  // l'onglet 3 fait beaucoup d'appels : on ne le charge que quand on l'ouvre
  if (nom === "suivi" && !suiviCharge) {
    suiviCharge = true;
    chargerSuivi();
  }
  // un graphique créé dans un onglet caché a une mauvaise taille : on redessine en ouvrant l'onglet
  if (nom === "popularite") {
    afficherPopularite();
    afficherGenres();
  } else if (nom === "promotions") {
    afficherPromotions();
    chargerReductions();
  }
}

for (const bouton of document.querySelectorAll(".onglets button")) {
  bouton.addEventListener("click", () => ouvrirOnglet(bouton.dataset.onglet));
}

brancherPopularite();
brancherPromotions();
brancherSuivi();

// les deux sources sont chargées chacune de leur côté :
// si l'une ne répond pas, l'onglet de l'autre reste utilisable
chargerPopularite();
chargerPromotions();

let ongletDepart = location.hash.replace("#", "");
if (!["popularite", "promotions", "suivi"].includes(ongletDepart)) {
  ongletDepart = "popularite";
}
ouvrirOnglet(ongletDepart);

document.getElementById("actualiser").addEventListener("click", async () => {
  try {
    await fetch(API + "/actualiser");
  } catch (e) {
    // serveur arrêté : chaque bloc affichera l'erreur
  }
  oublierReponses();
  chargerPopularite();
  chargerPromotions();
  if (suiviCharge) {
    chargerSuivi();
  }
});

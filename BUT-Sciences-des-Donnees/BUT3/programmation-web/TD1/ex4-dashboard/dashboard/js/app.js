// Lancement du dashboard SteamSpy

brancherPopularite();
chargerPopularite();

// Bouton Actualiser : on vide le cache du backend et nos réponses gardées, puis on recharge
document.getElementById("actualiser").addEventListener("click", async () => {
  try {
    await fetch(API + "/actualiser");
  } catch (e) {
    // si le serveur est arrêté, chargerPopularite affichera l'erreur dans chaque bloc
  }
  oublierReponses();
  chargerPopularite();
});

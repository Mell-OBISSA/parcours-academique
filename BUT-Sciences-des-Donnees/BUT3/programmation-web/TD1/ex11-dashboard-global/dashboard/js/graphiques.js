// Création des graphiques avec Chart.js
// Chaque graphique est gardé pour pouvoir le détruire avant de le redessiner
// (sinon Chart.js refuse de réutiliser le même canvas quand on change un filtre).

const graphiques = {};

function dessiner(idCanvas, config) {
  if (typeof Chart === "undefined") {
    throw new Error("La bibliothèque de graphiques n'a pas pu être chargée (pas d'accès à internet ?).");
  }
  Chart.defaults.locale = "fr-FR";
  if (graphiques[idCanvas]) {
    graphiques[idCanvas].destroy();
  }
  graphiques[idCanvas] = new Chart(document.getElementById(idCanvas), config);
}

// Diagramme en barres. horizontal = true quand les libellés sont longs (noms de jeux, de boutiques)
function barres(idCanvas, libelles, valeurs, nomSerie, couleur, horizontal = false) {
  dessiner(idCanvas, {
    type: "bar",
    data: {
      labels: libelles,
      datasets: [{ label: nomSerie, data: valeurs, backgroundColor: couleur }]
    },
    options: {
      indexAxis: horizontal ? "y" : "x",
      plugins: { legend: { display: false } },
      // l'axe des valeurs commence à 0, sinon les écarts paraissent plus grands qu'ils ne sont
      scales: horizontal ? { x: { beginAtZero: true } } : { y: { beginAtZero: true } }
    }
  });
}

// Nuage de points. points = [{ x: ..., y: ..., nom: "nom du jeu" }]
// Le nom du jeu s'affiche dans l'infobulle quand on passe la souris sur un point.
function nuage(idCanvas, points, titreX, titreY, logX, logY, couleur) {
  dessiner(idCanvas, {
    type: "scatter",
    data: { datasets: [{ data: points, backgroundColor: couleur }] },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (contexte) {
              const p = contexte.raw;
              return p.nom + " : " + nombreFr(p.x) + " / " + nombreFr(p.y);
            }
          }
        }
      },
      scales: {
        x: { type: logX ? "logarithmic" : "linear", title: { display: true, text: titreX } },
        y: { type: logY ? "logarithmic" : "linear", title: { display: true, text: titreY } }
      }
    }
  });
}

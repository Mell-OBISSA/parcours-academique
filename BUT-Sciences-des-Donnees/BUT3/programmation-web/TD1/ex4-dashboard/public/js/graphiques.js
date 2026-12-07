// Création des graphiques avec Chart.js (chargé dans index.html, objet global Chart).
// Chaque fonction détruit l'ancien graphique du même canvas avant d'en créer un nouveau,
// sinon Chart.js refuse de dessiner deux fois sur le même canvas.

import { formaterNombre } from "./donnees.js";

const COULEUR = "#2f6db5";
const COULEUR_CLAIRE = "rgba(47, 109, 181, 0.55)";
const graphiques = new Map();

function dessiner(idCanvas, configuration) {
  graphiques.get(idCanvas)?.destroy();
  const canvas = document.getElementById(idCanvas);
  const graphique = new Chart(canvas, configuration);
  graphiques.set(idCanvas, graphique);
  return graphique;
}

function raccourcir(texte, longueur) {
  return texte.length > longueur ? texte.slice(0, longueur - 3).trimEnd() + "..." : texte;
}

const axeNombres = {
  ticks: { callback: (valeur) => formaterNombre(valeur) },
};

export function barresHorizontales(idCanvas, libelles, valeurs, nomValeur) {
  return dessiner(idCanvas, {
    type: "bar",
    data: {
      labels: libelles,
      datasets: [{ label: nomValeur, data: valeurs, backgroundColor: COULEUR }],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => `${nomValeur} : ${c.parsed.x.toLocaleString("fr-FR")}` } },
      },
      scales: {
        x: axeNombres,
        // noms de jeux raccourcis sur l'axe (le nom complet reste dans l'infobulle)
        y: { ticks: { callback: (_, i) => raccourcir(libelles[i], 24) } },
      },
    },
  });
}

export function barresVerticales(idCanvas, libelles, valeurs, nomValeur) {
  return dessiner(idCanvas, {
    type: "bar",
    data: {
      labels: libelles,
      datasets: [{ label: nomValeur, data: valeurs, backgroundColor: COULEUR }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { ...axeNombres, beginAtZero: true } },
    },
  });
}

// Sur une échelle logarithmique, Chart.js met un libellé à chaque graduation (700, 800, 900...).
// On ne garde que les valeurs rondes 1, 2 et 5 de chaque puissance de 10.
function ticksLog(formater) {
  return {
    callback: (valeur) => {
      const mantisse = valeur / 10 ** Math.floor(Math.log10(valeur));
      return [1, 2, 5].includes(Math.round(mantisse * 1000) / 1000) ? formater(valeur) : "";
    },
    autoSkip: false,
  };
}

// points : [{ x, y, nom }]
export function nuage(idCanvas, points, { titreX, titreY, logX = false, logY = false, formatY }) {
  const formaterY = formatY ?? formaterNombre;
  return dessiner(idCanvas, {
    type: "scatter",
    data: {
      datasets: [{ data: points, backgroundColor: COULEUR_CLAIRE, pointRadius: 4, pointHoverRadius: 6 }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => {
              const p = c.raw;
              return `${p.nom} : ${formaterNombre(p.x)} / ${formaterY(p.y)}`;
            },
          },
        },
      },
      scales: {
        x: {
          type: logX ? "logarithmic" : "linear",
          title: { display: true, text: titreX },
          ticks: logX ? ticksLog(formaterNombre) : axeNombres.ticks,
        },
        y: {
          type: logY ? "logarithmic" : "linear",
          title: { display: true, text: titreY },
          ticks: logY ? ticksLog(formaterY) : { callback: (v) => formaterY(v) },
        },
      },
    },
  });
}

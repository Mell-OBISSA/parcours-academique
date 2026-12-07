// Tests unitaires des fonctions de préparation des données.
// Lancement depuis le dossier ex4-dashboard : node --test tests/

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lireProprietaires, nettoyerJeu, preparerJeux, filtrerJeux, calculerIndicateurs, jeuxAvecTempsDeJeu,
} from "../public/js/donnees.js";

const ligne = (modifs = {}) => ({
  appid: 1, name: "Jeu A", publisher: "Studio", owners: "20,000,000 .. 50,000,000",
  ccu: 1000, positive: 90, negative: 10, price: "4499", discount: "25", average_forever: 600,
  ...modifs,
});

test("lireProprietaires lit une fourchette SteamSpy", () => {
  assert.deepEqual(lireProprietaires("20,000,000 .. 50,000,000"), { min: 20e6, max: 50e6, milieu: 35e6 });
  assert.deepEqual(lireProprietaires("0 .. 20,000"), { min: 0, max: 20000, milieu: 10000 });
});

test("lireProprietaires refuse les formats inattendus", () => {
  assert.equal(lireProprietaires("beaucoup"), null);
  assert.equal(lireProprietaires(35000000), null);
  assert.equal(lireProprietaires("50,000 .. 20,000"), null);
  assert.equal(lireProprietaires(undefined), null);
});

test("nettoyerJeu convertit le prix en centimes et calcule le pourcentage d'avis positifs", () => {
  const { jeu } = nettoyerJeu(ligne());
  assert.equal(jeu.prix, 44.99);
  assert.equal(jeu.pctPositif, 90);
  assert.equal(jeu.tempsMoyenHeures, 10);
  assert.equal(jeu.remise, 25);
});

test("nettoyerJeu rejette une ligne avec une valeur numérique invalide", () => {
  assert.ok(nettoyerJeu(ligne({ ccu: "douze" })).erreur);
  assert.ok(nettoyerJeu(ligne({ positive: -3 })).erreur);
  assert.ok(nettoyerJeu(ligne({ name: "" })).erreur);
  assert.ok(nettoyerJeu(null).erreur);
});

test("un jeu sans avis a un pourcentage null, pas 0", () => {
  const { jeu } = nettoyerJeu(ligne({ positive: 0, negative: 0 }));
  assert.equal(jeu.pctPositif, null);
});

test("preparerJeux garde les lignes valides et compte les rejets", () => {
  const { jeux, rejets } = preparerJeux({ 1: ligne(), 2: ligne({ owners: "?" }), 3: ligne({ name: "Jeu B" }) });
  assert.equal(jeux.length, 2);
  assert.equal(rejets.length, 1);
});

test("preparerJeux accepte une réponse vide", () => {
  assert.deepEqual(preparerJeux({}), { jeux: [], rejets: [] });
});

test("filtrerJeux sépare gratuits et payants et cherche dans le nom", () => {
  const { jeux } = preparerJeux({ 1: ligne(), 2: ligne({ appid: 2, name: "Dota 2", price: "0" }) });
  assert.deepEqual(filtrerJeux(jeux, { modele: "gratuits" }).map((j) => j.nom), ["Dota 2"]);
  assert.deepEqual(filtrerJeux(jeux, { modele: "payants" }).map((j) => j.nom), ["Jeu A"]);
  assert.deepEqual(filtrerJeux(jeux, { recherche: "dota" }).map((j) => j.nom), ["Dota 2"]);
});

test("le pourcentage global d'avis positifs se calcule sur les totaux", () => {
  const { jeux } = preparerJeux({
    1: ligne({ positive: 900000, negative: 100000 }), // 90 %
    2: ligne({ appid: 2, name: "Petit jeu", positive: 1, negative: 9 }), // 10 %
  });
  const ind = calculerIndicateurs(jeux);
  // une moyenne des pourcentages donnerait 50 %, ce qui ne représente pas les avis réels
  assert.ok(Math.abs(ind.pctPositif - 89.9992) < 0.001);
});

test("calculerIndicateurs renvoie null sans jeu", () => {
  assert.equal(calculerIndicateurs([]), null);
});

test("jeuxAvecTempsDeJeu écarte les temps à 0", () => {
  const { jeux } = preparerJeux({ 1: ligne({ average_forever: 0 }), 2: ligne({ appid: 2, name: "B" }) });
  assert.deepEqual(jeuxAvecTempsDeJeu(jeux).map((j) => j.nom), ["B"]);
});

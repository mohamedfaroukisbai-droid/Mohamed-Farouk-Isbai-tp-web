"use strict";

/* ==========================================================
   Restaurant Dar Zitouna : interactivité
   1. Menu hamburger (mobile)
   2. Validation du formulaire de réservation
   ========================================================== */

/* ---------- 1. Menu hamburger ---------- */
const boutonBurger = document.getElementById("btn-burger");
const menu = document.getElementById("menu");

// Ouvre ou ferme le menu en ajoutant / retirant la classe "menu--ouvert"
function basculerMenu() {
  const estOuvert = menu.classList.toggle("menu--ouvert");
  // aria-expanded informe les lecteurs d'écran de l'état du menu
  boutonBurger.setAttribute("aria-expanded", estOuvert);
}

function fermerMenu() {
  menu.classList.remove("menu--ouvert");
  boutonBurger.setAttribute("aria-expanded", "false");
}

boutonBurger.addEventListener("click", basculerMenu);

// Quand on clique sur un lien du menu, on referme le menu
menu.querySelectorAll("a").forEach(function (lien) {
  lien.addEventListener("click", fermerMenu);
});

// La touche Échap ferme aussi le menu
document.addEventListener("keydown", function (evenement) {
  if (evenement.key === "Escape") {
    fermerMenu();
  }
});

/* ---------- 2. Formulaire de réservation ---------- */
const formulaire = document.getElementById("form-reservation");
const champNom = document.getElementById("nom");
const champDate = document.getElementById("date");
const champPersonnes = document.getElementById("personnes");
const elConfirmation = document.getElementById("confirmation");

const PERSONNES_MAX = 20;
const JOUR_FERME = 1; // 0 = dimanche, 1 = lundi, ...

// Renvoie la date d'aujourd'hui au format AAAA-MM-JJ (celui du champ date)
function dateAujourdhui() {
  const maintenant = new Date();
  const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
  const jour = String(maintenant.getDate()).padStart(2, "0");
  return maintenant.getFullYear() + "-" + mois + "-" + jour;
}

// On ne peut pas choisir une date passée dans le sélecteur
champDate.min = dateAujourdhui();

// Affiche (ou efface, si texte vide) le message d'erreur d'un champ
function definirErreur(champ, texte) {
  const elErreur = document.getElementById("erreur-" + champ.id);
  elErreur.textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
  champ.setAttribute("aria-invalid", texte !== "");
}

function validerNom() {
  if (champNom.value.trim().length < 2) {
    definirErreur(champNom, "Entrez votre nom (2 caractères minimum).");
    return false;
  }
  definirErreur(champNom, "");
  return true;
}

function validerDate() {
  const valeur = champDate.value;

  if (valeur === "") {
    definirErreur(champDate, "Choisissez une date.");
    return false;
  }
  if (valeur < dateAujourdhui()) {
    definirErreur(champDate, "La date ne peut pas être dans le passé.");
    return false;
  }
  // "T00:00:00" évite les décalages de fuseau horaire
  const jourSemaine = new Date(valeur + "T00:00:00").getDay();
  if (jourSemaine === JOUR_FERME) {
    definirErreur(champDate, "Le restaurant est fermé le lundi. Choisissez un autre jour.");
    return false;
  }
  definirErreur(champDate, "");
  return true;
}

function validerPersonnes() {
  const nombre = Number(champPersonnes.value);

  if (champPersonnes.value === "" || !Number.isInteger(nombre)) {
    definirErreur(champPersonnes, "Entrez un nombre entier de personnes.");
    return false;
  }
  if (nombre < 1 || nombre > PERSONNES_MAX) {
    definirErreur(champPersonnes, "Le nombre de personnes doit être entre 1 et " + PERSONNES_MAX + ".");
    return false;
  }
  definirErreur(champPersonnes, "");
  return true;
}

// Met la date au format français (ex : 25/12/2026)
function formaterDate(valeur) {
  const morceaux = valeur.split("-");
  return morceaux[2] + "/" + morceaux[1] + "/" + morceaux[0];
}

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  elConfirmation.textContent = "";

  // On évalue les trois champs (sans s'arrêter au premier) pour afficher toutes les erreurs
  const nomValide = validerNom();
  const dateValide = validerDate();
  const personnesValide = validerPersonnes();

  if (nomValide && dateValide && personnesValide) {
    elConfirmation.textContent =
      "Merci " + champNom.value.trim() + " ! Table pour " + champPersonnes.value +
      " personne(s) le " + formaterDate(champDate.value) + " enregistrée.";
    formulaire.reset();
  }
});

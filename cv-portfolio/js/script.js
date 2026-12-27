"use strict";

/* ==========================================================
   CV / Portfolio : interactivité
   1. Mode sombre / clair
   2. Bouton "retour en haut"
   3. Barres de compétences animées
   4. Validation du formulaire de contact
   ========================================================== */

/* ---------- 1. Mode sombre / clair ---------- */
const racine = document.documentElement;
const boutonTheme = document.getElementById("btn-theme");
const CLE_THEME = "cv-theme";

// Applique le thème "dark" ou "light" et met à jour le bouton
function appliquerTheme(theme) {
  if (theme === "dark") {
    racine.setAttribute("data-theme", "dark");
  } else {
    racine.removeAttribute("data-theme");
  }
  boutonTheme.setAttribute("aria-pressed", theme === "dark");
  boutonTheme.textContent = theme === "dark" ? "Mode clair" : "Mode sombre";
}

// Lit le thème sauvegardé (try/catch : localStorage peut être bloqué)
function lireThemeSauvegarde() {
  try {
    return localStorage.getItem(CLE_THEME);
  } catch (erreur) {
    return null;
  }
}

function sauvegarderTheme(theme) {
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch (erreur) {
    // On ignore : le thème marche quand même, il ne sera juste pas mémorisé
  }
}

// Thème de départ : celui sauvegardé, sinon celui de l'appareil
const themeSauvegarde = lireThemeSauvegarde();
const prefereSombre = window.matchMedia("(prefers-color-scheme: dark)").matches;
appliquerTheme(themeSauvegarde || (prefereSombre ? "dark" : "light"));

boutonTheme.addEventListener("click", function () {
  const nouveauTheme = racine.getAttribute("data-theme") === "dark" ? "light" : "dark";
  appliquerTheme(nouveauTheme);
  sauvegarderTheme(nouveauTheme);
});

/* ---------- 2. Bouton "retour en haut" ---------- */
const boutonHaut = document.getElementById("retour-haut");

// Le bouton apparaît quand on a descendu la page de plus de 300 pixels
window.addEventListener("scroll", function () {
  boutonHaut.hidden = window.scrollY < 300;
});

boutonHaut.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- 3. Barres de compétences animées ---------- */
const barres = document.querySelectorAll(".barre__niveau");

// Remplit une barre selon son attribut data-niveau (ex : 80 devient 80 %)
function remplirBarre(barre) {
  barre.style.width = barre.dataset.niveau + "%";
}

if ("IntersectionObserver" in window) {
  // L'observateur prévient quand une barre devient visible à l'écran
  const observateur = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (entree) {
      if (entree.isIntersecting) {
        remplirBarre(entree.target);
        observateur.unobserve(entree.target);
      }
    });
  });
  barres.forEach(function (barre) {
    observateur.observe(barre);
  });
} else {
  // Vieux navigateurs : on remplit directement
  barres.forEach(remplirBarre);
}

/* ---------- 4. Validation du formulaire de contact ---------- */
const formulaire = document.getElementById("form-contact");
const champNom = document.getElementById("nom");
const champEmail = document.getElementById("email");
const champMessage = document.getElementById("message");
const elConfirmation = document.getElementById("confirmation");

// Forme simple d'une adresse e-mail : texte@texte.texte
const MODELE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Affiche (ou efface, si texte vide) le message d'erreur d'un champ
function definirErreur(champ, texte) {
  const elErreur = document.getElementById("erreur-" + champ.id);
  elErreur.textContent = texte;
  champ.classList.toggle("invalide", texte !== "");
  champ.setAttribute("aria-invalid", texte !== "");
}

// Vérifie chaque champ ; renvoie true si tout est correct
function validerFormulaire() {
  let valide = true;

  if (champNom.value.trim().length < 2) {
    definirErreur(champNom, "Entrez votre nom (2 caractères minimum).");
    valide = false;
  } else {
    definirErreur(champNom, "");
  }

  if (!MODELE_EMAIL.test(champEmail.value.trim())) {
    definirErreur(champEmail, "Entrez une adresse e-mail valide, par exemple nom@exemple.com.");
    valide = false;
  } else {
    definirErreur(champEmail, "");
  }

  if (champMessage.value.trim().length < 10) {
    definirErreur(champMessage, "Écrivez un message d'au moins 10 caractères.");
    valide = false;
  } else {
    definirErreur(champMessage, "");
  }

  return valide;
}

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault(); // empêche le rechargement de la page
  elConfirmation.textContent = "";

  if (validerFormulaire()) {
    // Pas de serveur ici : on confirme seulement que le formulaire est valide
    elConfirmation.textContent = "Merci " + champNom.value.trim() + ", votre message est prêt à être envoyé.";
    formulaire.reset();
  }
});

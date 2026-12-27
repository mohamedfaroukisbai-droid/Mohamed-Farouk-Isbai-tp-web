"use strict";

/* ==========================================================
   Convertisseur d'unités et de devises
   ========================================================== */

/* ---------- Données de conversion ---------- */

// Pour longueur, masse et devises : "facteur" = valeur de l'unité exprimée dans l'unité de base
//   longueur : base = mètre   (1 km = 1000 m)
//   masse    : base = kilogramme (1 g = 0,001 kg)
//   devises  : base = dinar tunisien (1 EUR = 3,40 TND)
// Les taux de devises sont fixes et indicatifs : on peut les modifier ici.
const CATEGORIES = {
  longueur: {
    nom: "Longueur",
    unites: {
      m:  { nom: "Mètre",     symbole: "m",  facteur: 1 },
      km: { nom: "Kilomètre", symbole: "km", facteur: 1000 },
      cm: { nom: "Centimètre", symbole: "cm", facteur: 0.01 },
      mm: { nom: "Millimètre", symbole: "mm", facteur: 0.001 },
      mi: { nom: "Mile",      symbole: "mi", facteur: 1609.344 },
      ft: { nom: "Pied",      symbole: "ft", facteur: 0.3048 },
      in: { nom: "Pouce",     symbole: "in", facteur: 0.0254 }
    }
  },
  masse: {
    nom: "Masse",
    unites: {
      kg: { nom: "Kilogramme", symbole: "kg", facteur: 1 },
      g:  { nom: "Gramme",     symbole: "g",  facteur: 0.001 },
      t:  { nom: "Tonne",      symbole: "t",  facteur: 1000 },
      lb: { nom: "Livre",      symbole: "lb", facteur: 0.45359237 },
      oz: { nom: "Once",       symbole: "oz", facteur: 0.028349523125 }
    }
  },
  temperature: {
    nom: "Température",
    unites: {
      c: { nom: "Degré Celsius",    symbole: "°C" },
      f: { nom: "Degré Fahrenheit", symbole: "°F" },
      k: { nom: "Kelvin",           symbole: "K" }
    }
  },
  devises: {
    nom: "Devises",
    unites: {
      TND: { nom: "Dinar tunisien", symbole: "TND", facteur: 1 },
      EUR: { nom: "Euro",           symbole: "EUR", facteur: 3.4 },
      USD: { nom: "Dollar américain", symbole: "USD", facteur: 2.95 }
    }
  }
};

// Température : on passe toujours par le degré Celsius
const VERS_CELSIUS = {
  c: function (v) { return v; },
  f: function (v) { return (v - 32) * 5 / 9; },
  k: function (v) { return v - 273.15; }
};

const DEPUIS_CELSIUS = {
  c: function (v) { return v; },
  f: function (v) { return v * 9 / 5 + 32; },
  k: function (v) { return v + 273.15; }
};

const ZERO_ABSOLU = -273.15; // en °C

/* ---------- Éléments de la page ---------- */
const formulaire = document.getElementById("form-convertisseur");
const selCategorie = document.getElementById("categorie");
const champValeur = document.getElementById("valeur");
const selDepart = document.getElementById("unite-depart");
const selArrivee = document.getElementById("unite-arrivee");
const boutonInverser = document.getElementById("btn-inverser");
const elErreur = document.getElementById("erreur-valeur");
const elResultat = document.getElementById("resultat");
const elNote = document.getElementById("note");

// Devient vrai dès que l'utilisateur a tapé dans le champ (pour ne pas afficher d'erreur au départ)
let valeurTouchee = false;

/* ---------- Remplissage des listes ---------- */

// Remplit la liste des catégories (une seule fois)
function remplirCategories() {
  Object.keys(CATEGORIES).forEach(function (cle) {
    const option = document.createElement("option");
    option.value = cle;
    option.textContent = CATEGORIES[cle].nom;
    selCategorie.appendChild(option);
  });
}

// Remplit une liste d'unités avec celles de la catégorie choisie
function remplirUnites(select, categorie) {
  select.innerHTML = "";
  const unites = CATEGORIES[categorie].unites;
  Object.keys(unites).forEach(function (cle) {
    const option = document.createElement("option");
    option.value = cle;
    option.textContent = unites[cle].nom + " (" + unites[cle].symbole + ")";
    select.appendChild(option);
  });
}

// Quand on change de catégorie : nouvelles unités, départ = 1re, arrivée = 2e
function changerCategorie() {
  const categorie = selCategorie.value;
  remplirUnites(selDepart, categorie);
  remplirUnites(selArrivee, categorie);
  selArrivee.selectedIndex = 1;
  calculer();
}

/* ---------- Lecture et conversion ---------- */

// Transforme le texte tapé en nombre. Renvoie NaN si ce n'est pas un nombre valide.
// La virgule est acceptée comme séparateur décimal (12,5 = 12.5).
function lireNombre(texte) {
  const propre = texte.trim().replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(propre)) {
    return NaN;
  }
  return Number(propre);
}

// Convertit une valeur ; renvoie le résultat, ou null si la température est impossible
function convertir(valeur, categorie, depart, arrivee) {
  if (categorie === "temperature") {
    const celsius = VERS_CELSIUS[depart](valeur);
    if (celsius < ZERO_ABSOLU - 1e-9) {
      return null;
    }
    return DEPUIS_CELSIUS[arrivee](celsius);
  }
  const unites = CATEGORIES[categorie].unites;
  return valeur * unites[depart].facteur / unites[arrivee].facteur;
}

// Arrondit et met en forme un nombre à la française (ex : 12 345,68)
function formater(nombre) {
  if (Math.abs(nombre) < 1e-12) {
    nombre = 0; // évite d'afficher "-0"
  }
  const options =
    nombre !== 0 && Math.abs(nombre) < 0.01
      ? { maximumSignificantDigits: 4 }  // très petit nombre : 4 chiffres significatifs
      : { maximumFractionDigits: 4 };    // sinon : 4 décimales au maximum
  return new Intl.NumberFormat("fr-FR", options).format(nombre);
}

/* ---------- Affichage ---------- */

function afficherErreur(texte) {
  elErreur.textContent = texte;
  champValeur.classList.toggle("invalide", texte !== "");
  champValeur.setAttribute("aria-invalid", texte !== "");
}

function afficherResultat(texte, estErreur) {
  elResultat.textContent = texte;
  elResultat.classList.toggle("erreur-texte", estErreur);
}

// Note sous le résultat : rappel des taux pour les devises
function afficherNote(categorie) {
  if (categorie === "devises") {
    const u = CATEGORIES.devises.unites;
    elNote.textContent =
      "Taux fixes indicatifs : 1 EUR = " + formater(u.EUR.facteur) +
      " TND, 1 USD = " + formater(u.USD.facteur) + " TND.";
  } else {
    elNote.textContent = "";
  }
}

// Fonction principale : lit les champs, convertit, affiche
function calculer() {
  const categorie = selCategorie.value;
  const depart = selDepart.value;
  const arrivee = selArrivee.value;
  const texte = champValeur.value;

  afficherNote(categorie);

  // Cas 1 : champ vide
  if (texte.trim() === "") {
    afficherErreur(valeurTouchee ? "Entrez une valeur à convertir." : "");
    afficherResultat("Entrez une valeur pour convertir.", false);
    return;
  }

  // Cas 2 : texte qui n'est pas un nombre
  const valeur = lireNombre(texte);
  if (Number.isNaN(valeur)) {
    afficherErreur("La valeur doit être un nombre, par exemple 12 ou 3,5.");
    afficherResultat("Valeur invalide.", true);
    return;
  }

  // Cas 3 : conversion possible ou non (zéro absolu)
  const resultat = convertir(valeur, categorie, depart, arrivee);
  if (resultat === null) {
    afficherErreur("Cette température est inférieure au zéro absolu (−273,15 °C).");
    afficherResultat("Température impossible.", true);
    return;
  }

  const unites = CATEGORIES[categorie].unites;
  afficherErreur("");
  afficherResultat(
    formater(valeur) + " " + unites[depart].symbole + " = " +
      formater(resultat) + " " + unites[arrivee].symbole,
    false
  );
}

// Échange l'unité de départ et l'unité d'arrivée
function inverserUnites() {
  const ancienDepart = selDepart.value;
  selDepart.value = selArrivee.value;
  selArrivee.value = ancienDepart;
  calculer();
}

/* ---------- Événements ---------- */
selCategorie.addEventListener("change", changerCategorie);
selDepart.addEventListener("change", calculer);
selArrivee.addEventListener("change", calculer);
boutonInverser.addEventListener("click", inverserUnites);

// Le résultat se met à jour à chaque caractère tapé
champValeur.addEventListener("input", function () {
  valeurTouchee = true;
  calculer();
});

// La touche Entrée ne doit pas recharger la page
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  valeurTouchee = true;
  calculer();
});

/* ---------- Démarrage ---------- */
remplirCategories();
changerCategorie();

"use strict";

/* ==========================================================
   To-Do List
   Fonctions : ajouter, terminer, supprimer, modifier, filtrer,
   compter les tâches restantes, sauvegarder dans localStorage.
   ========================================================== */

/* ---------- Données ---------- */
const CLE_STOCKAGE = "tp-todo-taches";

// Chaque tâche est un objet : { id, texte, terminee }
let taches = chargerTaches();
let filtreCourant = "toutes"; // "toutes", "actives" ou "terminees"
let idEnEdition = null;       // id de la tâche en cours de modification (ou null)

/* ---------- Éléments de la page ---------- */
const formulaire = document.getElementById("form-ajout");
const champTache = document.getElementById("champ-tache");
const elErreur = document.getElementById("erreur-tache");
const elListe = document.getElementById("liste");
const elVide = document.getElementById("vide");
const elCompteur = document.getElementById("compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");
const boutonNettoyer = document.getElementById("btn-nettoyer");

/* ---------- Sauvegarde et chargement (localStorage) ---------- */

// Lit les tâches sauvegardées ; renvoie une liste vide s'il n'y en a pas ou si les données sont abîmées
function chargerTaches() {
  try {
    const texte = localStorage.getItem(CLE_STOCKAGE);
    const donnees = texte ? JSON.parse(texte) : [];
    return Array.isArray(donnees) ? donnees : [];
  } catch (erreur) {
    return [];
  }
}

// localStorage ne garde que du texte : on transforme la liste en JSON
function sauvegarderTaches() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
  } catch (erreur) {
    // Stockage indisponible : l'application marche, mais sans mémoire
  }
}

/* ---------- Actions sur les tâches ---------- */

function ajouterTache(texte) {
  taches.push({
    id: Date.now() + Math.random(), // identifiant unique
    texte: texte,
    terminee: false
  });
  mettreAJour();
}

function basculerTerminee(id) {
  const tache = taches.find(function (t) {
    return t.id === id;
  });
  tache.terminee = !tache.terminee;
  mettreAJour();
}

function supprimerTache(id) {
  taches = taches.filter(function (t) {
    return t.id !== id;
  });
  mettreAJour();
}

function supprimerTerminees() {
  taches = taches.filter(function (t) {
    return !t.terminee;
  });
  mettreAJour();
}

function enregistrerModification(id, nouveauTexte) {
  const texte = nouveauTexte.trim();
  // Un texte vide annule la modification : on garde l'ancien
  if (texte !== "") {
    const tache = taches.find(function (t) {
      return t.id === id;
    });
    tache.texte = texte;
  }
  idEnEdition = null;
  mettreAJour();
}

/* ---------- Affichage ---------- */

// Renvoie les tâches à montrer selon le filtre choisi
function tachesFiltrees() {
  if (filtreCourant === "actives") {
    return taches.filter(function (t) {
      return !t.terminee;
    });
  }
  if (filtreCourant === "terminees") {
    return taches.filter(function (t) {
      return t.terminee;
    });
  }
  return taches;
}

// Petite fonction pour créer un bouton de tâche
function creerBouton(texte, classeSupplementaire, action, nomAccessible) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "tache__bouton " + classeSupplementaire;
  bouton.textContent = texte;
  bouton.setAttribute("aria-label", nomAccessible);
  bouton.addEventListener("click", action);
  return bouton;
}

// Construit la ligne <li> d'une tâche (textContent : jamais de HTML injecté, donc sûr)
function creerLigne(tache) {
  const ligne = document.createElement("li");
  ligne.className = "tache" + (tache.terminee ? " tache--terminee" : "");

  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.className = "tache__case";
  caseACocher.checked = tache.terminee;
  caseACocher.setAttribute("aria-label", "Terminée : " + tache.texte);
  caseACocher.addEventListener("change", function () {
    basculerTerminee(tache.id);
  });
  ligne.appendChild(caseACocher);

  if (tache.id === idEnEdition) {
    // Mode modification : un champ texte à la place du texte
    const champ = document.createElement("input");
    champ.type = "text";
    champ.className = "tache__champ";
    champ.value = tache.texte;
    champ.setAttribute("aria-label", "Modifier la tâche");
    champ.addEventListener("keydown", function (evenement) {
      if (evenement.key === "Enter") {
        enregistrerModification(tache.id, champ.value);
      } else if (evenement.key === "Escape") {
        idEnEdition = null;
        mettreAJour();
      }
    });
    ligne.appendChild(champ);

    ligne.appendChild(creerBouton("Enregistrer", "", function () {
      enregistrerModification(tache.id, champ.value);
    }, "Enregistrer la modification"));
  } else {
    const texte = document.createElement("span");
    texte.className = "tache__texte";
    texte.textContent = tache.texte;
    ligne.appendChild(texte);

    ligne.appendChild(creerBouton("Modifier", "", function () {
      idEnEdition = tache.id;
      mettreAJour();
    }, "Modifier : " + tache.texte));

    ligne.appendChild(creerBouton("Supprimer", "tache__bouton--supprimer", function () {
      supprimerTache(tache.id);
    }, "Supprimer : " + tache.texte));
  }

  return ligne;
}

// Redessine toute la liste, le compteur et les boutons
function afficher() {
  const aMontrer = tachesFiltrees();

  elListe.innerHTML = "";
  aMontrer.forEach(function (tache) {
    elListe.appendChild(creerLigne(tache));
  });

  elVide.hidden = aMontrer.length > 0;

  // Compteur des tâches restantes (non terminées)
  const restantes = taches.filter(function (t) {
    return !t.terminee;
  }).length;
  elCompteur.textContent = restantes + (restantes > 1 ? " tâches restantes" : " tâche restante");

  // Le bouton de nettoyage n'a de sens que s'il y a des tâches terminées
  boutonNettoyer.disabled = restantes === taches.length;

  // En mode modification, on place le curseur dans le champ
  const champEdition = elListe.querySelector(".tache__champ");
  if (champEdition) {
    champEdition.focus();
  }
}

// Sauvegarde puis réaffiche : appelée après chaque changement
function mettreAJour() {
  sauvegarderTaches();
  afficher();
}

/* ---------- Événements ---------- */

// Ajout d'une tâche (bouton ou touche Entrée : les deux envoient le formulaire)
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  const texte = champTache.value.trim();

  if (texte === "") {
    elErreur.textContent = "Écrivez une tâche avant de l'ajouter.";
    champTache.classList.add("invalide");
    champTache.focus();
    return;
  }

  elErreur.textContent = "";
  champTache.classList.remove("invalide");
  ajouterTache(texte);
  champTache.value = "";
  champTache.focus();
});

// Dès que l'utilisateur retape, on enlève l'erreur
champTache.addEventListener("input", function () {
  elErreur.textContent = "";
  champTache.classList.remove("invalide");
});

// Filtres : toutes / actives / terminées
boutonsFiltre.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    filtreCourant = bouton.dataset.filtre;
    boutonsFiltre.forEach(function (b) {
      const actif = b === bouton;
      b.classList.toggle("filtre--actif", actif);
      b.setAttribute("aria-pressed", actif);
    });
    afficher();
  });
});

boutonNettoyer.addEventListener("click", supprimerTerminees);

/* ---------- Démarrage ---------- */
afficher();

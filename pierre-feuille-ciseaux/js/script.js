"use strict";

/* ==========================================================
   Pierre – Feuille – Ciseaux
   ========================================================== */

/* ---------- Données du jeu ---------- */

// Les trois choix possibles
const CHOIX = ["pierre", "feuille", "ciseaux"];

// Le symbole affiché pour chaque choix
const SYMBOLES = {
  pierre: "✊",
  feuille: "✋",
  ciseaux: "✌️"
};

// Ce que chaque choix bat : la pierre bat les ciseaux, etc.
const BAT = {
  pierre: "ciseaux",
  feuille: "pierre",
  ciseaux: "feuille"
};

// Nombre de points pour gagner la partie
const SCORE_POUR_GAGNER = 5;

/* ---------- État de la partie (change pendant le jeu) ---------- */
let scoreJoueur = 0;
let scoreOrdi = 0;
let numeroManche = 0;
let partieTerminee = false;

/* ---------- Éléments de la page (récupérés une seule fois) ---------- */
const elScoreJoueur = document.getElementById("score-joueur");
const elScoreOrdi = document.getElementById("score-ordi");
const elMainJoueur = document.getElementById("main-joueur");
const elMainOrdi = document.getElementById("main-ordi");
const elMessage = document.getElementById("message");
const elHistorique = document.getElementById("historique");
const elHistoriqueVide = document.getElementById("historique-vide");
const elBtnRejouer = document.getElementById("btn-rejouer");
const boutonsChoix = document.querySelectorAll(".btn-choix");

/* ---------- Fonctions ---------- */

// L'ordinateur choisit au hasard : un indice entre 0 et 2
function choisirOrdinateur() {
  const indice = Math.floor(Math.random() * CHOIX.length);
  return CHOIX[indice];
}

// Compare les deux choix et renvoie "egalite", "gagne" ou "perdu" (du point de vue du joueur)
function determinerResultat(choixJoueur, choixOrdi) {
  if (choixJoueur === choixOrdi) {
    return "egalite";
  }
  if (BAT[choixJoueur] === choixOrdi) {
    return "gagne";
  }
  return "perdu";
}

// Relance l'animation CSS "pop" sur un élément
function animer(element) {
  element.classList.remove("pop");
  // Lire offsetWidth force le navigateur à recalculer : sans cela, l'animation ne se relance pas
  void element.offsetWidth;
  element.classList.add("pop");
}

// Affiche le message de la manche avec la bonne couleur
function afficherMessage(texte, resultat) {
  elMessage.textContent = texte;
  elMessage.className = "message message--" + resultat;
}

// Met à jour les scores à l'écran
function afficherScores() {
  elScoreJoueur.textContent = scoreJoueur;
  elScoreOrdi.textContent = scoreOrdi;
}

// Ajoute une ligne en haut de l'historique
function ajouterHistorique(choixJoueur, choixOrdi, resultat) {
  const libelles = {
    gagne: "gagnée",
    perdu: "perdue",
    egalite: "égalité"
  };

  const ligne = document.createElement("li");
  ligne.classList.add("historique__" + resultat);
  ligne.textContent =
    "Manche " + numeroManche + " : " +
    SYMBOLES[choixJoueur] + " contre " + SYMBOLES[choixOrdi] +
    " – " + libelles[resultat];

  elHistorique.prepend(ligne);
  elHistoriqueVide.hidden = true;
}

// Active ou désactive les trois boutons de choix
function activerBoutons(actif) {
  boutonsChoix.forEach(function (bouton) {
    bouton.disabled = !actif;
  });
}

// Vérifie si quelqu'un a atteint le score pour gagner
function verifierFinDePartie() {
  if (scoreJoueur === SCORE_POUR_GAGNER) {
    partieTerminee = true;
    afficherMessage("Bravo, vous avez gagné la partie ! Cliquez sur Rejouer.", "gagne");
  } else if (scoreOrdi === SCORE_POUR_GAGNER) {
    partieTerminee = true;
    afficherMessage("L'ordinateur gagne la partie. Cliquez sur Rejouer.", "perdu");
  }

  if (partieTerminee) {
    activerBoutons(false);
  }
}

// Joue une manche complète quand le joueur clique sur un choix
function jouerManche(choixJoueur) {
  if (partieTerminee) {
    return;
  }

  const choixOrdi = choisirOrdinateur();
  const resultat = determinerResultat(choixJoueur, choixOrdi);
  numeroManche++;

  // Mise à jour des scores
  if (resultat === "gagne") {
    scoreJoueur++;
  } else if (resultat === "perdu") {
    scoreOrdi++;
  }

  // Affichage des mains
  elMainJoueur.textContent = SYMBOLES[choixJoueur];
  elMainOrdi.textContent = SYMBOLES[choixOrdi];
  animer(elMainJoueur);
  animer(elMainOrdi);

  // Affichage du message
  if (resultat === "gagne") {
    afficherMessage("Gagné ! " + choixJoueur + " bat " + choixOrdi + ".", resultat);
  } else if (resultat === "perdu") {
    afficherMessage("Perdu ! " + choixOrdi + " bat " + choixJoueur + ".", resultat);
  } else {
    afficherMessage("Égalité : vous avez tous les deux choisi " + choixJoueur + ".", resultat);
  }

  afficherScores();
  ajouterHistorique(choixJoueur, choixOrdi, resultat);
  verifierFinDePartie();
}

// Remet tout à zéro
function reinitialiser() {
  scoreJoueur = 0;
  scoreOrdi = 0;
  numeroManche = 0;
  partieTerminee = false;

  afficherScores();
  elMainJoueur.textContent = "?";
  elMainOrdi.textContent = "?";
  elMessage.textContent = "Choisissez pierre, feuille ou ciseaux.";
  elMessage.className = "message";
  elHistorique.innerHTML = "";
  elHistoriqueVide.hidden = false;
  activerBoutons(true);
}

/* ---------- Événements ---------- */

// Un clic sur chaque bouton de choix lance une manche
// (data-choix dans le HTML se lit avec bouton.dataset.choix)
boutonsChoix.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    jouerManche(bouton.dataset.choix);
  });
});

// Un clic sur "Rejouer" réinitialise la partie
elBtnRejouer.addEventListener("click", reinitialiser);

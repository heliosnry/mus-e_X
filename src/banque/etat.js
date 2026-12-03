/**
 * Banque d'Éclats de Mémoire — logique pure (aucun React ici).
 * L'état est sauvegardé dans le localStorage du navigateur : il survit au rechargement de la page.
 */
import { MUSEE } from '../data/index.js'

export const CLE_STOCKAGE = 'salon-serendipite:banque:v1'
const TAILLE_JOURNAL = 30

export const ETAT_INITIAL = {
  version: 1,
  solde: 0,
  oeuvresLues: [], // ids des fiches lues (+20 une seule fois chacune)
  quizReussis: [], // ids des salles dont le quiz est réussi (+100 une seule fois)
  journal: [],     // dernières opérations : { date, montant, motif }
}

/** Ajoute une ligne au journal et met à jour le solde. */
function mouvement(etat, montant, motif) {
  const ligne = { date: new Date().toISOString(), montant, motif }
  return {
    ...etat,
    solde: etat.solde + montant,
    journal: [ligne, ...etat.journal].slice(0, TAILLE_JOURNAL),
  }
}

export function reducteur(etat, action) {
  switch (action.type) {
    case 'lire': {
      if (etat.oeuvresLues.includes(action.id)) return etat
      const suivant = mouvement(etat, MUSEE.recompenses.lecture_oeuvre, `Lecture : ${action.titre}`)
      return { ...suivant, oeuvresLues: [...etat.oeuvresLues, action.id] }
    }
    case 'quiz': {
      if (etat.quizReussis.includes(action.salleId)) return etat
      const suivant = mouvement(etat, MUSEE.recompenses.quiz_salle, `Quiz réussi : ${action.nom}`)
      return { ...suivant, quizReussis: [...etat.quizReussis, action.salleId] }
    }
    case 'crediter':
      return action.montant > 0 ? mouvement(etat, action.montant, action.motif) : etat
    case 'debiter':
      // Jamais de solde négatif : l'opération est refusée.
      if (action.montant <= 0 || action.montant > etat.solde) return etat
      return mouvement(etat, -action.montant, action.motif)
    case 'remplacer': // synchronisation avec un autre onglet
      return action.etat
    case 'reinitialiser':
      return ETAT_INITIAL
    default:
      return etat
  }
}

/** Vérifie qu'un objet lu dans le stockage a bien la forme attendue. */
function estValide(e) {
  return (
    e && e.version === 1 &&
    Number.isFinite(e.solde) && e.solde >= 0 &&
    Array.isArray(e.oeuvresLues) && Array.isArray(e.quizReussis) && Array.isArray(e.journal)
  )
}

/** Lit la banque sauvegardée ; repart de zéro si elle est absente, corrompue ou inaccessible. */
export function charger(texte) {
  try {
    const brut = texte !== undefined ? texte : localStorage.getItem(CLE_STOCKAGE)
    const etat = brut ? JSON.parse(brut) : null
    return estValide(etat) ? etat : ETAT_INITIAL
  } catch {
    return ETAT_INITIAL // navigation privée, stockage bloqué, JSON invalide…
  }
}

export function sauvegarder(etat) {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat))
  } catch {
    // Stockage indisponible : le jeu continue, sans sauvegarde.
  }
}

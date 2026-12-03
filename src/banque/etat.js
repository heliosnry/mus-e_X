/**
 * Banque d'Éclats de Mémoire — logique pure (aucun React ici).
 * L'état est sauvegardé dans le localStorage du navigateur : il survit au rechargement de la page.
 */
import { BANQUE } from '../config/casino.js'
import { BONUS_COLLECTION, JURY, RECOMPENSE_MISSION } from '../config/progression.js'

export const CLE_STOCKAGE = 'salon-serendipite:banque:v2'
const TAILLE_JOURNAL = 30

export const ETAT_INITIAL = {
  version: 2,
  solde: BANQUE.depart,
  collection: {},              // id de carte → nombre d'exemplaires
  capsules: { serendipite: 0 }, // capsules gagnées au casino, pas encore ouvertes
  dernierBonus: null,          // 'AAAA-MM-JJ' du dernier bonus quotidien
  coffreOuvert: false,         // Coffre Lépine déjà pillé ?
  journal: [{ date: null, montant: BANQUE.depart, motif: 'Éclats de bienvenue' }],
  // Progression (ajoutée après coup : complétée au chargement des anciennes sauvegardes)
  compteurs: {},               // événement → nombre (parties, victoires, jackpots…)
  plusGrosGain: 0,
  avatar: 'visiteur',
  missions: { jour: null, depart: {}, reclamees: [] }, // depart = compteurs au début du jour
  bonusCollection: [],         // ids des collections déjà récompensées
  jury: { actif: false, forcerSecret: false },
}

/** Ajoute une ligne au journal et met à jour le solde. */
function mouvement(etat, montant, motif) {
  if (!montant) return etat
  const ligne = { date: new Date().toISOString(), montant, motif }
  return { ...etat, solde: etat.solde + montant, journal: [ligne, ...etat.journal].slice(0, TAILLE_JOURNAL) }
}

function ajouterCarte(etat, id) {
  return { ...etat, collection: { ...etat.collection, [id]: (etat.collection[id] ?? 0) + 1 } }
}

export function reducteur(etat, action) {
  switch (action.type) {
    case 'crediter': {
      if (action.montant <= 0) return etat
      const suivant = mouvement(etat, action.montant, action.motif)
      return action.jeu ? { ...suivant, plusGrosGain: Math.max(etat.plusGrosGain ?? 0, action.montant) } : suivant
    }

    case 'noter': {
      // Événements de jeu : alimentent statistiques, missions et succès.
      const compteurs = { ...etat.compteurs }
      for (const e of action.evenements) compteurs[e] = (compteurs[e] ?? 0) + 1
      return { ...etat, compteurs }
    }

    case 'nouveauJour':
      if (etat.missions?.jour === action.jour) return etat
      return { ...etat, missions: { jour: action.jour, depart: { ...etat.compteurs }, reclamees: [] } }

    case 'reclamerMission': {
      if (etat.missions.reclamees.includes(action.id)) return etat
      const reclamees = [...etat.missions.reclamees, action.id]
      let suivant = mouvement(etat, RECOMPENSE_MISSION, `Mission : ${action.texte}`)
      suivant = { ...suivant, missions: { ...etat.missions, reclamees }, compteurs: { ...suivant.compteurs, mission: (suivant.compteurs.mission ?? 0) + 1 } }
      // Les 3 missions du jour accomplies : une Capsule Sérendipité en prime.
      if (reclamees.length === 3) suivant = { ...suivant, capsules: { ...suivant.capsules, serendipite: (suivant.capsules.serendipite ?? 0) + 1 } }
      return suivant
    }

    case 'reclamerCollection': {
      if (etat.bonusCollection.includes(action.id)) return etat
      const suivant = mouvement(etat, BONUS_COLLECTION.eclats, `Collection complète : ${action.nom}`)
      return {
        ...suivant,
        bonusCollection: [...etat.bonusCollection, action.id],
        capsules: { ...suivant.capsules, serendipite: (suivant.capsules.serendipite ?? 0) + (BONUS_COLLECTION.capsule ? 1 : 0) },
      }
    }

    case 'choisirAvatar':
      return { ...etat, avatar: action.id }

    case 'fusionner': {
      // Retire un exemplaire de chaque doublon consommé (il en reste toujours au moins un), ajoute la nouvelle carte.
      const collection = { ...etat.collection }
      for (const id of action.retraits) {
        if ((collection[id] ?? 0) < 2) return etat
        collection[id] -= 1
      }
      const avecCarte = ajouterCarte({ ...etat, collection }, action.carteId)
      return { ...avecCarte, compteurs: { ...etat.compteurs, fusion: (etat.compteurs.fusion ?? 0) + 1 } }
    }

    case 'activerJury':
      if (etat.jury.actif) return etat
      return { ...mouvement(etat, JURY.credit, 'Mode Inspecteur (jury)'), jury: { ...etat.jury, actif: true } }

    case 'jurySecret':
      return { ...etat, jury: { ...etat.jury, forcerSecret: action.valeur } }

    case 'remplirCollection': { // mode jury : ajoute les cartes manquantes
      const collection = { ...etat.collection }
      for (const id of action.ids) if (!collection[id]) collection[id] = 1
      return { ...etat, collection }
    }

    case 'debiter':
      // Jamais de solde négatif : l'opération est refusée.
      if (action.montant <= 0 || action.montant > etat.solde) return etat
      return mouvement(etat, -action.montant, action.motif)

    case 'bonus':
      if (etat.dernierBonus === action.jour) return etat
      return { ...mouvement(etat, BANQUE.bonusQuotidien, 'Bonus quotidien'), dernierBonus: action.jour }

    case 'acheterCapsule': {
      // Paiement et carte ajoutée en une seule opération : impossible de payer sans recevoir la carte.
      if (action.prix > etat.solde) return etat
      return ajouterCarte(mouvement(etat, -action.prix, `Achat : ${action.nom}`), action.carteId)
    }

    case 'gagnerCapsule':
      return { ...etat, capsules: { ...etat.capsules, [action.capsule]: (etat.capsules[action.capsule] ?? 0) + 1 } }

    case 'ouvrirCapsuleGagnee': {
      const stock = etat.capsules[action.capsule] ?? 0
      if (stock < 1) return etat
      return ajouterCarte({ ...etat, capsules: { ...etat.capsules, [action.capsule]: stock - 1 } }, action.carteId)
    }

    case 'debloquer': // carte secrète : un seul exemplaire
      return etat.collection[action.id] ? etat : ajouterCarte(etat, action.id)

    case 'recycler': {
      // Garde un exemplaire de chaque carte, transforme les autres en Éclats.
      let doublons = 0
      const collection = {}
      for (const [id, n] of Object.entries(etat.collection)) {
        doublons += n - 1
        collection[id] = 1
      }
      if (!doublons) return etat
      return mouvement({ ...etat, collection }, doublons * BANQUE.recyclageDoublon, `Recyclage de ${doublons} doublon(s)`)
    }

    case 'ouvrirCoffre':
      if (etat.coffreOuvert) return etat
      return { ...ajouterCarte(mouvement(etat, action.montant, 'Coffre du Concours Lépine'), action.carteId), coffreOuvert: true }

    case 'modeTest': // développement uniquement : solde remonté à au moins `montant` (sans rien dupliquer)
      return etat.solde >= action.montant ? etat : mouvement(etat, action.montant - etat.solde, 'Mode test (développement)')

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
    e && e.version === 2 &&
    Number.isFinite(e.solde) && e.solde >= 0 &&
    e.collection && typeof e.collection === 'object' &&
    e.capsules && typeof e.capsules === 'object' &&
    Array.isArray(e.journal)
  )
}

/** Lit la banque sauvegardée ; repart de zéro si elle est absente, corrompue ou inaccessible. */
export function charger(texte) {
  try {
    const brut = texte !== undefined ? texte : localStorage.getItem(CLE_STOCKAGE)
    const etat = brut ? JSON.parse(brut) : null
    // Les sauvegardes antérieures reçoivent les nouveaux champs avec leur valeur par défaut.
    return estValide(etat) ? { ...ETAT_INITIAL, ...etat, jury: { ...ETAT_INITIAL.jury, ...etat.jury } } : ETAT_INITIAL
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

/** Date locale au format AAAA-MM-JJ (le bonus se renouvelle à minuit, heure du joueur). */
export function aujourdhui(d = new Date()) {
  const deux = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`
}

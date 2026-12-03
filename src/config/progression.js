/**
 * Progression du joueur : missions du jour, succès, avatars, bonus de collection, atelier de fusion, mode jury.
 * Les jeux signalent des « événements » à la banque (ex. 'victoire:roulette') ; tout le reste en découle.
 *
 * Événements utilisés :
 *   partie:<jeu>, victoire:<jeu>   (jeux : roulette, bourse, machine, brevets, gigawatts, mines)
 *   capsule, capsule:<type>, fusion, jackpot, septs, etoile, bluff, naturel, bourse:x3, relance:brevets, mines:5
 */

/** Missions du jour : 3 sont tirées chaque jour dans cette liste (même tirage pour toute la journée). */
export const MISSIONS = [
  { id: 'roulette3', texte: 'Jouer 3 parties de Roulette Temporelle', evenement: 'partie:roulette', objectif: 3 },
  { id: 'gw2', texte: 'Gagner 2 parties de 21 Gigawatts', evenement: 'victoire:gigawatts', objectif: 2 },
  { id: 'capsule1', texte: 'Ouvrir une capsule à la boutique', evenement: 'capsule', objectif: 1 },
  { id: 'machine10', texte: 'Lancer 10 fois la machine à sous', evenement: 'partie:machine', objectif: 10 },
  { id: 'bourse3', texte: 'Encaisser 3 fois à la Bourse', evenement: 'victoire:bourse', objectif: 3 },
  { id: 'relance2', texte: 'Relancer 2 fois à la Bataille de Brevets', evenement: 'relance:brevets', objectif: 2 },
  { id: 'mines2', texte: 'Encaisser 2 fois aux Mines', evenement: 'victoire:mines', objectif: 2 },
  { id: 'brevets1', texte: 'Battre Chronos à la Bataille de Brevets', evenement: 'victoire:brevets', objectif: 1 },
]
export const RECOMPENSE_MISSION = 150 // Éclats par mission ; les 3 missions du jour offrent en plus une Capsule Sérendipité

/** Succès : `condition` reçoit l'état de la banque et les données utiles. */
export const SUCCES = [
  { id: 'premier-pas', nom: 'Premier pas', texte: 'Ouvrir sa première capsule.', condition: (e) => n(e, 'capsule') >= 1 },
  { id: 'collectionneur', nom: 'Collectionneur', texte: 'Posséder 10 inventions différentes.', condition: (e, d) => possedees(e, d.inventions) >= 10 },
  { id: 'archiviste', nom: 'Archiviste', texte: 'Compléter les 20 inventions de l’album.', condition: (e, d) => possedees(e, d.inventions) >= d.inventions.length },
  { id: 'chasseur', nom: 'Chasseur d’anomalies', texte: 'Découvrir une carte secrète.', condition: (e, d) => possedees(e, d.secretes) >= 1 },
  { id: 'maitre-anomalies', nom: 'Maître des anomalies', texte: 'Découvrir les 5 cartes secrètes.', condition: (e, d) => possedees(e, d.secretes) >= 5 },
  { id: 'jackpot', nom: 'Jackpot !', texte: 'Remporter le jackpot progressif.', condition: (e) => n(e, 'jackpot') >= 1 },
  { id: 'faille', nom: 'Faille temporelle', texte: 'Aligner trois 7 à la machine à sous.', condition: (e) => n(e, 'septs') >= 1 },
  { id: 'bluff', nom: 'Bluff démasqué', texte: 'Battre Chronos alors qu’il bluffait.', condition: (e) => n(e, 'bluff') >= 1 },
  { id: 'roi21', nom: 'Roi des 21 Gigawatts', texte: 'Faire 21 GW avec deux modules.', condition: (e) => n(e, 'naturel') >= 1 },
  { id: 'trader', nom: 'Trader audacieux', texte: 'Encaisser à ×3 ou plus à la Bourse.', condition: (e) => n(e, 'bourse:x3') >= 1 },
  { id: 'etoile', nom: 'Sous une bonne étoile', texte: 'Gagner sur la case Sérendipité ★ de la roulette.', condition: (e) => n(e, 'etoile') >= 1 },
  { id: 'demineur', nom: 'Démineur', texte: 'Retourner 5 brevets sûrs d’affilée aux Mines.', condition: (e) => n(e, 'mines:5') >= 1 },
  { id: 'inventeur', nom: 'Inventeur prolifique', texte: 'Réaliser une fusion à l’Atelier.', condition: (e) => n(e, 'fusion') >= 1 },
  { id: 'assidu', nom: 'Visiteur assidu', texte: 'Accomplir 3 missions du jour.', condition: (e) => n(e, 'mission') >= 3 },
  { id: 'mecene', nom: 'Mécène', texte: 'Remporter 2 000 Éclats en un seul coup.', condition: (e) => (e.plusGrosGain ?? 0) >= 2000 },
]

/** Avatars : chacun se débloque avec un succès (null = disponible d'emblée). */
export const AVATARS = [
  { id: 'visiteur', nom: 'Visiteur', glyphe: '◇', succes: null },
  { id: 'collectionneur', nom: 'Collectionneur', glyphe: '❖', succes: 'collectionneur' },
  { id: 'croupier', nom: 'Croupier', glyphe: '♠', succes: 'bluff' },
  { id: 'trader', nom: 'Trader', glyphe: '↗', succes: 'trader' },
  { id: 'ingenieur', nom: 'Ingénieur', glyphe: 'ϟ', succes: 'roi21' },
  { id: 'anomalie', nom: 'Anomalie', glyphe: '⧗', succes: 'chasseur' },
  { id: 'laureat', nom: 'Lauréat Lépine', glyphe: '✦', succes: 'archiviste' },
]

/** Bonus de collection : compléter un domaine ou une ère rapporte une fois des Éclats et une Capsule Sérendipité. */
export const BONUS_COLLECTION = { eclats: 400, capsule: true }

/** Atelier : 3 doublons d'une rareté → 1 carte de la rareté suivante. */
export const FUSION = {
  cout: 3,
  suivante: { 'Standard': 'Brevet Lépine', 'Brevet Lépine': 'Hasard Heureux', 'Hasard Heureux': 'Holographique 2046' },
}

/** Mode Inspecteur (jury) : crédit d'activation. */
export const JURY = { credit: 1000 }

const n = (etat, evenement) => etat.compteurs?.[evenement] ?? 0
const possedees = (etat, cartes) => cartes.filter((c) => (etat.collection[c.id] ?? 0) > 0).length

/** Les 3 missions d'un jour donné, tirées de façon déterministe à partir de la date. */
export function missionsDuJour(jour) {
  let graine = [...jour].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7)
  const restantes = [...MISSIONS]
  const choisies = []
  while (choisies.length < 3) {
    graine = (graine * 1103515245 + 12345) >>> 0
    choisies.push(restantes.splice(graine % restantes.length, 1)[0])
  }
  return choisies
}

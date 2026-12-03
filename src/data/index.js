/**
 * Point d'accès unique aux données statiques (étape 2).
 * Les pages n'importent jamais les JSON directement : elles passent par ces fonctions,
 * ce qui permettra de changer la source plus tard sans toucher aux composants.
 */
import museum from './museum_data.json'
import market from './market_history.json'

export const MUSEE = museum.meta
export const SALLES = museum.salles
export const INVENTIONS = museum.inventions
export const SECRETES = museum.secretes
export const TOUTES_LES_CARTES = [...INVENTIONS, ...SECRETES]

export const BOURSE = market.meta
export const INDICES = market.indices
export const HISTORIQUE = market.annees
export const EVENEMENTS = market.evenements

const parId = new Map(TOUTES_LES_CARTES.map((c) => [c.id, c]))

/** Carte (invention ou secrète) par identifiant, ou `undefined`. */
export const getCarte = (id) => parId.get(id)

/** Salle par identifiant, avec ses inventions résolues. */
export function getSalle(id) {
  const salle = SALLES.find((s) => s.id === id)
  return salle && { ...salle, oeuvres: salle.inventions.map(getCarte) }
}

/** Cartes d'une capsule ('archives' | 'horizon'), éventuellement filtrées par rareté. */
export const cartesDeCapsule = (capsule, rarete) =>
  INVENTIONS.filter((c) => c.capsule === capsule && (!rarete || c.rarity === rarete))

/** Carte secrète débloquée par un déclencheur (ex. 'faille_temporelle'). */
export const secreteParDeclencheur = (declencheur) => SECRETES.find((c) => c.declencheur === declencheur)

/** Série d'un indice boursier : [{ annee, valeur, statut }]. */
export const serieIndice = (id) => HISTORIQUE.map((a) => ({ annee: a.annee, valeur: a[id], statut: a.statut }))

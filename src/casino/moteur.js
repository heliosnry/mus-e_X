/**
 * Moteur des jeux : fonctions pures, sans React ni accès aux JSON.
 * Chaque fonction reçoit sa source de hasard `h` (un nombre dans [0, 1[), ce qui permet
 * de les simuler en masse dans scripts/simuler-casino.mjs.
 */
import { RARETES } from '../config/rarities.js'
import { BOURSE, MACHINE, ROULETTE } from '../config/casino.js'

/** Hasard cryptographique (plus difficile à prédire que Math.random). */
export function aleatoire() {
  const tampon = new Uint32Array(1)
  globalThis.crypto.getRandomValues(tampon)
  return tampon[0] / 2 ** 32
}

/** Choisit un élément selon son poids : [{ poids, ... }]. */
export function tirerPondere(entrees, h = aleatoire) {
  const total = entrees.reduce((s, e) => s + e.poids, 0)
  let seuil = h() * total
  for (const e of entrees) {
    seuil -= e.poids
    if (seuil < 0) return e
  }
  return entrees[entrees.length - 1]
}

/* ---------------------------------------------------------------- TCG --- */

/** Taux de rareté d'une capsule (ceux de la capsule, sinon ceux de rarities.js). */
export function tauxCapsule(capsule) {
  if (capsule.taux) return capsule.taux
  return Object.fromEntries(Object.entries(RARETES).filter(([, r]) => r.taux).map(([nom, r]) => [nom, r.taux]))
}

/**
 * Ouvre une capsule : on tire d'abord la rareté selon ses taux,
 * puis une carte au hasard parmi celles de cette rareté.
 */
export function tirerCarte(capsule, inventions, h = aleatoire) {
  const pool = inventions.filter((c) => capsule.pool.includes(c.capsule))
  const raretes = Object.entries(tauxCapsule(capsule))
    .map(([nom, poids]) => ({ nom, poids }))
    .filter((r) => pool.some((c) => c.rarity === r.nom))
  const { nom } = tirerPondere(raretes, h)
  const candidates = pool.filter((c) => c.rarity === nom)
  return candidates[Math.floor(h() * candidates.length)]
}

/* ----------------------------------------------------------- Roulette --- */

export function tournerRoulette(h = aleatoire) {
  return Math.floor(h() * ROULETTE.cases.length)
}

/** Montant rendu au joueur (0 si perdu). La mise a déjà été prélevée. */
export function gainRoulette(caseTiree, pari, mise) {
  if (caseTiree.famille !== pari) return 0
  return Math.round(mise * ROULETTE.paris[pari].gain)
}

/* ------------------------------------------------------------- Bourse --- */

/** Point où la bourse s'effondre (≥ 1, arrondi au centième). */
export function pointDeKrach(h = aleatoire) {
  const u = 1 - h() // ]0, 1]
  const x = (1 - BOURSE.avantageMaison) / u
  return Math.min(BOURSE.krachMax, Math.max(1, Math.floor(x * 100) / 100))
}

/** Multiplicateur affiché après `ms` millisecondes. */
export function multiplicateurA(ms) {
  return Math.floor(Math.exp((BOURSE.vitesse * ms) / 1000) * 100) / 100
}

/** Temps (ms) nécessaire pour atteindre un multiplicateur donné. */
export function tempsPour(multiplicateur) {
  return (Math.log(multiplicateur) / BOURSE.vitesse) * 1000
}

/* ------------------------------------------------------------ Machine --- */

export function tirerRouleaux(h = aleatoire) {
  return [0, 1, 2].map(() => tirerPondere(MACHINE.symboles, h))
}

/**
 * Résultat d'un tirage : { gain (Éclats rendus), jackpot, faille }.
 * `faille` : au moins deux sabliers ⌛ → la carte secrète 21/20 se débloque.
 */
export function gainMachine(rouleaux, mise = MACHINE.mise) {
  const [a, b, c] = rouleaux.map((s) => s.id)
  const faille = rouleaux.filter((s) => s.jackpot).length >= 2
  if (a === b && b === c) {
    return { gain: mise * rouleaux[0].gain3, jackpot: Boolean(rouleaux[0].jackpot), faille }
  }
  if (a === b || b === c || a === c) return { gain: Math.round(mise * MACHINE.gain2), jackpot: false, faille }
  return { gain: 0, jackpot: false, faille }
}

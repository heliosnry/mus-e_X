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

/** Nombre tiré selon une loi normale centrée réduite (méthode de Box-Muller). */
export function normale(h = aleatoire) {
  const u = 1 - h() // ]0, 1] : évite log(0)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * h())
}

/**
 * Un pas de cotation. Renvoie { cours, krach }.
 * La dérive est corrigée de σ²/2 pour que la hausse MOYENNE soit exactement `hausseMoyenne`.
 */
export function pasBourse(cours, h = aleatoire) {
  if (h() < BOURSE.pKrach) return { cours: 0, krach: true }
  const { volatilite: s, hausseMoyenne: g } = BOURSE
  const derive = Math.log(1 + g) - (s * s) / 2
  const suivant = cours * Math.exp(derive + s * normale(h))
  return { cours: Math.max(BOURSE.plancher, suivant), krach: false }
}

/* ------------------------------------------------------------ Machine --- */

/** Grille de 5 rouleaux × 3 lignes : grille[colonne][rangée] = symbole. */
export function tirerGrille(h = aleatoire) {
  return Array.from({ length: MACHINE.colonnes }, () =>
    Array.from({ length: MACHINE.rangees }, () => tirerPondere(MACHINE.symboles, h)),
  )
}

/**
 * Évalue une ligne de paiement : symbole cible (le premier qui n'est pas un joker en partant de la gauche)
 * et nombre de symboles consécutifs identiques ou jokers. Renvoie null si moins de 3.
 */
export function evaluerLigne(symboles) {
  const cible = symboles.find((s) => !s.joker) ?? symboles[0]
  if (cible.scatter) return null
  let n = 0
  for (const s of symboles) {
    if (s.id === cible.id || (s.joker && !cible.scatter)) n++
    else break
  }
  if (n < 3) return null
  // Un symbole sans gain pour ce nombre ne paie rien… sauf 5 sabliers, qui déclenchent le jackpot.
  if (!cible.gains[n] && !(cible.jackpot && n === 5)) return null
  return { symbole: cible, nombre: n }
}

/**
 * Résultat d'un tirage. mise = mise totale (répartie sur les 10 lignes).
 * { lignes: [{ index, symbole, nombre, gain, cases }], gain, toursGratuits, jackpot, troisSept, scatters }
 */
export function evaluerGrille(grille, mise) {
  const parLigne = mise / MACHINE.lignes.length
  const lignes = []
  let jackpot = false
  let troisSept = false
  MACHINE.lignes.forEach((rangs, index) => {
    const symboles = rangs.map((r, col) => grille[col][r])
    const r = evaluerLigne(symboles)
    if (!r) return
    const cases = rangs.slice(0, r.nombre).map((rang, col) => [col, rang])
    if (r.symbole.jackpot && r.nombre === 5) jackpot = true
    if (r.symbole.carteSecrete) troisSept = true
    const gain = Math.round((r.symbole.gains[r.nombre] ?? 0) * parLigne)
    lignes.push({ index, symbole: r.symbole, nombre: r.nombre, gain, cases })
  })
  const scatters = grille.flat().filter((s) => s.scatter).length
  const toursGratuits = MACHINE.toursGratuits[Math.min(scatters, 5)] ?? 0
  return { lignes, gain: lignes.reduce((s, l) => s + l.gain, 0), toursGratuits, jackpot, troisSept, scatters }
}

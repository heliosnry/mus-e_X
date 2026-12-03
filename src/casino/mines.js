/**
 * Mines des brevets : une grille de 25 brevets, dont certains cachent un défaut de fabrication.
 * Chaque brevet sûr retourné fait monter le multiplicateur ; un défaut fait tout perdre.
 *
 * Le multiplicateur est « juste » au sens mathématique, moins l'avantage de la maison :
 *   P(k brevets sûrs d'affilée) = C(25 − d, k) / C(25, k)     (d = nombre de défauts)
 *   multiplicateur(k) = (1 − avantage) / P(k)
 * Quelle que soit la stratégie, on récupère donc en moyenne (1 − avantage) de sa mise.
 */
import { aleatoire } from './moteur.js'

export const MINES = {
  cases: 25,
  choixDefauts: [3, 5, 10],
  avantage: 0.03, // 97 % redistribués, exactement
}

/** Probabilité de retourner k brevets sûrs d'affilée avec d défauts. */
export function probaSure(k, d, total = MINES.cases) {
  let p = 1
  for (let i = 0; i < k; i++) p *= (total - d - i) / (total - i)
  return p
}

/** Multiplicateur après k brevets sûrs (arrondi au centième inférieur). */
export function multiplicateurMines(k, d) {
  if (k === 0) return 1
  return Math.floor(((1 - MINES.avantage) / probaSure(k, d)) * 100) / 100
}

/** Positions des défauts (indices 0 à 24), tirées au hasard. */
export function placerDefauts(d, h = aleatoire) {
  const positions = new Set()
  while (positions.size < d) positions.add(Math.floor(h() * MINES.cases))
  return positions
}

/**
 * Plan du labyrinthe (aucune dépendance à Three.js : testable seul).
 *
 * Grille de N × N cases carrées séparées par des cloisons fines. Un labyrinthe « parfait »
 * est creusé (parcours en profondeur, graine fixe : même plan à chaque visite), puis on
 * vide le carré central pour en faire la Rotonde (le guide, sa table de jeu et les reliques).
 * Les œuvres vivantes attendent au fond des impasses ; les tableaux sur les longs couloirs.
 */

export const N = 7 // cases par côté
export const C = 4.5 // taille d'une case (m)
export const H = 4.2 // hauteur des cloisons (m)
export const EP = 0.24 // épaisseur des cloisons (m)
export const DEPART = [0, N - 1] // coin sud-ouest
const ROTONDE = [2, 4] // cases 2 à 4 (incluses) en x et en z

// Directions : n = vers -z, s = vers +z, e = vers +x, o = vers -x
export const DIRS = {
  n: [0, -1],
  s: [0, 1],
  e: [1, 0],
  o: [-1, 0],
}
const OPPOSE = { n: 's', s: 'n', e: 'o', o: 'e' }

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const dansRotonde = (x, z) => x >= ROTONDE[0] && x <= ROTONDE[1] && z >= ROTONDE[0] && z <= ROTONDE[1]
export const centre = (x, z) => [(x - (N - 1) / 2) * C, (z - (N - 1) / 2) * C]

/**
 * Creuse le labyrinthe. Renvoie murs[z][x] = { n, s, e, o } (true = cloison présente).
 */
export function creuser(graine = 1331) {
  const alea = hasard(graine)
  const murs = Array.from({ length: N }, () => Array.from({ length: N }, () => ({ n: true, s: true, e: true, o: true })))
  const vu = Array.from({ length: N }, () => Array(N).fill(false))
  const pile = [DEPART]
  vu[DEPART[1]][DEPART[0]] = true
  while (pile.length) {
    const [x, z] = pile[pile.length - 1]
    const voisins = Object.entries(DIRS)
      .map(([d, [dx, dz]]) => [d, x + dx, z + dz])
      .filter(([, a, b]) => a >= 0 && b >= 0 && a < N && b < N && !vu[b][a])
    if (!voisins.length) {
      pile.pop()
      continue
    }
    const [d, a, b] = voisins[Math.floor(alea() * voisins.length)]
    murs[z][x][d] = false
    murs[b][a][OPPOSE[d]] = false
    vu[b][a] = true
    pile.push([a, b])
  }
  // La Rotonde : on abat toutes les cloisons intérieures du carré central
  for (let z = ROTONDE[0]; z <= ROTONDE[1]; z++)
    for (let x = ROTONDE[0]; x <= ROTONDE[1]; x++)
      for (const [d, [dx, dz]] of Object.entries(DIRS))
        if (dansRotonde(x + dx, z + dz)) murs[z][x][d] = false
  return murs
}

/** Distances (en cases) depuis le départ, par parcours en largeur. */
export function distances(murs) {
  const dist = Array.from({ length: N }, () => Array(N).fill(-1))
  const file = [DEPART]
  dist[DEPART[1]][DEPART[0]] = 0
  while (file.length) {
    const [x, z] = file.shift()
    for (const [d, [dx, dz]] of Object.entries(DIRS)) {
      if (murs[z][x][d]) continue
      const a = x + dx
      const b = z + dz
      if (dist[b][a] < 0) {
        dist[b][a] = dist[z][x] + 1
        file.push([a, b])
      }
    }
  }
  return dist
}

/**
 * Répartit les emplacements :
 * - `impasses` : fond des culs-de-sac (cloison face à l'unique ouverture), du plus proche
 *   au plus lointain → les œuvres vivantes ;
 * - `couloirs` : cloisons latérales des couloirs droits, espacées → les tableaux.
 * Chaque emplacement = { x, z, d } : case et côté de la cloison qui porte l'œuvre.
 */
export function emplacements(murs) {
  const dist = distances(murs)
  const impasses = []
  const couloirs = []
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++) {
      if (dansRotonde(x, z) || (x === DEPART[0] && z === DEPART[1])) continue
      const m = murs[z][x]
      const ouverts = Object.keys(DIRS).filter((d) => !m[d])
      if (ouverts.length === 1) impasses.push({ x, z, d: OPPOSE[ouverts[0]], dist: dist[z][x] })
      else if (ouverts.length === 2 && OPPOSE[ouverts[0]] === ouverts[1]) {
        // Couloir droit : les deux côtés fermés portent un tableau (on en garde un)
        const cotes = Object.keys(DIRS).filter((d) => m[d])
        couloirs.push({ x, z, d: cotes[(x + z) % 2], dist: dist[z][x] })
      }
    }
  impasses.sort((a, b) => a.dist - b.dist)
  couloirs.sort((a, b) => a.dist - b.dist)
  return { impasses, couloirs, dist }
}

/** Liste des segments de cloison à construire (sans doublon), en coordonnées monde. */
export function segments(murs) {
  const segs = []
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++) {
      const [cx, cz] = centre(x, z)
      const m = murs[z][x]
      // Chaque cloison est portée par la case au nord / à l'ouest (plus les bords sud et est)
      if (m.n) segs.push({ x: cx, z: cz - C / 2, l: C + EP, sens: 'x' })
      if (m.o) segs.push({ x: cx - C / 2, z: cz, l: C + EP, sens: 'z' })
      if (z === N - 1 && m.s) segs.push({ x: cx, z: cz + C / 2, l: C + EP, sens: 'x' })
      if (x === N - 1 && m.e) segs.push({ x: cx + C / 2, z: cz, l: C + EP, sens: 'z' })
    }
  return segs
}

/** Position (monde) et orientation d'une œuvre accrochée à la cloison `d` de la case (x, z). */
export function surMur({ x, z, d }, decal = 0) {
  const [cx, cz] = centre(x, z)
  const [dx, dz] = DIRS[d]
  const r = C / 2 - EP / 2 - 0.02
  // La toile regarde vers l'intérieur de la case (normale = -direction)
  const rot = { n: 0, s: Math.PI, e: -Math.PI / 2, o: Math.PI / 2 }[d]
  // Décalage latéral le long de la cloison
  const lx = dz !== 0 ? decal : 0
  const lz = dx !== 0 ? decal : 0
  return { px: cx + dx * r + lx, pz: cz + dz * r + lz, rot }
}

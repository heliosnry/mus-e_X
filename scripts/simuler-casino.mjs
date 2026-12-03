/**
 * Simule des milliers de parties pour vérifier l'équilibre des jeux.
 * « Taux de redistribution » = Éclats rendus / Éclats misés. Sous 100 %, la maison gagne à long terme.
 *   npm run check:casino
 */
import { readFileSync } from 'node:fs'
import { CAPSULES } from '../src/config/capsules.js'
import { BOURSE, ROULETTE } from '../src/config/casino.js'
import {
  gainMachine, gainRoulette, pasBourse, tirerCarte, tirerRouleaux, tournerRoulette,
} from '../src/casino/moteur.js'

const N = 200_000
const pct = (x) => `${(x * 100).toFixed(1)} %`
const { inventions } = JSON.parse(readFileSync(new URL('../src/data/museum_data.json', import.meta.url), 'utf8'))

console.log(`Simulation sur ${N.toLocaleString('fr-FR')} parties par jeu\n`)

// Roulette : chaque pari séparément.
for (const pari of Object.keys(ROULETTE.paris)) {
  let rendu = 0
  for (let i = 0; i < N; i++) rendu += gainRoulette(ROULETTE.cases[tournerRoulette()], pari, 100)
  console.log(`Roulette, pari ${pari.padEnd(12)} : ${pct(rendu / (N * 100))}`)
}

// Bourse : deux stratégies, « j'encaisse après n pas » et « j'encaisse dès ×c ».
function partieBourse(stop) {
  let cours = 1
  for (let pas = 1; pas < 5000; pas++) {
    const r = pasBourse(cours)
    if (r.krach) return 0
    cours = r.cours
    const v = stop(cours, pas)
    if (v) return v
  }
  return cours
}
for (const n of [5, 20, 50]) {
  let rendu = 0
  for (let i = 0; i < N; i++) rendu += partieBourse((c, pas) => (pas >= n ? c : 0))
  console.log(`Bourse, encaisse après ${String(n).padEnd(3)} pas : ${pct(rendu / N)}`)
}
for (const cible of [1.5, 3, BOURSE.cibleSecrete]) {
  let rendu = 0
  for (let i = 0; i < N; i++) rendu += partieBourse((c) => (c >= cible ? cible : 0))
  console.log(`Bourse, encaisse à ×${String(cible).padEnd(9)} : ${pct(rendu / N)}`)
}

// Machine à sous.
let rendu = 0
let jackpots = 0
for (let i = 0; i < N; i++) {
  const r = gainMachine(tirerRouleaux(), 100)
  rendu += r.gain
  if (r.jackpot) jackpots++
}
console.log(`Machine à sous            : ${pct(rendu / (N * 100))} (jackpot 1 fois sur ${Math.round(N / jackpots)})`)

// Capsules : répartition des raretés obtenues.
for (const [id, capsule] of Object.entries(CAPSULES)) {
  const compte = {}
  for (let i = 0; i < N; i++) {
    const c = tirerCarte(capsule, inventions)
    compte[c.rarity] = (compte[c.rarity] ?? 0) + 1
  }
  const detail = Object.entries(compte).map(([r, n]) => `${r} ${pct(n / N)}`).join(' · ')
  console.log(`Capsule ${id.padEnd(12)} : ${detail}`)
}

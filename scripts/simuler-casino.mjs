/**
 * Simule des milliers de parties pour vérifier l'équilibre des jeux.
 * « Taux de redistribution » = Éclats rendus / Éclats misés. Sous 100 %, la maison gagne à long terme.
 *   npm run check:casino
 */
import { readFileSync } from 'node:fs'
import { CAPSULES } from '../src/config/capsules.js'
import { BOURSE, ROULETTE } from '../src/config/casino.js'
import {
  evaluerGrille, gainRoulette, pasBourse, tirerCarte, tirerGrille, tournerRoulette,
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

// Machine à sous 5×3 : gains des lignes + tours gratuits (rejouables). Jackpot compté à part.
{
  let mise = 0
  let rendu = 0
  let jackpots = 0
  let septs = 0
  let bonus = 0
  const M = N / 2
  for (let i = 0; i < M; i++) {
    mise += 100
    let tours = 1
    let premier = true
    while (tours-- > 0) {
      const r = evaluerGrille(tirerGrille(), 100)
      rendu += r.gain
      if (r.jackpot) jackpots++
      if (premier && r.troisSept) septs++
      if (premier && r.toursGratuits) bonus++
      tours += r.toursGratuits
      premier = false
    }
  }
  console.log(`Machine à sous            : ${pct(rendu / mise)} hors jackpot · 7-7-7 : ${pct(septs / M)} des tirages · tours gratuits : 1 fois sur ${Math.round(M / bonus)} · jackpot : 1 fois sur ${jackpots ? Math.round(M / jackpots) : '∞'}`)
}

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

// ---------------------------------------------------------------- Jeux de cartes contre Chronos ---
import {
  attitudeChronos, chronosSeCouche, creerPaquetBrevets, evaluerMain, forceMain, melanger,
  reglerBrevets, reglerGigawatts, tirerModule, totalPrototype, tourChronos,
} from '../src/casino/cartes.js'

// Bataille de Brevets — stratégie raisonnable : relancer avec une combinaison, suivre avec une bonne
// somme d'impact, passer sinon. Taux = Éclats rendus / Éclats engagés.
{
  const paquet = creerPaquetBrevets(inventions)
  const M = N / 2
  let engage = 0
  let rendu = 0
  const rangs = [0, 0, 0, 0, 0]
  for (let i = 0; i < M; i++) {
    const p = melanger(paquet)
    const joueur = p.slice(0, 3)
    const chronos = p.slice(3, 6)
    rangs[evaluerMain(joueur).rang]++
    attitudeChronos(chronos) // n'influence que l'affichage
    const f = forceMain(joueur)
    const decision = f >= 0.55 ? 'relancer' : f >= 0.2 ? 'suivre' : 'passer'
    engage += decision === 'relancer' ? 3 : decision === 'suivre' ? 2 : 1
    const seCouche = decision === 'relancer' && chronosSeCouche(chronos)
    rendu += reglerBrevets({ decision, ante: 1, joueur, chronos, seCouche }).rendu
  }
  console.log(`Bataille de Brevets       : ${pct(rendu / engage)}`)
  console.log(`  combinaisons : ${['Impact brut', 'Paire', 'Couleur', 'Triplé', 'Suite'].map((n, r) => `${n} ${pct(rangs[r] / M)}`).join(' · ')}`)
}

// 21 Gigawatts — stratégie de base simplifiée.
{
  const M = N / 2
  let engage = 0
  let rendu = 0
  for (let i = 0; i < M; i++) {
    let mise = 1
    const joueur = [tirerModule(), tirerModule()]
    const chronos = [tirerModule(), tirerModule()]
    const visible = chronos[0].valeur
    const t0 = totalPrototype(joueur).total
    if ((t0 === 10 || t0 === 11) && visible <= 9) {
      mise = 2
      joueur.push(tirerModule())
    } else {
      for (;;) {
        const { total, souple } = totalPrototype(joueur)
        const tirer = souple ? total < 18 : total < 12 || (total < 17 && visible >= 7)
        if (!tirer) break
        joueur.push(tirerModule())
      }
    }
    engage += mise
    const finChronos = totalPrototype(joueur).total > 21 ? chronos : tourChronos(chronos)
    rendu += reglerGigawatts(joueur, finChronos, mise).rendu
  }
  console.log(`21 Gigawatts              : ${pct(rendu / engage)} (hors Capsule Sérendipité offerte)`)
}

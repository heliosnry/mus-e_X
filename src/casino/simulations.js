/**
 * Simulations exécutées dans le navigateur (page « Les coulisses du hasard »).
 * Chaque fonction joue `n` parties avec une stratégie raisonnable et renvoie le taux de redistribution :
 * Éclats rendus / Éclats misés. La même logique est vérifiée hors navigateur par `npm run check:casino`.
 */
import { ROULETTE } from '../config/casino.js'
import { evaluerGrille, gainRoulette, pasBourse, tirerGrille, tournerRoulette } from './moteur.js'
import {
  chronosSeCouche, creerPaquetBrevets, forceMain, melanger, reglerBrevets, reglerGigawatts, tirerModule, totalPrototype, tourChronos,
} from './cartes.js'
import { MINES, multiplicateurMines, placerDefauts } from './mines.js'

export function simRoulette(n, pari = 'archives') {
  let rendu = 0
  for (let i = 0; i < n; i++) rendu += gainRoulette(ROULETTE.cases[tournerRoulette()], pari, 100)
  return rendu / (n * 100)
}

/** Évolution du taux de redistribution au fil des parties (pour illustrer la loi des grands nombres). */
export function courbeRoulette(n, pari = 'archives') {
  const points = []
  let rendu = 0
  for (let i = 1; i <= n; i++) {
    rendu += gainRoulette(ROULETTE.cases[tournerRoulette()], pari, 100)
    if (i % Math.max(1, Math.floor(n / 200)) === 0) points.push([i, rendu / (i * 100)])
  }
  return points
}

export function simBourse(n, cible = 1.5) {
  let rendu = 0
  for (let i = 0; i < n; i++) {
    let cours = 1
    for (;;) {
      const r = pasBourse(cours)
      if (r.krach) break
      cours = r.cours
      if (cours >= cible) {
        rendu += cible
        break
      }
    }
  }
  return rendu / n
}

export function simMachine(n) {
  let rendu = 0
  let mise = 0
  for (let i = 0; i < n; i++) {
    mise += 100
    let tours = 1
    while (tours-- > 0) {
      const r = evaluerGrille(tirerGrille(), 100)
      rendu += r.gain
      tours += r.toursGratuits
    }
  }
  return rendu / mise
}

export function simBrevets(n, inventions) {
  const paquet = creerPaquetBrevets(inventions)
  let engage = 0
  let rendu = 0
  for (let i = 0; i < n; i++) {
    const p = melanger(paquet)
    const joueur = p.slice(0, 3)
    const chronos = p.slice(3, 6)
    const f = forceMain(joueur)
    const decision = f >= 0.55 ? 'relancer' : f >= 0.2 ? 'suivre' : 'passer'
    engage += decision === 'relancer' ? 3 : decision === 'suivre' ? 2 : 1
    const seCouche = decision === 'relancer' && chronosSeCouche(chronos)
    rendu += reglerBrevets({ decision, ante: 1, joueur, chronos, seCouche }).rendu
  }
  return rendu / engage
}

export function simGigawatts(n) {
  let engage = 0
  let rendu = 0
  for (let i = 0; i < n; i++) {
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
        if (souple ? total >= 18 : total >= 17 || (total >= 12 && visible < 7)) break
        joueur.push(tirerModule())
      }
    }
    engage += mise
    const fin = totalPrototype(joueur).total > 21 ? chronos : tourChronos(chronos)
    rendu += reglerGigawatts(joueur, fin, mise).rendu
  }
  return rendu / engage
}

/** Mines : stratégie « je retourne k brevets puis j'encaisse ». */
export function simMines(n, defauts = 3, k = 3) {
  let rendu = 0
  for (let i = 0; i < n; i++) {
    const pieges = placerDefauts(defauts)
    const ordre = [...Array(MINES.cases).keys()].sort(() => Math.random() - 0.5).slice(0, k)
    if (!ordre.some((c) => pieges.has(c))) rendu += multiplicateurMines(k, defauts)
  }
  return rendu / n
}

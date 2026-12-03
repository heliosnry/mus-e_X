/**
 * Moteur des deux jeux de cartes contre Chronos (fonctions pures, testables avec Node) :
 *  - « Bataille de Brevets » : poker à 3 cartes, Chronos peut bluffer ;
 *  - « 21 Gigawatts » : blackjack, chaque carte est un module d'énergie.
 * Chaque fonction reçoit sa source de hasard `h` (nombre dans [0, 1[).
 */
import { aleatoire } from './moteur.js'
import { BREVETS, GIGAWATTS } from '../config/casino.js'

/** Mélange de Fisher-Yates (renvoie une copie). */
export function melanger(cartes, h = aleatoire) {
  const p = [...cartes]
  for (let i = p.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  return p
}

/* =====================================================================
   BATAILLE DE BREVETS
   ===================================================================== */

const DOMAINES = ['Santé & Vivant', 'Numérique & IA', 'Énergie & Climat', 'Espace & Matériaux']

/**
 * Paquet de 41 cartes, une par année de 2006 à 2046.
 * Si une invention du musée date de cette année, la carte la représente ; sinon c'est un prototype.
 */
export function creerPaquetBrevets(inventions) {
  const paquet = []
  for (let annee = 2006; annee <= 2046; annee++) {
    const inv = inventions.find((c) => c.year === annee && !paquet.some((p) => p.inventionId === c.id))
    paquet.push({
      id: `brevet_${annee}`,
      annee,
      decennie: Math.floor(annee / 10) * 10,
      domaine: inv ? inv.domain : DOMAINES[annee % 4],
      valeur: inv ? inv.stats.impact : 35 + ((annee * 37) % 50), // « valeur d'impact »
      titre: inv ? inv.title : `Prototype ${annee}`,
      inventionId: inv?.id ?? null,
    })
  }
  return paquet
}

/** Rangs des combinaisons, de la plus forte à la plus faible. */
export const COMBINAISONS = [
  { rang: 4, nom: 'Suite Chronologique', aide: 'Trois années consécutives (ex. 2012-2013-2014).' },
  { rang: 3, nom: 'Triplé de Décennie', aide: 'Trois cartes de la même décennie.' },
  { rang: 2, nom: 'Couleur de Domaine', aide: 'Trois cartes du même domaine.' },
  { rang: 1, nom: 'Paire de Décennie', aide: 'Deux cartes de la même décennie.' },
  { rang: 0, nom: 'Impact brut', aide: "Aucune combinaison : c'est la somme d'impact qui compte." },
]

/** Évalue une main de 3 cartes : { rang, nom, departage }. */
export function evaluerMain(main) {
  const annees = main.map((c) => c.annee).sort((a, b) => a - b)
  const somme = main.reduce((s, c) => s + c.valeur, 0)
  const decennies = main.map((c) => c.decennie)
  const memeDecennie = (a, b) => decennies.filter((d) => d === a).length >= b
  const nom = (rang) => COMBINAISONS.find((c) => c.rang === rang).nom

  if (annees[1] === annees[0] + 1 && annees[2] === annees[1] + 1) return { rang: 4, nom: nom(4), departage: annees[2] }
  if (memeDecennie(decennies[0], 3)) return { rang: 3, nom: nom(3), departage: somme }
  if (main.every((c) => c.domaine === main[0].domaine)) return { rang: 2, nom: nom(2), departage: somme }
  if (decennies.some((d) => memeDecennie(d, 2))) return { rang: 1, nom: nom(1), departage: somme }
  return { rang: 0, nom: nom(0), departage: somme }
}

/** 1 si la main a bat la main b, -1 si elle perd, 0 en cas d'égalité parfaite. */
export function comparerMains(a, b) {
  const ea = evaluerMain(a)
  const eb = evaluerMain(b)
  if (ea.rang !== eb.rang) return ea.rang > eb.rang ? 1 : -1
  if (ea.departage !== eb.departage) return ea.departage > eb.departage ? 1 : -1
  return 0
}

/** Force d'une main entre 0 et 1 (pour l'attitude de Chronos et sa décision de se coucher). */
export function forceMain(main) {
  const { rang, departage } = evaluerMain(main)
  if (rang >= 1) return 0.55 + rang * 0.11
  // Sans combinaison, la main reste « faible » (au plus 0,45), même avec une grosse somme d'impact.
  return Math.min(0.45, Math.max(0, (departage - 120) / 160))
}

/**
 * Attitude affichée par Chronos avant votre décision : 'confiant' ou 'prudent'.
 * Avec une main forte, il est souvent confiant (parfois il fait le modeste) ;
 * avec une main faible, il bluffe parfois en jouant la confiance.
 */
export function attitudeChronos(main, h = aleatoire) {
  const forte = forceMain(main) >= 0.5
  const confiant = forte ? h() < BREVETS.franchiseMainForte : h() < BREVETS.bluff
  return { attitude: confiant ? 'confiant' : 'prudent', bluff: confiant !== forte }
}

/** Face à une relance, Chronos se couche-t-il ? Seulement avec une main faible, et pas toujours. */
export function chronosSeCouche(main, h = aleatoire) {
  return forceMain(main) < BREVETS.seuilCoucher && h() < BREVETS.probaCoucher
}

/**
 * Règle la manche. `decision` : 'passer' | 'suivre' | 'relancer'. Les mises ont déjà été prélevées.
 * Renvoie { issue, rendu } : rendu = Éclats rendus au joueur (mise comprise).
 */
export function reglerBrevets({ decision, ante, joueur, chronos, seCouche }) {
  if (decision === 'passer') return { issue: 'passe', rendu: 0 }
  const engage = ante + (decision === 'relancer' ? 2 * ante : ante)
  const bonus = bonusMain(joueur, ante)
  if (decision === 'relancer' && seCouche) return { issue: 'couche', rendu: engage + ante + bonus }
  const r = comparerMains(joueur, chronos)
  if (r > 0) return { issue: 'gagne', rendu: Math.round(engage * BREVETS.gainAbattage) + bonus }
  if (r === 0) return { issue: 'egalite', rendu: engage + bonus }
  return { issue: 'perdu', rendu: bonus }
}

/** Prime de main (payée même si Chronos gagne), selon BREVETS.primes. */
export function bonusMain(main, ante) {
  const { rang } = evaluerMain(main)
  return (BREVETS.primes[rang] ?? 0) * ante
}

/* =====================================================================
   21 GIGAWATTS
   ===================================================================== */

const NOMS_MODULES = {
  2: 'Condensateur', 3: 'Résistance', 4: 'Bobine', 5: 'Diode', 6: 'Turbine', 7: 'Dynamo',
  8: 'Alternateur', 9: 'Transformateur', 10: 'Réacteur', 11: 'Générateur', 12: 'Supraconducteur', 13: 'Centrale',
}

/** Tire un module (sabot infini, probabilités d'un jeu de 52 cartes). */
export function tirerModule(h = aleatoire) {
  const rang = 1 + Math.floor(h() * 13)
  if (rang === 1) return { rang, valeur: 11, nom: 'Sérendipité', serendipite: true }
  return { rang, valeur: Math.min(10, rang), nom: NOMS_MODULES[rang], serendipite: false }
}

/** Total d'un prototype : une Sérendipité vaut 11, ou 1 si le total dépasse 21. */
export function totalPrototype(cartes) {
  let total = cartes.reduce((s, c) => s + c.valeur, 0)
  let souples = cartes.filter((c) => c.serendipite).length
  while (total > GIGAWATTS.seuil && souples > 0) {
    total -= 10
    souples--
  }
  return { total, souple: souples > 0 }
}

export const estNaturel = (cartes) => cartes.length === 2 && totalPrototype(cartes).total === GIGAWATTS.seuil

/** Chronos tire tant que son prototype est sous 17 GW. */
export function tourChronos(cartes, h = aleatoire) {
  const main = [...cartes]
  while (totalPrototype(main).total < GIGAWATTS.chronosSeStabiliseA) main.push(tirerModule(h))
  return main
}

/**
 * Règle la manche (la mise, doublée ou non, a déjà été prélevée).
 * Renvoie { issue, rendu } : rendu = Éclats rendus au joueur (mise comprise).
 */
export function reglerGigawatts(joueur, chronos, mise) {
  const j = totalPrototype(joueur).total
  const c = totalPrototype(chronos).total
  const natJ = estNaturel(joueur)
  const natC = estNaturel(chronos)
  if (j > GIGAWATTS.seuil) return { issue: 'surchauffe', rendu: 0 }
  if (natJ && !natC) return { issue: 'naturel', rendu: Math.round(mise * GIGAWATTS.gainNaturel) }
  if (natC && !natJ) return { issue: 'perdu', rendu: 0 }
  if (c > GIGAWATTS.seuil || j > c) return { issue: 'gagne', rendu: mise * 2 }
  if (j === c) return { issue: 'egalite', rendu: mise }
  return { issue: 'perdu', rendu: 0 }
}

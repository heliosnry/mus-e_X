/**
 * Réglages de la banque et des jeux. Tous les gains et probabilités sont ici :
 * modifier ce fichier suffit pour rééquilibrer l'économie.
 * `npm run check:casino` simule des milliers de parties et affiche le taux de redistribution.
 */

export const BANQUE = {
  depart: 300,        // Éclats offerts à la première visite
  bonusQuotidien: 200, // à réclamer une fois par jour (date locale)
  recyclageDoublon: 25, // Éclats rendus pour chaque carte en double recyclée
}

export const MISES = [10, 25, 50, 100, 250]

/**
 * Roulette Temporelle — 15 cases dans l'ordre de la roue.
 * `famille` sert aux paris ; `gain` = multiplicateur de la mise (mise rendue comprise).
 */
export const ROULETTE = {
  cases: [
    { id: 'c2006', label: '2006', famille: 'archives' },
    { id: 'c2034', label: '2034', famille: 'horizon' },
    { id: 'c2010', label: '2010', famille: 'archives' },
    { id: 'c2038', label: '2038', famille: 'horizon' },
    { id: 'serendipite', label: '★', famille: 'serendipite' },
    { id: 'c2014', label: '2014', famille: 'archives' },
    { id: 'c2042', label: '2042', famille: 'horizon' },
    { id: 'c2018', label: '2018', famille: 'archives' },
    { id: 'amnesie', label: '∅', famille: 'amnesie' },
    { id: 'c2046', label: '2046', famille: 'horizon' },
    { id: 'c2022', label: '2022', famille: 'archives' },
    { id: 'c2030', label: '2030', famille: 'horizon' },
    { id: 'lepine', label: 'L', famille: 'lepine' },
    { id: 'c2025', label: '2025', famille: 'archives' },
    { id: 'c2026', label: '2026', famille: 'horizon' },
  ],
  paris: {
    archives: { nom: 'Archives (2006–2025)', gain: 2.2 },
    horizon: { nom: 'Horizon (2026–2046)', gain: 2.2 },
    serendipite: { nom: 'Case Sérendipité ★', gain: 10, bonus: 'Capsule Sérendipité offerte' },
    lepine: { nom: 'Sceau Lépine', gain: 13 },
  },
  // Case Amnésie : toutes les mises sont perdues, quel que soit le pari.
}

/**
 * Bourse de l'Innovation — le cours suit une marche aléatoire (il monte ET il baisse).
 * À chaque pas : cours × exp(dérive + volatilité × Z), Z tiré selon une loi normale,
 * puis un krach peut survenir avec la probabilité `pKrach`.
 * Réglage : (1 + hausseMoyenne) × (1 − pKrach) = 1 − avantageParPas, donc chaque pas
 * passé sur le marché coûte en moyenne 0,2 % : plus on attend, plus la maison gagne.
 */
export const BOURSE = {
  pasMs: 150,            // durée d’un pas de cotation (ms)
  volatilite: 0.06,      // amplitude des secousses à chaque pas
  hausseMoyenne: 0.025,  // +2,5 % par pas en moyenne (hors krach)
  avantageParPas: 0.002,
  plancher: 0.05,        // le cours ne descend jamais sous ×0.05 (sauf krach)
  cibleSecrete: 7.77,    // encaisser exactement à ×7.77 débloque la carte 24/20
}
BOURSE.pKrach = 1 - (1 - BOURSE.avantageParPas) / (1 + BOURSE.hausseMoyenne)

/** Machine à sous « Faille Temporelle » (page 404). Poids = fréquence sur chaque rouleau. */
export const MACHINE = {
  mise: 20,
  symboles: [
    { id: 'ampoule', glyphe: '💡', poids: 6, gain3: 4 },
    { id: 'engrenage', glyphe: '⚙️', poids: 5, gain3: 6 },
    { id: 'capsule', glyphe: '🧪', poids: 4, gain3: 9 },
    { id: 'eclat', glyphe: '🔶', poids: 3, gain3: 15 },
    { id: 'lepine', glyphe: '🏅', poids: 2, gain3: 30 },
    { id: 'bug', glyphe: '⌛', poids: 2, gain3: 50, jackpot: true }, // « 2038 » : carte 21/20
  ],
  gain2: 1.25, // deux symboles identiques (n'importe où) → ×1.25
}

/** Coffre du Concours Lépine : 7 clics rapides sur le logo. */
export const COFFRE = {
  clics: 7,
  delaiMs: 2500, // les 7 clics doivent tenir dans ce délai
  recompense: 500,
}

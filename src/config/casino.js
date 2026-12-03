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

/**
 * Machine à sous « Faille Temporelle » : 5 rouleaux × 3 lignes, 10 lignes de paiement.
 * La mise totale est répartie sur les 10 lignes ; gains = multiplicateur × mise par ligne.
 * - Joker ★ « Sérendipité » : remplace tout symbole sauf la capsule.
 * - Scatter ◎ « Capsule » : 3, 4 ou 5 n'importe où → tours gratuits.
 * - 5 sabliers ⧗ sur une ligne → jackpot progressif (alimenté par une part de chaque mise).
 * - 7-7-7 (au moins trois 7 sur une ligne) → carte secrète 21/20 « Le Bug de l'An 2038 ».
 * Poids = fréquence d'apparition de chaque symbole dans une case.
 */
export const MACHINE = {
  colonnes: 5,
  rangees: 3,
  lignes: [
    [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1],
  ],
  symboles: [
    { id: 'sante', nom: 'Santé', glyphe: '✚', poids: 10, gains: { 3: 6, 4: 18, 5: 48 } },
    { id: 'numerique', nom: 'Numérique', glyphe: '◆', poids: 10, gains: { 3: 6, 4: 18, 5: 48 } },
    { id: 'energie', nom: 'Énergie', glyphe: 'ϟ', poids: 9, gains: { 3: 7, 4: 21, 5: 56 } },
    { id: 'espace', nom: 'Espace', glyphe: '✦', poids: 9, gains: { 3: 7, 4: 21, 5: 56 } },
    { id: 'sept', nom: 'Sept', glyphe: '7', poids: 4, gains: { 3: 15, 4: 60, 5: 250 }, carteSecrete: true },
    { id: 'sablier', nom: 'Sablier', glyphe: '⧗', poids: 3, gains: { 3: 20, 4: 100 }, jackpot: true },
    { id: 'joker', nom: 'Sérendipité', glyphe: '★', poids: 2, gains: { 5: 150 }, joker: true },
    { id: 'capsule', nom: 'Capsule', glyphe: '◎', poids: 3, scatter: true },
  ],
  toursGratuits: { 3: 5, 4: 8, 5: 12 },
  jackpot: { base: 5000, part: 0.02 }, // 2 % de chaque mise alimentent le jackpot progressif
}

/** Coffre du Concours Lépine : 7 clics rapides sur le logo. */
export const COFFRE = {
  clics: 7,
  delaiMs: 2500, // les 7 clics doivent tenir dans ce délai
  recompense: 500,
}

/**
 * Bataille de Brevets — poker à 3 cartes contre Chronos.
 * Ante, puis Passer (ante perdue), Suivre (+1 ante) ou Relancer (+2 antes, Chronos peut se coucher).
 */
export const BREVETS = {
  gainAbattage: 1.75,         // abattage gagné : mise engagée × 1,75 (la maison garde un petit avantage)
  primes: { 3: 2, 4: 5 },     // prime sur l'ante : Triplé de Décennie ×2, Suite Chronologique ×5
  bluff: 0.35,                // main faible : Chronos joue la confiance 35 % du temps
  franchiseMainForte: 0.75,   // main forte : il montre sa confiance 75 % du temps (sinon il fait le modeste)
  seuilCoucher: 0.3,          // sous cette force de main, Chronos peut se coucher face à une relance…
  probaCoucher: 0.3,         // … avec cette probabilité
}

/** 21 Gigawatts — blackjack : approcher 21 GW sans surchauffer. */
export const GIGAWATTS = {
  seuil: 21,
  chronosSeStabiliseA: 17,    // Chronos tire tant qu'il est sous 17 GW
  gainNaturel: 2.2,           // 21 en deux modules : mise × 2,2 (6 pour 5)
  chanceCapsuleNaturel: 0.25, // et 1 chance sur 4 de gagner une Capsule Sérendipité
  veriteChronos: 0.65,        // quand Chronos commente sa carte cachée, il dit vrai 65 % du temps
}

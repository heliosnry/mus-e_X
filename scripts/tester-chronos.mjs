/**
 * Vérifie que Chronos comprend les questions types. Sort avec le code 1 si une réponse est fausse.
 *   npm run check:chronos
 */
import { readFileSync } from 'node:fs'
import { creerChronos } from '../src/chronos/cerveau.js'

const lire = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'))
const musee = lire('museum_data.json')
const bourse = lire('market_history.json')
const chronos = creerChronos({
  inventions: musee.inventions,
  secretes: musee.secretes,
  historique: bourse.annees,
  evenements: bourse.evenements,
})

// Partie fictive : 3 cartes possédées, bonus disponible.
const possedees = new Set(['inv_02', 'inv_04', 'sec_22'])
const ctx = { solde: 340, possede: (id) => possedees.has(id), bonusDisponible: true, doublons: 2 }
const h = () => 0 // hasard figé : toujours la première variante

// [question, texte que la réponse doit contenir]
const CAS = [
  ['Raconte-moi CRISPR', 'Ciseaux Génétiques CRISPR-Cas9'],
  ['parle moi des vaccins à ARNm', 'Vaccins à ARNm'],
  ["C'est quoi la fusion nucléaire ?", 'Fusion à gain net'],
  ['Qui a inventé le bitcoin ?', 'Blockchain'],
  ['et AlphaFold ?', 'AlphaFold 2'],
  ["Qu'est-ce que l'ordinateur quantique", 'Ordinateur quantique'],
  ['Le bug de 2038 ?', 'Cette archive est scellée'],
  ['Le concours Lépine de 1901', 'Le Premier Concours Lépine'],
  ["Que s'est-il passé en 2008 ?", 'Crise des subprimes'],
  ['et en 2015', 'Fusée réutilisable'],
  ['2050', 'au-delà de 2046'],
  ['Comment marche la Bourse ?', 'krach'],
  ['comment gagner à la roulette', 'Roulette Temporelle'],
  ['la machine à sous', 'sabliers'],
  ['Il me manque quelles cartes ?', '2/20 cartes'],
  ['Où sont les cartes secrètes ?', '1/5 anomalies'],
  ['combien ai-je d’éclats', '340 Éclats'],
  ['bonus ?', 'bonus du jour vous attend'],
  ['Un conseil ?', 'bonus du jour'],
  ["c'est quoi les raretés des capsules", 'Holographique 2046 5 %'],
  ['Qu’y a-t-il dans la capsule Archives ?', 'Chaque capsule contient une carte'],
  ['Bonjour', 'Bonsoir'],
  ['Qui es-tu ?', 'Je suis Chronos'],
  ['Qui es-tu vraiment ?', 'Anomalie de récursion'],
  ['blablabla zorglub', 'Mes archives restent muettes'],
]

let echecs = 0
for (const [question, attendu] of CAS) {
  const { texte } = chronos.repondre(question, ctx, h)
  const ok = texte.includes(attendu)
  if (!ok) echecs++
  console.log(`${ok ? '✓' : '✗'} ${question.padEnd(42)} ${ok ? '' : `→ attendu « ${attendu} », reçu : ${texte.slice(0, 90)}…`}`)
}

// La question secrète doit demander le déblocage de la carte 25/20.
const secret = chronos.repondre('qui es tu vraiment', ctx, h)
if (secret.debloquer !== 'question_chronos') {
  echecs++
  console.log('✗ la question secrète ne débloque pas la carte 25/20')
}

console.log(echecs ? `\n${echecs} échec(s)` : `\n✓ ${CAS.length} questions comprises`)
process.exit(echecs ? 1 : 0)

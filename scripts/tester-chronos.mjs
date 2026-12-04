/**
 * Vérifie que Chronos comprend les questions types. Sort avec le code 1 si une réponse est fausse.
 *   npm run check:chronos
 */
import { readFileSync } from 'node:fs'
import { creerChronos } from '../src/chronos/cerveau.js'

const lire = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'))
const musee = lire('museum_data.json')
const bourse = lire('nova_history.json')
const chronos = creerChronos({
  inventions: musee.inventions,
  secretes: musee.secretes,
  historique: bourse.annees,
  evenements: bourse.evenements,
})

// Partie fictive : 3 cartes possédées, bonus disponible.
const possedees = new Set(['inv_01', 'inv_05', 'sec_23'])
const ctx = { solde: 340, possede: (id) => possedees.has(id), bonusDisponible: true, doublons: 2, date: new Date(2046, 0, 19) }
const h = () => 0 // hasard figé : toujours la première variante

// Questions isolées : [question, texte que la réponse doit contenir]
const CAS = [
  // Inventions
  ['Raconte-moi CRISPR', 'ciseaux génétiques CRISPR-Cas9'],
  ['parle moi des vaccins à ARNm', 'vaccins à ARN messager'],
  ["C'est quoi la fusion nucléaire ?", 'réacteurs commerciaux à fusion'],
  ['Qui a inventé le bitcoin ?', 'Satoshi Nakamoto'],
  ['et AlphaFold ?', 'AlphaFold et la structure'],
  ["Qu'est-ce que le calcul quantique", 'calcul quantique'],
  ['Quand a été inventé le smartphone ?', 'date de 2007'],
  ["L'anecdote du smartphone", 'Archive secrète'],
  ["L'anecdote du bitcoin", 'pour ceux qui possèdent sa carte'],
  ['Où trouver la carte fusion ?', 'Capsule Horizon'],
  // Fautes de frappe et pluriels
  ['parle moi du vacin', 'vaccins à ARN messager'],
  ['le bitcon', 'blockchain'],
  ['les robos humanoides', 'robots humanoïdes'],
  ['les batteries solides', 'batteries solides'],
  ['la rouelette', 'Roulette Temporelle'],
  // Cartes secrètes
  ['Le bug de 2038 ?', 'Cette archive est scellée'],
  ['le mouvement perpétuel', 'Le Mouvement Perpétuel'],
  ['la pénicilline de Fleming', 'Cette archive est scellée'],
  // Années
  ["Que s'est-il passé en 2008 ?", 'Crise des subprimes'],
  ['et en 2015', 'lanceurs spatiaux réutilisables'],
  ['2050', 'au-delà de 2046'],
  // Listes, thèmes, records
  ['Les inventions de santé ?', 'Santé & Vivant (7)'],
  ["parle moi d'energie", 'Énergie & Climat (4)'],
  ['Liste des inventions', 'Toutes les inventions du musée (20)'],
  ['Combien y a-t-il d inventions ?', 'expose 20 inventions'],
  ['les inventions des années 2010', 'années 2010'],
  ['les inventions entre 2030 et 2040', 'de 2030 à 2040'],
  ['quelles inventions sont des projections ?', 'Projections de 2026 à 2046'],
  ['La plus importante invention ?', 'plus fort impact humain'],
  ['quelle invention est la moins due au hasard', 'plus faible indice de sérendipité'],
  ['la plus ancienne invention', 'smartphone capacitif'],
  ['quelles sont les cartes les plus rares', 'Holographique 2046, 5 %'],
  ['la pire année en bourse', 'La pire année'],
  ['la meilleure année de la bourse', 'La meilleure année'],
  // Raretés et définitions
  ["C'est quoi une carte holographique ?", 'prisme qui suit le curseur'],
  ["c'est quoi la sérendipité ?", 'Horace Walpole'],
  ["c'est quoi un krach ?", 'effondrement brutal'],
  ['TCG ?', 'Trading Card Game'],
  // Jeux et partie
  ['comment marchent les mines ?', 'défaut de fabrication'],
  ["c'est quoi l'atelier de fusion", 'trois doublons'],
  ['quelles sont les missions du jour', 'trois missions'],
  ['les jeux sont truqués ?', "Rien n'est truqué"],
  ['comment débloquer des avatars', 'Chaque avatar'],
  ['comment marche la bataille de brevets', "il m'arrive de bluffer"],
  ['est-ce que tu bluffes ?', 'Bataille de Brevets'],
  ['les règles de 21 gigawatts', 'surchauffer'],
  ['le blackjack', "module d'énergie"],
  ['Comment marche la Bourse ?', 'krach'],
  ['comment gagner à la roulette', 'Roulette Temporelle'],
  ['la machine à sous', 'sabliers'],
  ['Il me manque quelles cartes ?', '2/20 cartes'],
  ['Où sont les cartes secrètes ?', '1/5 anomalies'],
  ['combien ai-je d’éclats', '340 Éclats'],
  ['comment gagner des éclats ?', 'bonus du jour'],
  ['bonus ?', 'bonus du jour vous attend'],
  ['Un conseil ?', 'bonus du jour'],
  ["c'est quoi les taux des capsules", 'Holographique 2046 5 %'],
  ['Qu’y a-t-il dans la capsule Archives ?', 'Chaque capsule contient une carte'],
  // Petite conversation
  ['Bonjour', 'Bonsoir'],
  ['ça va ?', 'engrenages'],
  ['raconte une blague', 'smartphone'],
  ['es-tu une IA ?', 'guide fait de code'],
  ['quel jour on est ?', '19 janvier 2046'],
  ['par où commencer ?', 'itinéraire'],
  ['au revoir', 'Au revoir'],
  ['Qui es-tu ?', 'Je suis Chronos'],
  ['Qui es-tu vraiment ?', 'trois hologrammes'],
  ['blablabla zorglub', 'Mes archives restent muettes'],
]

// Conversations : chaque question utilise la mémoire laissée par la précédente.
const CONVERSATIONS = [
  [
    ['Raconte-moi CRISPR', 'CRISPR-Cas9'],
    ["Qui l'a inventé ?", 'Emmanuelle Charpentier'],
    ['et quand ?', 'date de 2012'],
    ["raconte m'en plus", 'yaourts'],
    ['Où la trouver ?', 'Capsule Archives'],
  ],
  [
    ["Que s'est-il passé en 2019 ?", '2019'],
    ["et l'année suivante ?", 'Pandémie de Covid-19'],
    ["et l'année d'avant", '2019'],
  ],
  [
    ['parle moi de la fusion', 'réacteurs commerciaux à fusion'],
    ['pourquoi ?', 'pour ceux qui possèdent sa carte'],
    ['et la roulette ?', 'Roulette Temporelle'],
  ],
]

let echecs = 0
let total = 0
function verifier(question, attendu, memoire) {
  total++
  const r = chronos.repondre(question, ctx, memoire, h)
  const ok = r.texte.includes(attendu)
  if (!ok) echecs++
  console.log(`${ok ? '✓' : '✗'} ${question.padEnd(46)} ${ok ? '' : `→ attendu « ${attendu} », reçu : ${r.texte.slice(0, 100).replace(/\n/g, ' ')}…`}`)
  return r.memoire
}

for (const [question, attendu] of CAS) verifier(question, attendu, {})

console.log('\n— Conversations (avec mémoire) —')
for (const conversation of CONVERSATIONS) {
  let memoire = {}
  for (const [question, attendu] of conversation) memoire = verifier(question, attendu, memoire)
  console.log('')
}


console.log(echecs ? `${echecs} échec(s) sur ${total}` : `✓ ${total} questions comprises`)
process.exit(echecs ? 1 : 0)

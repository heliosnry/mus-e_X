/**
 * Vérifie la cohérence des données statiques. Sort avec le code 1 en cas d'erreur.
 *   npm run check:data
 */
import { readFileSync } from 'node:fs'
import { RARETES } from '../src/config/rarities.js'
import { CAPSULES } from '../src/config/capsules.js'

const lire = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'))
const musee = lire('museum_data.json')
const bourse = lire('market_history.json')

const erreurs = []
const verifier = (condition, message) => { if (!condition) erreurs.push(message) }

// --- Musée ---
const { inventions, secretes, salles, meta } = musee
const toutes = [...inventions, ...secretes]
const ids = toutes.map((c) => c.id)
verifier(new Set(ids).size === ids.length, 'Identifiants de cartes en double')
verifier(inventions.length === 20, `20 inventions attendues, ${inventions.length} trouvées`)
verifier(secretes.length === 5, `5 cartes secrètes attendues, ${secretes.length} trouvées`)

const CHAMPS = ['id', 'numero', 'title', 'year', 'rarity', 'stats', 'public_summary', 'archive_secrete']
for (const c of toutes) {
  for (const champ of CHAMPS) verifier(c[champ] !== undefined, `${c.id} : champ « ${champ} » manquant`)
  verifier(c.rarity in RARETES, `${c.id} : rareté inconnue « ${c.rarity} »`)
  for (const s of ['impact', 'serendipity']) {
    const v = c.stats?.[s]
    verifier(Number.isInteger(v) && v >= 0 && v <= 100, `${c.id} : stats.${s} doit être un entier 0–100`)
  }
}

inventions.forEach((c, i) => {
  const n = String(i + 1).padStart(2, '0')
  verifier(c.numero === `${n}/20`, `${c.id} : numéro ${c.numero}, attendu ${n}/20`)
  verifier(c.capsule in CAPSULES && c.capsule !== 'serendipite', `${c.id} : capsule invalide`)
  const archives = c.year < meta.annee_charniere
  verifier(c.capsule === (archives ? 'archives' : 'horizon'), `${c.id} : capsule incohérente avec l'année ${c.year}`)
  verifier(c.statut === (archives ? 'historique' : 'projection'), `${c.id} : statut incohérent avec l'année ${c.year}`)
  verifier(c.rarity !== 'Anomalie Secrète', `${c.id} : une invention ne peut pas être secrète`)
  if (i > 0) verifier(c.year >= inventions[i - 1].year, `${c.id} : ordre chronologique rompu`)
})

secretes.forEach((c, i) => {
  verifier(c.numero === `${21 + i}/20`, `${c.id} : numéro ${c.numero}, attendu ${21 + i}/20`)
  verifier(c.rarity === 'Anomalie Secrète', `${c.id} : doit être « Anomalie Secrète »`)
  verifier(typeof c.declencheur === 'string', `${c.id} : déclencheur manquant`)
})

// Le tirage pondéré (étape 4) exige au moins une carte de chaque rareté tirable par capsule.
for (const capsule of ['archives', 'horizon']) {
  for (const [rarete, { taux }] of Object.entries(RARETES)) {
    if (!taux) continue
    const n = inventions.filter((c) => c.capsule === capsule && c.rarity === rarete).length
    verifier(n > 0, `Capsule ${capsule} : aucune carte « ${rarete} »`)
  }
}

const vues = new Set()
for (const s of salles) {
  for (const id of s.inventions) {
    const c = inventions.find((x) => x.id === id)
    verifier(c, `${s.id} : invention inconnue ${id}`)
    verifier(!c || c.salle === s.id, `${id} : salle ${c?.salle} ≠ ${s.id}`)
    verifier(!c || (c.year >= s.periode[0] && c.year <= s.periode[1]), `${id} : hors de la période de ${s.id}`)
    verifier(!vues.has(id), `${id} exposée dans plusieurs salles`)
    vues.add(id)
  }
  verifier(s.quiz.length >= 3, `${s.id} : au moins 3 questions de quiz`)
  for (const q of s.quiz) {
    verifier(Number.isInteger(q.reponse) && q.reponse >= 0 && q.reponse < q.choix.length,
      `${s.id} : réponse hors bornes pour « ${q.question} »`)
  }
}
verifier(vues.size === inventions.length, 'Toutes les inventions doivent être exposées dans une salle')

// --- Bourse ---
const { annees, indices, evenements } = bourse
const [debut, fin] = bourse.meta.periode
verifier(annees.length === fin - debut + 1, 'Historique boursier : années manquantes')
annees.forEach((a, i) => {
  verifier(a.annee === debut + i, `Bourse : année ${a.annee} hors séquence`)
  for (const { id } of indices) verifier(typeof a[id] === 'number' && a[id] > 0, `Bourse ${a.annee} : ${id} invalide`)
})
for (const e of evenements) {
  verifier(e.annee >= debut && e.annee <= fin, `Événement « ${e.titre} » hors période`)
  verifier(['krach', 'envol'].includes(e.type), `Événement « ${e.titre} » : type inconnu`)
}

if (erreurs.length) {
  console.error(`✗ ${erreurs.length} erreur(s) dans les données :\n  - ${erreurs.join('\n  - ')}`)
  process.exit(1)
}
console.log(`✓ Données valides : ${inventions.length} inventions, ${secretes.length} secrètes, ${salles.length} salles, ${annees.length} années de bourse.`)

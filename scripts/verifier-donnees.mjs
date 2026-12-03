/**
 * Vérifie la cohérence des données statiques avec le cahier des charges. Sort avec le code 1 en cas d'erreur.
 *   npm run check:data
 */
import { readFileSync } from 'node:fs'
import { RARETES } from '../src/config/rarities.js'
import { CAPSULES } from '../src/config/capsules.js'

const lire = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8'))
const musee = lire('museum_data.json')
const marche = lire('market_history.json')
const nova = lire('nova_history.json')

const erreurs = []
const verifier = (condition, message) => { if (!condition) erreurs.push(message) }

/* ------------------------------------------------- museum_data.json --- */
const { inventions, secretes, salles, meta } = musee
const toutes = [...inventions, ...secretes]
const ids = toutes.map((c) => c.id)
verifier(new Set(ids).size === ids.length, 'Identifiants de cartes en double')
verifier(inventions.length >= 15 && inventions.length <= 20, `15 à 20 inventions attendues, ${inventions.length} trouvées`)
verifier(secretes.length === 5, `5 cartes secrètes attendues, ${secretes.length} trouvées`)

// Champs du format unifié du cahier des charges (§6).
const CHAMPS = ['id', 'title', 'year', 'era', 'domain', 'rarity', 'stats', 'public_summary', 'secret_archive', 'quiz']
for (const c of inventions) {
  for (const champ of CHAMPS) verifier(c[champ] !== undefined, `${c.id} : champ « ${champ} » manquant`)
  verifier(meta.eras.includes(c.era), `${c.id} : ère « ${c.era} » inconnue`)
  verifier(meta.domaines.includes(c.domain), `${c.id} : domaine « ${c.domain} » inconnu`)
  const [debut, fin] = c.era.split('-').map(Number)
  verifier(c.year >= debut && (c.year < fin || (fin === 2046 && c.year === 2046)), `${c.id} : ${c.year} hors de l'ère ${c.era}`)
  const q = c.quiz ?? {}
  verifier(Array.isArray(q.options) && q.options.length === 3, `${c.id} : le quiz doit avoir 3 choix`)
  verifier(Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index < 3, `${c.id} : answer_index invalide`)
  verifier(typeof c.projection_2046 === 'string', `${c.id} : projection 2046 manquante`)
}

for (const c of toutes) {
  verifier(c.rarity in RARETES, `${c.id} : rareté inconnue « ${c.rarity} »`)
  verifier(typeof c.secret_archive === 'string' && c.secret_archive.length > 20, `${c.id} : archive secrète manquante`)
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

// Les 5 cartes secrètes du cahier (§5), chacune avec son déclencheur.
const DECLENCHEURS = {
  sec_21: 'faille_temporelle',
  sec_22: 'bouton_serendipite',
  sec_23: 'coffre_lepine',
  sec_24: 'bourse_cygne_noir',
  sec_25: 'god_pack',
}
secretes.forEach((c, i) => {
  verifier(c.numero === `${21 + i}/20`, `${c.id} : numéro ${c.numero}, attendu ${21 + i}/20`)
  verifier(c.rarity === 'Anomalie Secrète', `${c.id} : doit être « Anomalie Secrète »`)
  verifier(c.declencheur === DECLENCHEURS[c.id], `${c.id} : déclencheur ${c.declencheur}, attendu ${DECLENCHEURS[c.id]}`)
  verifier(typeof c.indice === 'string', `${c.id} : indice manquant`)
})

// Le tirage pondéré exige au moins une carte de chaque rareté tirable par capsule.
for (const capsule of ['archives', 'horizon']) {
  for (const [rarete, { taux }] of Object.entries(RARETES)) {
    if (!taux) continue
    const n = inventions.filter((c) => c.capsule === capsule && c.rarity === rarete).length
    verifier(n > 0, `Capsule ${capsule} : aucune carte « ${rarete} »`)
  }
}

// Une salle par ère ; chaque salle doit avoir au moins 3 œuvres (quiz de 3 questions).
verifier(salles.length === meta.eras.length, 'Il faut une salle par ère du musée')
const vues = new Set()
for (const s of salles) {
  verifier(meta.eras.includes(s.era), `${s.id} : ère inconnue`)
  verifier(s.inventions.length >= meta.recompenses.quiz_questions, `${s.id} : moins de ${meta.recompenses.quiz_questions} œuvres pour le quiz`)
  for (const id of s.inventions) {
    const c = inventions.find((x) => x.id === id)
    verifier(c, `${s.id} : invention inconnue ${id}`)
    verifier(!c || (c.salle === s.id && c.era === s.era), `${id} : salle ou ère incohérente avec ${s.id}`)
    verifier(!vues.has(id), `${id} exposée dans plusieurs salles`)
    vues.add(id)
  }
}
verifier(vues.size === inventions.length, 'Toutes les inventions doivent être exposées dans une salle')

/* ---------------------------------------------- market_history.json --- */
const courbes = marche.indices
verifier(courbes.length >= 6 && courbes.length <= 8, `6 à 8 courbes attendues, ${courbes.length} trouvées`)
for (const c of courbes) {
  verifier(c.nom && c.vrai_nom && c.revelation, `${c.id} : nom anonyme, vrai nom ou révélation manquant`)
  verifier(inventions.some((x) => x.id === c.carte), `${c.id} : carte liée inconnue ${c.carte}`)
  verifier(c.points.length >= 24, `${c.id} : moins de 2 ans de données`)
  c.points.forEach(([mois, valeur], i) => {
    verifier(/^\d{4}-\d{2}$/.test(mois) && valeur > 0, `${c.id} : point invalide ${mois}`)
    if (i > 0) verifier(mois > c.points[i - 1][0], `${c.id} : mois non croissants autour de ${mois}`)
  })
  verifier(c.points[0][0] >= '2006-01' && c.points.at(-1)[0] <= '2026-12', `${c.id} : données hors de 2006–2026`)
}
verifier(new Set(courbes.map((c) => c.nom)).size === courbes.length, 'Deux courbes portent le même nom anonyme')

/* ------------------------------------------------ nova_history.json --- */
const [debut, fin] = nova.meta.periode
verifier(nova.annees.length === fin - debut + 1, 'Indice NOVA-40 : années manquantes')
nova.annees.forEach((a, i) => verifier(a.annee === debut + i && a.nova > 0, `NOVA-40 : année ${a.annee} invalide`))

if (erreurs.length) {
  console.error(`✗ ${erreurs.length} erreur(s) dans les données :\n  - ${erreurs.join('\n  - ')}`)
  process.exit(1)
}
console.log(
  `✓ Données valides : ${inventions.length} inventions (${salles.map((s) => s.inventions.length).join('/')} par salle), ` +
    `${secretes.length} secrètes, ${courbes.length} courbes boursières réelles, ${nova.annees.length} années NOVA-40.`,
)

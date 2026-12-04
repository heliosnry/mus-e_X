/**
 * Génère src/data/nova_history.json — indice fictif NOVA-40 (2006–2046) utilisé par Chronos.
 *
 * Les séries sont FICTIVES mais reproductibles : même graine → mêmes chiffres.
 * Chaque secteur suit une tendance annuelle + un bruit aléatoire + les chocs
 * des événements listés plus bas (krachs et envolées).
 *
 *   node scripts/generer-nova-history.mjs
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const GRAINE = 2046
const DEBUT = 2006
const FIN = 2046
const CHARNIERE = 2026 // à partir d'ici : projections

const SECTEURS = [
  { id: 'numerique', nom: 'Numérique & IA', couleur: '#38BDF8', tendance: 0.09, volatilite: 0.08 },
  { id: 'sante', nom: 'Santé & Biotech', couleur: '#10B981', tendance: 0.06, volatilite: 0.06 },
  { id: 'energie', nom: 'Énergie & Climat', couleur: '#F59E0B', tendance: 0.04, volatilite: 0.07 },
  { id: 'espace', nom: 'Espace & Matériaux', couleur: '#A78BFA', tendance: 0.05, volatilite: 0.09 },
]

// `chocs` : variation ajoutée à la tendance cette année-là, par secteur (« tous » = tous les secteurs).
const EVENEMENTS = [
  { annee: 2008, type: 'krach', titre: 'Crise des subprimes', chocs: { tous: -0.4 },
    description: "La faillite de Lehman Brothers fait plonger toutes les places financières." },
  { annee: 2009, type: 'envol', titre: 'Rebond et applications mobiles', chocs: { tous: 0.2, numerique: 0.15 },
    description: "Les marchés rebondissent ; les magasins d'applications font exploser le numérique." },
  { annee: 2011, type: 'krach', titre: 'Crise des dettes souveraines', chocs: { tous: -0.12 },
    description: "Les inquiétudes sur la zone euro pèsent sur tous les secteurs." },
  { annee: 2015, type: 'envol', titre: 'Le premier étage revient', chocs: { espace: 0.3 },
    description: "L'atterrissage d'une fusée réutilisable relance l'intérêt pour le spatial." },
  { annee: 2020, type: 'krach', titre: 'Pandémie de Covid-19', chocs: { tous: -0.18, sante: 0.45, numerique: 0.3 },
    description: "Krach éclair en mars, puis envolée de la santé (vaccins à ARNm) et du numérique (télétravail)." },
  { annee: 2022, type: 'krach', titre: 'Hausse des taux', chocs: { numerique: -0.35, espace: -0.25, energie: 0.2 },
    description: "L'inflation pousse les banques centrales à relever les taux : les valeurs de croissance chutent." },
  { annee: 2023, type: 'envol', titre: "Ruée vers l'IA générative", chocs: { numerique: 0.5 },
    description: "Les assistants conversationnels déclenchent une course mondiale aux puces et aux centres de données." },
  { annee: 2027, type: 'envol', titre: 'Batteries solides en vue', chocs: { energie: 0.3 },
    description: "Projection : les premières batteries solides sortent des laboratoires, le stockage s'envole." },
  { annee: 2031, type: 'krach', titre: 'Éclatement de la bulle quantique', chocs: { numerique: -0.45, tous: -0.1 },
    description: "Projection : les promesses du calcul quantique tardent, les investisseurs paniquent." },
  { annee: 2034, type: 'envol', titre: "L'étoile artificielle s'allume", chocs: { energie: 0.6 },
    description: "Projection : un prototype de fusion produit durablement plus d'énergie qu'il n'en consomme." },
  { annee: 2038, type: 'krach', titre: "Faille temporelle de l'An 2038", chocs: { tous: -0.3, numerique: -0.25 },
    description: "Projection : des horloges 32 bits oubliées repartent en 1901 et figent des systèmes bancaires." },
  { annee: 2043, type: 'envol', titre: 'Organes à la demande', chocs: { sante: 0.4 },
    description: "Projection : les premiers organes bio-imprimés sont greffés en routine." },
  { annee: 2046, type: 'envol', titre: 'Ouverture du Musée', chocs: { tous: 0.08 },
    description: "Projection : inauguration du Musée des Réussites de l'Humanité." },
]

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function mulberry32(graine) {
  let a = graine
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hasard = mulberry32(GRAINE)
const arrondi = (x) => Math.round(x * 10) / 10

const niveaux = Object.fromEntries(SECTEURS.map((s) => [s.id, 100]))
const annees = []

for (let annee = DEBUT; annee <= FIN; annee++) {
  if (annee > DEBUT) {
    const evt = EVENEMENTS.find((e) => e.annee === annee)
    for (const s of SECTEURS) {
      const bruit = (hasard() * 2 - 1) * s.volatilite
      const choc = (evt?.chocs.tous ?? 0) + (evt?.chocs[s.id] ?? 0)
      // Plancher à −60 % pour qu'aucun secteur ne disparaisse.
      const variation = Math.max(-0.6, s.tendance + bruit + choc)
      niveaux[s.id] *= 1 + variation
    }
  }
  const ligne = { annee, statut: annee < CHARNIERE ? 'historique' : 'projection' }
  for (const s of SECTEURS) ligne[s.id] = arrondi(niveaux[s.id])
  // Indice global = moyenne équipondérée des quatre secteurs.
  ligne.nova = arrondi(SECTEURS.reduce((acc, s) => acc + niveaux[s.id], 0) / SECTEURS.length)
  annees.push(ligne)
}

const sortie = {
  meta: {
    version: 1,
    titre: "Bourse de l'Innovation",
    base: `100 = clôture ${DEBUT}`,
    periode: [DEBUT, FIN],
    annee_charniere: CHARNIERE,
    avertissement:
      "Indices fictifs inspirés d'événements réels jusqu'en 2025, puis projections. Aucune valeur n'est une donnée de marché réelle.",
    genere_par: 'scripts/generer-nova-history.mjs',
    graine: GRAINE,
  },
  indices: [
    { id: 'nova', nom: 'Indice NOVA-40', couleur: '#F8FAFC', description: 'Moyenne équipondérée des quatre secteurs.' },
    ...SECTEURS.map(({ id, nom, couleur }) => ({ id, nom, couleur })),
  ],
  annees,
  evenements: EVENEMENTS.map(({ chocs, ...e }) => ({
    ...e,
    statut: e.annee < CHARNIERE ? 'historique' : 'projection',
    secteurs: Object.keys(chocs),
  })),
}

const cible = fileURLToPath(new URL('../src/data/nova_history.json', import.meta.url))
writeFileSync(cible, JSON.stringify(sortie, null, 2) + '\n')
console.log(`nova_history.json : ${annees.length} années, ${EVENEMENTS.length} événements.`)

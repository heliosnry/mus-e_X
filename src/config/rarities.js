// Niveaux de rareté TCG — cahier des charges §1.B
// `classe` relie chaque rareté à son traitement visuel dans components.css.
// `taux` servira au tirage pondéré des Capsules (étape 4).
export const RARETES = {
  'Standard': { classe: 'standard', taux: 0.6, couleur: '#94A3B8', effet: "Cadre acier mat, fiche d'archive technique sobre" },
  'Brevet Lépine': { classe: 'lepine', taux: 0.25, couleur: '#D97706', effet: 'Cadre cuivre chaud + sceau « Certifié Lépine »' },
  'Hasard Heureux': { classe: 'hasard', taux: 0.1, couleur: '#10B981', effet: 'Cadre émeraude + reflet diagonal périodique' },
  'Holographique 2046': { classe: 'holo', taux: 0.05, couleur: '#38BDF8', effet: 'Prisme arc-en-ciel interactif au survol' },
  'Anomalie Secrète': { classe: 'anomalie', taux: null, couleur: '#F0ABFC', effet: 'Cadre glitch néon, cartes 21/20 à 25/20' },
}

export const PALETTE = [
  { nom: 'Obsidienne Abyssale', hex: '#0B0F17', role: 'Fond principal', usage: 'Arrière-plan du musée nocturne et du salon de jeu.' },
  { nom: 'Ardoise Technique', hex: '#131B2E', role: 'Surfaces UI', usage: 'Panneaux vitrés dépolis et grilles blueprint.' },
  { nom: 'Émeraude Sérendipité', hex: '#10B981', role: 'Casino & Hasard', usage: 'Roulette, cases spéciales, gains, rareté Hasard Heureux.' },
  { nom: 'Or Lépine', hex: '#F59E0B', role: 'Monnaie & Prestige', usage: "Jetons Éclats de Mémoire, sceaux officiels, jackpots." },
  { nom: 'Cyan Holographique', hex: '#38BDF8', role: 'IA & Futur 2046', usage: "IA Chronos, schémas techniques, courbes boursières." },
]

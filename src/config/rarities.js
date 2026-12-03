// Niveaux de rareté TCG — taux du cahier des charges §2.
// DA « CGI × iGaming » : cadre et lueur propres à chaque rareté (voir components.css).
// `classe` relie chaque rareté à son traitement visuel ; `couleur` sert aux libellés.
export const RARETES = {
  'Standard': { classe: 'standard', taux: 0.6, couleur: '#A3A8BC', effet: 'Cadre acier, fiche d’archive technique sobre' },
  'Brevet Lépine': { classe: 'lepine', taux: 0.25, couleur: '#F5B041', effet: 'Cadre or ambré et tampon « Certifié Lépine »' },
  'Hasard Heureux': { classe: 'hasard', taux: 0.1, couleur: '#8B6CF0', effet: 'Cadre violet CGI, reflet diagonal toutes les 3 secondes' },
  'Holographique 2046': { classe: 'holo', taux: 0.05, couleur: '#FF4D64', effet: 'Cadre dégradé rouge → prune, prisme qui suit le curseur' },
  'Anomalie Secrète': { classe: 'anomalie', taux: null, couleur: '#E31937', effet: 'Cadre néon rouge glitch, cartes 21/20 à 25/20' },
}

// Palette officielle (docs/direction-artistique.md), affichée sur la page Charte.
export const PALETTE = [
  { nom: 'Dark Slate CGI', hex: '#0E1018', role: 'Fond principal', usage: 'Arrière-plan, avec de subtiles lueurs violettes radiales.' },
  { nom: 'Surface Nuit', hex: '#171A26', role: 'Cartes & conteneurs', usage: 'Blocs structurés, bordure fine rgba(255,255,255,0.08).' },
  { nom: 'Rouge CGI', hex: '#E31937', role: 'Action', usage: 'Boutons primaires, badges LIVE, alertes et krachs.' },
  { nom: 'Prune CGI', hex: '#6E2585', role: 'Dégradé signature', usage: 'Fin du dégradé rouge → prune des actions principales.' },
  { nom: 'Violet CGI', hex: '#5236AB', role: 'Secondaire', usage: 'Boutons secondaires translucides, transformation numérique.' },
  { nom: 'Or ambré', hex: '#F5B041', role: 'Jackpot & VIP', usage: 'Éclats de Mémoire, gains, statuts VIP et récompenses.' },
]

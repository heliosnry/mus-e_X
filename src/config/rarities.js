// Niveaux de rareté TCG — taux du cahier des charges §2.
// DA « Galerie & Maison » : les raretés se distinguent par le cadre et la typographie, pas par des couleurs vives.
// `classe` relie chaque rareté à son traitement visuel dans components.css ; `couleur` sert aux libellés.
export const RARETES = {
  'Standard': { classe: 'standard', taux: 0.6, couleur: '#6E6D6A', effet: 'Filet Lin Doux, fiche d’archive sobre' },
  'Brevet Lépine': { classe: 'lepine', taux: 0.25, couleur: '#9A8468', effet: 'Filet Laiton Brossé et mention « Certifié Lépine »' },
  'Hasard Heureux': { classe: 'hasard', taux: 0.1, couleur: '#9A8468', effet: 'Double filet Laiton, reflet lent toutes les quelques secondes' },
  'Holographique 2046': { classe: 'holo', taux: 0.05, couleur: '#121212', effet: 'Filet Laiton et lueur nacrée qui suit le curseur' },
  'Anomalie Secrète': { classe: 'anomalie', taux: null, couleur: '#121212', effet: 'Carte inversée Encre Charbon, cartes 21/20 à 25/20' },
}

// Palette officielle (docs/direction-artistique.md), affichée sur la page Charte.
export const PALETTE = [
  { nom: 'Albâtre Galerie', hex: '#F9F8F6', role: 'Fond principal', usage: 'Arrière-plan global de toutes les pages.' },
  { nom: 'Pierre Claire', hex: '#F1EFEA', role: 'Fond secondaire', usage: 'Sections alternées, encadrés éditoriaux, pied de page.' },
  { nom: 'Encre Charbon', hex: '#121212', role: 'Texte & actions', usage: 'Titres, textes courants, boutons principaux, filets forts.' },
  { nom: 'Gris Minéral', hex: '#6E6D6A', role: 'Texte secondaire', usage: 'Légendes, dates, métadonnées, sur-titres.' },
  { nom: 'Lin Doux', hex: '#E2E0D8', role: 'Filets & bordures', usage: 'Lignes de séparation de 1px, bordures de tableaux.' },
  { nom: 'Laiton Brossé', hex: '#9A8468', role: 'Accent unique', usage: 'Numérotation éditoriale, états actifs, gains, soulignements.' },
]

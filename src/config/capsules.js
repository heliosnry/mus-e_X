// Capsules temporelles TCG — cahier des charges §1.B
// `prix` en Éclats (null = ne s'achète pas : gagnée au casino).
// `taux` : probabilité de chaque rareté à l'ouverture (somme = 1). Absent → taux par défaut de rarities.js.
export const CAPSULES = {
  archives: { nom: 'Capsule Archives', periode: '2006–2026', prix: 100, pool: ['archives'] },
  horizon: { nom: 'Capsule Horizon', periode: '2026–2046', prix: 150, pool: ['horizon'] },
  serendipite: {
    nom: 'Capsule Sérendipité',
    periode: 'Exclusive casino',
    prix: null,
    pool: ['archives', 'horizon'],
    // Capsule de prestige : les raretés hautes sortent bien plus souvent.
    taux: { 'Standard': 0.2, 'Brevet Lépine': 0.35, 'Hasard Heureux': 0.3, 'Holographique 2046': 0.15 },
  },
}

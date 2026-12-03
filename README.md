# Le Salon de la Sérendipité & TCG

Nuit de l'Informatique — Musée des Réussites de l'Humanité (2006–2046).
Direction artistique « Néo-Sérendipité 2046 ».

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production dans dist/
npm run check:data   # vérifie la cohérence des données statiques
npm run data:market  # régénère market_history.json (déterministe)
```

## Données statiques (étape 2)

- `src/data/museum_data.json` : 4 salles (avec quiz), 20 inventions `01/20`–`20/20`
  (Capsule Archives 2006–2025 = faits historiques, Capsule Horizon 2026–2046 = projections fictives)
  et 5 cartes secrètes `21/20`–`25/20`, chacune liée à un déclencheur (404, coffre Lépine, roulette, bourse, Chronos).
  Chaque capsule contient 4 Standard, 3 Brevet Lépine, 2 Hasard Heureux et 1 Holographique 2046.
- `src/data/market_history.json` : indice NOVA-40 et 4 secteurs, de 2006 à 2046 (base 100), plus les krachs et envolées.
  Fichier **généré** par `scripts/generer-market-history.mjs` : ne pas l'éditer à la main.
- `src/data/index.js` : seul point d'accès aux données pour les composants (`getCarte`, `getSalle`, `cartesDeCapsule`…).

## Musée et banque d'Éclats (étape 3)

- Routes : `/musee` (hall et progression), `/musee/salle/:salleId` (5 œuvres + quiz), `/musee/:id` (fiche ;
  `#archives` ouvre directement l'archive secrète). Les cartes secrètes `sec_*` affichent une « archive scellée ».
- Lire une fiche : **+20 Éclats** une seule fois, et l'archive secrète s'ouvre.
  Quiz de salle sans faute : **+100 Éclats** une seule fois (on peut rejouer).
- `src/banque/etat.js` : logique pure (réducteur) et sauvegarde dans `localStorage`
  (clé `salon-serendipite:banque:v1`). Le solde ne peut jamais devenir négatif.
- `src/banque/BanqueProvider.jsx` + `useBanque()` (`src/banque/contexte.js`) : `solde`, `lire`, `reussirQuiz`,
  `crediter`, `debiter` (renvoie `false` si le solde est insuffisant, pour la boutique de l'étape 4), `reinitialiser`.
- Pour repartir de zéro : dans la console du navigateur, `localStorage.removeItem('salon-serendipite:banque:v1')`.

## Structure

```
src/
  styles/
    tokens.css       ← palette, typos, rayons, ombres (source unique de la DA)
    base.css         ← reset, typographie, utilitaires .verre / .blueprint
    components.css   ← boutons, en-tête, jeton, capsules, 5 raretés de cartes
    pages.css        ← mises en page
  config/rarities.js ← raretés (taux, classes CSS) + palette
  components/
    Layout.jsx       ← en-tête, navigation, solde d'Éclats, pied de page
    EclatToken.jsx   ← jeton « Éclat de Mémoire » (SVG)
    Capsule.jsx      ← Capsules Archives / Horizon / Sérendipité
    TcgCard.jsx      ← carte TCG 2.5:3.5 (reflet holo au survol)
  pages/
    Accueil.jsx, Charte.jsx (/charte), AVenir.jsx (pages des étapes suivantes)
public/
  _redirects         ← routes SPA sur Netlify
vercel.json          ← routes SPA sur Vercel
```

## Feuille de route

- [x] 1. Initialiser le projet et intégrer la DA
- [x] 2. Données statiques (`museum_data.json`, `market_history.json`)
- [x] 3. Musée + banque d'Éclats (localStorage)
- [ ] 4. Boutique, Capsules, Album TCG
- [ ] 5. Roulette Temporelle + Bourse de l'Innovation
- [ ] 6. IA « Chronos »
- [ ] 7. Bonus casino & cartes secrètes
- [ ] 8. Mode jury, accessibilité, déploiement

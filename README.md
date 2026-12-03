# Le Salon de la Sérendipité & TCG

Nuit de l'Informatique — Musée des Réussites de l'Humanité (2006–2046).
Direction artistique « Néo-Sérendipité 2046 ».

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production dans dist/
```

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
- [ ] 2. Données statiques (`museum_data.json`, `market_history.json`)
- [ ] 3. Musée + banque d'Éclats (localStorage)
- [ ] 4. Boutique, Capsules, Album TCG
- [ ] 5. Roulette Temporelle + Bourse de l'Innovation
- [ ] 6. IA « Chronos »
- [ ] 7. Bonus casino & cartes secrètes
- [ ] 8. Mode jury, accessibilité, déploiement

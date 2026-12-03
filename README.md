# Le Salon de la Sérendipité & TCG

Nuit de l'Informatique — Musée des Réussites de l'Humanité (2006–2046).
Direction artistique « CGI × iGaming » : voir [`docs/direction-artistique.md`](docs/direction-artistique.md).

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production dans dist/
npm run check:data   # vérifie la cohérence des données statiques
npm run data:nova    # régénère nova_history.json (indice fictif, déterministe)
npm run check:casino # simule les jeux et affiche leur taux de redistribution
npm run check:chronos # vérifie que Chronos comprend les questions types
```

## Données statiques

Le cahier des charges complet est dans [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md).

- `src/data/museum_data.json` : format unifié du cahier (`id`, `title`, `year`, `era`, `domain`, `rarity`, `stats`,
  `public_summary`, `secret_archive`, `quiz` à 3 choix) + `projection_2046`, `origine`, `description`.
  20 inventions `01/20`–`20/20` (2006–2025 = faits historiques, 2026–2046 = projections), 4 salles = 4 ères
  (2006-2016, 2016-2026, 2026-2036, 2036-2046) et 5 cartes secrètes `21/20`–`25/20` avec leur déclencheur du cahier.
- `src/data/market_history.json` : **vraies** courbes boursières mensuelles 2006–2026 (NVIDIA, Moderna, First Solar,
  Apple, Tesla, Bitcoin, Nasdaq, Illumina), anonymisées en indices du musée, avec le texte que Chronos révèle en fin de
  partie. Exporté **une seule fois** par `scripts/exporter_market_history.py` (yfinance) ; le site ne se connecte jamais à
  Yahoo Finance.
- `src/data/nova_history.json` : indice fictif NOVA-40 (2006–2046), utilisé par Chronos pour raconter chaque année.
  Généré par `npm run data:nova`.
- `src/data/index.js` : seul point d'accès aux données pour les composants.

Pour réexporter les courbes : `pip install yfinance` puis `python scripts/exporter_market_history.py`.

## Banque, TCG et casino

Tous les réglages (départ, bonus, prix, gains, probabilités) sont dans `src/config/casino.js` et `src/config/capsules.js`.
`npm run check:casino` simule 200 000 parties par jeu et affiche le taux de redistribution (sous 100 % : la maison gagne).

- **Banque** (`src/banque/`) : 300 Éclats de bienvenue, bonus quotidien de 200 Éclats, sauvegarde `localStorage`
  (clé `salon-serendipite:banque:v2`), synchronisée entre onglets. Le solde ne peut jamais devenir négatif.
  Pour repartir de zéro : `localStorage.removeItem('salon-serendipite:banque:v2')` dans la console.
- **TCG** : `/boutique` (Capsule Archives 100, Horizon 150, Sérendipité gagnée au casino). Ouverture en plein écran :
  la capsule tremble, éclate (flash + particules aux couleurs de la rareté, rayons pour les cartes rares) puis la carte se retourne ;
  `/album` (20 cartes + 5 anomalies secrètes, recyclage des doublons à 25 Éclats).
- **Mines des brevets** (`/salon/mines`) : grille de 25 brevets, multiplicateur juste à 97 % (`src/casino/mines.js`).
- **Progression** (`src/config/progression.js`) : missions du jour (Salon, Profil), succès et avatars (`/profil`),
  bonus de collection (Album), Atelier de fusion 3 doublons → rareté supérieure (`/atelier`).
- **Les coulisses du hasard** (`/coulisses`) : taux de redistribution simulés dans le navigateur, loi des grands nombres,
  message « jeu responsable ».
- **Mode Inspecteur** (`?jury=1` ou lien en pied de page) : +1 000 Éclats, carte secrète garantie au prochain tirage de la
  machine, album rempli, cartes secrètes révélées, réinitialisation.
- **Son** (`src/son/sons.js`) : synthétiseur Web Audio, coupé par défaut, bouton Son / Muet dans l'en-tête.
- **Jeux de cartes contre Chronos** : Bataille de Brevets (`/salon/brevets`, poker à 3 cartes avec bluff) et
  21 Gigawatts (`/salon/gigawatts`, blackjack). Moteur dans `src/casino/cartes.js`, répliques dans `src/casino/repliques.js`.
- **Casino** (`/salon`) : Roulette Temporelle à 15 cases avec bille (`/salon/roulette`), Bourse de l'Innovation (`/salon/bourse`)
  et machine à sous (`/salon/machine`). À la Bourse, le cours suit une marche aléatoire (hausses ET baisses, tendance
  haussière) et un krach peut tomber à chaque pas de cotation : plus on attend, plus le risque grandit.
- **Bonus cachés** : la machine à sous se cache aussi sur toute URL inexistante (page 404), Coffre du Concours Lépine (7 clics rapides sur le logo).
- **Cartes secrètes** : 21/20 = deux sabliers ⌛ à la machine à sous · 22/20 = Coffre Lépine · 23/20 = la bille s'arrête sur ★ ·
  24/20 = encaisser à ×7.77 à la Bourse · 25/20 = demander à Chronos « Qui es-tu vraiment ? ».
- La logique des jeux est pure (`src/casino/moteur.js`) : testable sans navigateur.

## IA « Chronos »

Bouton « Demander à Chronos » en bas à droite de toutes les pages. Chronos fonctionne **sans IA externe**
(pas de clé d'API, pas de coût, marche hors ligne) : `src/chronos/cerveau.js` reconnaît le sujet de la question par
mots-clés (`src/chronos/connaissances.js`) et compose la réponse à partir des fiches, de l'historique boursier, des
règles des jeux et de la partie du joueur (solde, album, bonus). Il corrige les fautes de frappe
(`src/chronos/texte.js`, distance de Levenshtein), se souvient du dernier sujet (« qui l'a inventé ? », « et l'année
suivante ? »), répond aux listes, thèmes, records, définitions et à la petite conversation, et propose des questions
adaptées à chaque réponse. L'anecdote secrète d'une invention n'est racontée qu'à qui possède sa carte.
`npm run check:chronos` vérifie 70 questions types, dont des conversations enchaînées.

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
- [x] 3. Banque d'Éclats (localStorage, bonus quotidien)
- [x] 4. Boutique, Capsules, Album TCG
- [x] 5. Roulette Temporelle + Bourse de l'Innovation
- [x] 7. Bonus casino & cartes secrètes (machine à sous 404, Coffre Lépine)
- [ ] Musée (salles, fiches, quiz)
- [x] 6. IA « Chronos » (guide local, carte secrète 25/20)
- [ ] 8. Mode jury, accessibilité, déploiement

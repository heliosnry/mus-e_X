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
  + `horizon` et `galerie`. 20 inventions `01/20`–`20/20` réparties en deux galeries (`meta.galeries`) :
  Galerie I = 10 innovations réelles (du smartphone en 2007 aux interfaces cerveau-machine en 2024), Galerie II =
  10 innovations prospectives (des batteries solides vers 2028 à la fusion vers 2046). Les 4 `salles` (ères) restent
  pour les collections de l'Album. 5 cartes secrètes `21/20`–`25/20` avec leur déclencheur du cahier.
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

## Musée 3D (page d'accueil `/`)

Un seul étage en Three.js (`src/musee3d/`), chargé à la demande. On arrive devant la porte monumentale, on glisse
vers le bas pour entrer, puis on se déplace librement.

- **Navigation** : clic au sol pour marcher, glisser pour regarder, ZQSD / flèches, molette, pavé tactile sur mobile,
  clic sur un tableau pour se placer devant. `M` ouvre le **plan** (position en direct, liste des 20 œuvres, voyage
  vers un tableau). Une cloison centrale sépare la Galerie I (réelle) de la Galerie II (prospective).
- **Tableaux = cartes** : chaque invention est un tableau peint en SVG (`src/oeuvres/illustrations.js`, tons chauds
  pour la Galerie I, froids pour la II). La même illustration sert de texture 3D et d'image de la carte TCG ;
  « Voir le tableau » sur une carte de l'Album mène à `/?oeuvre=inv_xx`.
- **Cartel** : description, « Et en 2046 ? », carte TCG (grisée si elle n'est pas dans l'album). Si la carte est
  possédée, l'**archive secrète** du conservateur s'affiche ; sinon elle reste scellée.
- **20 mini-jeux pop culture** (`src/musee3d/jeux/`), un par tableau : Serpent de poche (jeu du
  serpent), Ruée vers le bloc (minage), Chat ou pas chat ? (Silicon Valley / ImageNet), Opération Gattaca, The Falcon
  has landed (atterrissage de fusée), Réplique culte (Star Wars, Toy Story…), Simon ARN, Utilise la Force (Star Wars),
  Test de Voight-Kampff (Blade Runner), Cartes de Schrödinger (memory), 1,21 gigawatt (Retour vers le futur), Combler l'ADN
  (Jurassic Park), Plus que ce qu'on voit (Transformers, pliage de protéine), Le réacteur de Tony (Iron Man),
  Je suis désolé, Dave (2001, l'Odyssée de l'espace), Pilule rouge, pilule bleue (Matrix), WALL-E aspire le ciel,
  Facteur auto-guérisseur (Wolverine), Amarrage (Interstellar), Multipass cellulaire (Le Cinquième Élément).
- **Gains d'Éclats** : lire un cartel +20 (une fois par œuvre) ; première victoire à un défi +80 **et la carte du
  tableau entre dans l'album** ; revanche +15. **Quiz de galerie** : débloqué quand les 10 cartels d'une galerie sont
  lus, 3 questions tirées au hasard, +100 pour un sans-faute (une fois par galerie).
- Progression sauvegardée dans `localStorage` (clé `salon-serendipite:musee:v1` : cartels lus, défis gagnés, quiz).

## IA « Chronos »

Bouton « Demander à Chronos » en bas à droite de toutes les pages. Chronos fonctionne **sans IA externe**
(pas de clé d'API, pas de coût, marche hors ligne) : `src/chronos/cerveau.js` reconnaît le sujet de la question par
mots-clés (`src/chronos/connaissances.js`) et compose la réponse à partir des fiches, de l'historique boursier, des
règles des jeux et de la partie du joueur (solde, album, bonus). Il corrige les fautes de frappe
(`src/chronos/texte.js`, distance de Levenshtein), se souvient du dernier sujet (« qui l'a inventé ? », « et l'année
suivante ? »), répond aux listes, thèmes, records, définitions et à la petite conversation, et propose des questions
adaptées à chaque réponse. L'anecdote secrète d'une invention n'est racontée qu'à qui possède sa carte.
`npm run check:chronos` vérifie 79 questions types, dont des conversations enchaînées.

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
    Musee3D.jsx      ← accueil : musée 3D, cartels, quiz, plan, fenêtre des mini-jeux
    Charte.jsx, Album, Boutique, Salon…
  musee3d/
    scene.js         ← scène Three.js (déplacements, collisions, clic sur les tableaux)
    salle.js, textures.js ← architecture de la galerie, cartels et titres peints
    jeux/            ← 20 mini-jeux (arcade.jsx, enigmes.jsx, nouveaux.jsx) et gains (index.js)
  oeuvres/illustrations.js ← tableaux SVG des 20 inventions
  banque/, casino/, chronos/, config/, data/, son/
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
- [x] 6. IA « Chronos » (guide local, carte secrète 25/20)
- [x] Musée 3D : un étage, deux galeries, 20 tableaux = cartes, cartels, archives secrètes, quiz de galerie
- [x] 20 mini-jeux pop culture (un par tableau) et gains d'Éclats dans le musée
- [x] Mode Inspecteur (jury)
- [ ] Déploiement (Vercel)
- [ ] Tests sur mobile et accessibilité au clavier dans la 3D
- [ ] Chronos dans le musée (questions sur le tableau devant soi)

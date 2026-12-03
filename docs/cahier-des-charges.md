# Cahier des charges — Le Salon de la Sérendipité & TCG

Document de référence du projet (Nuit de l'Informatique). Retranscrit tel que fourni ; les choix d'implémentation
qui s'en écartent sont listés à la fin, dans « Écarts assumés ».

## 1. Présentation générale & boucle de gameplay

Le projet fusionne le **Musée des Réussites de l'Humanité (2006–2046)** et **Le Salon de la Sérendipité** autour
d'une économie fermée sans aucun argent réel, reposant sur la monnaie virtuelle des **Éclats de Mémoire** et un
système de cartes à collectionner (**Capsules TCG**).

- **Exploration & quiz au Musée (gain de pièces)** : consulter la fiche d'une invention rapporte **+20 Éclats**
  (une seule fois par œuvre). Réussir le mini-quiz d'une salle (3 questions) rapporte **+100 Éclats**.
  Règle stricte : aucune carte TCG n'est distribuée directement dans les salles du musée.
- **Salon de la Sérendipité & Boutique (multiplication & loot)** : le visiteur utilise ses Éclats soit pour acheter
  des Capsules standard en boutique, soit pour miser à la Roulette Temporelle et à la Bourse de l'Innovation afin de
  multiplier ses pièces ou décrocher des Capsules Sérendipité exclusives.
- **Ouverture des Capsules & collection TCG** : chaque Capsule contient **3 cartes** correspondant aux inventions du
  musée (catalogue officiel 01/20 à 20/20, plus 5 cartes secrètes 21/20 à 25/20).
- **Retour vers le Musée (valeur ajoutée pédagogique)** : posséder la carte d'une invention débloque sur sa page du
  musée un onglet exclusif **« Archives Secrètes & Projection 2046 »** (anecdote inédite sur le hasard de sa
  découverte, schéma technique et bonus de progression).

## 2. Direction artistique (« Néo-Sérendipité 2046 »)

L'identité visuelle croise l'esthétique lumineuse d'un musée des sciences futuriste, l'ambiance feutrée d'un salon
privé et les schémas techniques du Concours Lépine.

### Palette chromatique (variables CSS)

| Rôle visuel | Nom | Hex | Usage |
|---|---|---|---|
| Fond principal | Obsidienne Abyssale | `#0B0F17` | Arrière-plan général du musée nocturne et du salon de jeu |
| Surfaces & cartes UI | Ardoise Technique | `#131B2E` | Conteneurs en verre dépoli (`backdrop-filter: blur(12px)`) et grilles blueprint |
| Accent casino & hasard | Émeraude Sérendipité | `#10B981` | Tapis de roulette, cases spéciales, gains et rareté Hasard Heureux |
| Accent monnaie & prestige | Or Lépine | `#F59E0B` | Éclats de Mémoire (jetons), bordures de prestige et jackpots |
| Accent futur & IA | Cyan Holographique | `#38BDF8` | Interface de l'IA Chronos, schémas techniques (2026–2046) et courbes boursières |
| Alerte & krach | Rouge Surchauffe | `#EF4444` | Krach historique en bourse et case Amnésie de la roulette |

### Typographie & éléments visuels

- **Polices** : Space Grotesk (titres et plaques d'exposition), Plus Jakarta Sans (textes et descriptions),
  JetBrains Mono (années, multiplicateurs boursiers, compteurs et numéros de série).
- **La monnaie (Éclats de Mémoire)** : jeton de casino octogonal en laiton brossé (`#F59E0B`) serti d'un noyau
  lumineux cyan (`#38BDF8`) gravé d'une ampoule stylisée.
- **Les Capsules TCG (3 modèles)** :
  - Capsule Archives (2006–2026) — **120 Éclats** : cylindre en acier brossé, lueur cyan blueprint (`#38BDF8`).
  - Capsule Horizon (2026–2046) — **250 Éclats** : cylindre en titane noir, lueur plasma violet (`#A855F7`).
  - Capsule Sérendipité — **non achetable** : cylindre en or massif, lueur émeraude (`#10B981`) et sceau Concours
    Lépine, gagnée uniquement via les jeux du casino.

### Les 5 niveaux de rareté des cartes (ratio 2.5 : 3.5)

| Rareté | Taux de drop | Traitement visuel & effets CSS |
|---|---|---|
| 1. Standard | 60 % | Cadre acier mat (`#94A3B8`), rendu fiche d'archive blueprint sobre |
| 2. Brevet Lépine | 25 % | Cadre cuivre chaud (`#D97706`), tampon officiel « Certifié Lépine » en filigrane doré |
| 3. Hasard Heureux | 10 % | Cadre émeraude (`#10B981`), reflet diagonal lumineux traversant la carte toutes les 3 secondes |
| 4. Holographique 2046 | 5 % | Cadre or & cyan, reflet prisme arc-en-ciel interactif suivant le curseur (`mousemove` + `mix-blend-mode: color-dodge`) |
| 5. Anomalie Secrète | 0,5 % à 2 % (hors boutique) | Numérotées 21/20 à 25/20. Cadre obsidienne & néon glitch, inclinaison 3D au survol, invisibles dans l'album tant qu'elles ne sont pas découvertes |

## 3. Spécifications des jeux du Salon de la Sérendipité

### A. La Roulette Temporelle

- **Plateau** : 15 cases réparties entre les 4 décennies du musée (2006–2016, 2016–2026, 2026–2036, 2036–2046),
  2 cases vertes « Sérendipité » et 1 case rouge « Amnésie ».
- **Mécaniques** :
  - miser sur la bonne décennie multiplie la mise par 2 ;
  - tomber sur une case verte Sérendipité octroie immédiatement une Capsule Sérendipité gratuite ;
  - tomber sur la case rouge Amnésie déclenche une question flash posée par l'IA sur une exposition déjà visitée ;
    une bonne réponse rembourse 50 % de la mise.

### B. La Bourse de l'Innovation (yFinance historique)

- **Principe** : mini-jeu de type Crash / Cash-out basé sur de vraies courbes boursières mensuelles (2006–2026)
  pré-exportées via yFinance dans un fichier JSON statique et anonymisées sous des noms d'indices du musée
  (ex. Fonds Calcul & Semi-conducteurs, Indice Biotechnologie ARN, Fonds Énergie Solaire).
- **Déroulement** :
  1. le joueur choisit un indice anonyme et mise ses Éclats ;
  2. la courbe historique se trace en accéléré sur un `<canvas>` et fait évoluer le multiplicateur en temps réel ;
  3. le joueur doit cliquer sur « Encaisser » avant qu'un krach historique (ex. crise de 2008 ou éclatement d'une
     bulle sectorielle) ne fasse chuter la courbe ;
  4. à la fin de la manche, l'IA dévoile la véritable entreprise ou le secteur derrière la courbe.

## 4. Composante intelligence artificielle (« Chronos »)

L'agent IA Chronos remplit trois fonctions directement intégrées à la progression du joueur :

- **Révélateur & analyste boursier** : à l'issue de chaque partie de Bourse de l'Innovation, Chronos révèle
  l'identité réelle derrière la courbe yFinance (ex. Moderna 2018–2022) et explique en 2 phrases l'innovation
  technologique ou médicale à l'origine de cette variation.
- **Générateur de quiz de sauvetage** : dès que le solde d'un joueur tombe à 0 Éclat, Chronos génère dynamiquement
  une question personnalisée portant uniquement sur les salles du musée qu'il a déjà visitées, lui permettant de
  regagner +50 Éclats sans jamais rester bloqué.
- **Conseiller de probabilités** : dans la boutique de Capsules, Chronos analyse l'album du joueur en temps réel et
  indique quelle Capsule maximise mathématiquement ses chances d'obtenir une carte manquante (avec un jeu de réponses
  locales de secours si le quota API est atteint).

## 5. Chasse aux bonus casino & cartes secrètes

Pour accumuler les points bonus liés aux références casino tout en récompensant l'exploration, 5 mécaniques cachées
permettent de débloquer les cartes secrètes 21/20 à 25/20 ainsi que des avatars thématisés :

| Référence casino | Déclencheur | Probabilité | Récompense secrète |
|---|---|---|---|
| Page 404 « Faille Temporelle » | Mini-machine à sous à 3 rouleaux sur toute URL inexistante (téléporte vers une œuvre aléatoire) | 1,5 % (7-7-7) | Carte 21/20 — Le Bug de l'An 2038 |
| Bouton « Sérendipité » | Dé/jeton dans la barre de navigation envoyant vers une exposition aléatoire non visitée | 1 % | Carte 22/20 — Le Hasard de la Pénicilline |
| Coffre Concours Lépine | Cliquer 7 fois sur le logo du musée (ou taper LEPINE) ouvre une roulette clandestine (1 essai/session) | 2 % | Carte 23/20 — Le Mouvement Perpétuel |
| Le « Cygne Noir » (Bourse) | Encaisser moins de 0,15 seconde avant un krach historique (ou sur ×7.77) | Réflexe | Carte 24/20 — Le Cygne Noir de 2008 (+5 % gains bourse) |
| God Pack (Capsules) | Ouverture d'une Capsule standard en boutique | 0,5 % | 3 cartes Holographiques + 25/20 — L'Inventeur de 2046 |

- **Design sonore** : synthétiseur léger via l'API Web Audio (tintement de jetons, tic-tac de roulette, ouverture de
  capsule) avec bouton Mute accessible.
- **Mode Jury (`?jury=1`)** : passer le paramètre `?jury=1` dans l'URL (ou cliquer sur le bouton discret « Mode
  Inspecteur » en pied de page) crédite automatiquement 1 000 Éclats et force les probabilités secrètes à 100 % sur
  le prochain tirage afin de faciliter l'évaluation par le jury.

## 6. Architecture technique & modèle de données

- **Architecture** : application frontend autonome (React/Vite ou HTML/CSS/JS modulaire) déployée en ligne sur
  Vercel, Netlify ou GitHub Pages pour garantir l'accès immédiat en démonstration sans dépendance critique.
- **Persistance locale** : `localStorage` stockant le solde d'Éclats, les IDs des œuvres consultées, les quiz
  validés, les cartes possédées et l'état du Mode Jury.
- **Données boursières (`market_history.json`)** : générées en amont par un script Python yfinance (zéro risque de
  latence ou de blocage réseau pendant la soutenance).
- **Structure JSON unifiée (`museum_data.json`)** :

```json
{
  "id": "inv_04",
  "title": "Ciseaux Génétiques CRISPR-Cas9",
  "year": 2012,
  "era": "2006-2016",
  "domain": "Santé & Vivant",
  "rarity": "Brevet Lépine",
  "stats": { "impact": 96, "serendipity": 78 },
  "public_summary": "Outil moléculaire permettant de modifier l'ADN avec une précision inédite.",
  "secret_archive": "Débloqué par la carte : À l'origine, il s'agit d'un mécanisme de défense bactérien contre les virus découvert en étudiant des ferments lactiques.",
  "quiz": {
    "question": "Quel organisme a inspiré la découverte du système CRISPR-Cas9 ?",
    "options": ["Les bactéries", "Les tardigrades", "Les champignons"],
    "answer_index": 0
  }
}
```

## 7. Feuille de route de réalisation (8 étapes)

1. **Initialiser le projet et intégrer la direction artistique (30 min)** — monter le dépôt Git et l'application
   frontend autonome ; configurer les variables CSS de la palette et importer les trois polices.
2. **Préparer les deux fichiers de données statiques (45 min)** — rédiger `museum_data.json` avec 15 à 20 œuvres
   réparties entre 2006 et 2046 (résumé, quiz à 3 choix, rareté, statistiques et archive secrète) ; exécuter une
   seule fois le script Python yfinance pour exporter `market_history.json` (6 à 8 courbes historiques mensuelles
   2006–2026 anonymisées).
3. **Coder le Musée et la banque d'Éclats de Mémoire (1 h 30)** — store `localStorage` (solde, visites, quiz,
   collection) ; salles créditant +20 Éclats à la lecture d'une fiche et +100 Éclats par quiz réussi ; onglet
   « Archives Secrètes & Projection 2046 » débloqué uniquement lorsque la carte correspondante est possédée.
4. **Développer la Boutique, les Capsules et l'Album TCG (1 h 30)** — tirage pondéré (60 / 25 / 10 / 5 % + God
   Pack 0,5 %) ; animation d'ouverture des 3 cartes et retournement 3D (`rotateY(180deg)`) avec reflet holographique
   dynamique ; Album d'Archiviste (01/20 à 20/20 + révélation des cartes secrètes 21/20 à 25/20).
5. **Implémenter les deux jeux du Salon de la Sérendipité (2 h 00)** — Roulette Temporelle à 15 cases (décennies ×2,
   cases Sérendipité offrant une Capsule, case Amnésie) ; Bourse de l'Innovation sur `<canvas>` à partir de
   `market_history.json` avec multiplicateur temps réel, bouton « Encaisser » et détection du réflexe Cygne Noir
   (< 0,15 s avant un krach).
6. **Brancher les 3 fonctionnalités de l'IA « Chronos » (1 h 15)** — analyste post-partie de bourse, générateur de
   quiz de sauvetage à 0 Éclat et conseiller de probabilités en boutique (avec fallback local pré-rédigé).
7. **Intégrer les bonus casino et les cartes secrètes (1 h 00)** — page 404 machine à sous (1,5 % → 21/20), bouton
   Sérendipité (1 % → 22/20) et Coffre Concours Lépine après 7 clics sur le logo (2 % → 23/20) ; effets sonores Web
   Audio (avec bouton Mute) et sélecteur d'avatars déblocables.
8. **Activer le Mode Jury, vérifier l'accessibilité et déployer (45 min)** — paramètre `?jury=1` et lien « Mode
   Inspecteur » (1 000 Éclats + probabilités secrètes à 100 % sur le tirage suivant) ; contrastes, navigation
   clavier, déploiement en ligne et documentation du lien `?jury=1` dans le rendu final.

## Écarts assumés (décidés avec l'équipe)

- **Direction artistique remplacée** : la DA « Néo-Sérendipité 2046 » (§2) est remplacée par le design system
  hybride « CGI × iGaming » (voir [`direction-artistique.md`](direction-artistique.md)) : fond Dark Slate, dégradé
  rouge CGI → prune, boutons à biseau, badges LIVE / VIP, Plus Jakarta Sans + Inter.
- **Deux jeux de cartes ajoutés au Salon** : « Bataille de Brevets » (poker à 3 cartes, Chronos peut bluffer) et
  « 21 Gigawatts » (blackjack), avec Chronos en croupier.
- **Roulette : ×4 au lieu de ×2** sur la bonne décennie. Une décennie occupe 3 cases sur 15 : à ×2, la roulette ne
  rendrait que 40 % des mises en moyenne ; à ×4, elle en rend 80 %.
- **Chronos fonctionne en local** (sans API d'IA payante) : les trois fonctions utilisent des textes préparés et des
  calculs exacts. C'est le « fallback local » du cahier, utilisé comme mode principal.
- **Ajouts hors cahier conservés** : 300 Éclats de bienvenue, bonus quotidien, machine à sous aussi jouable depuis le
  Salon, recyclage des doublons, discussion libre avec Chronos.

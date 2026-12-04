# La Quête des Œuvres vivantes — conception

> Document de conception : le guide, ses dialogues, les œuvres et leurs mini-jeux.
> Ordre de travail : 1) ce document, 2) les mini-jeux (codés dans `src/quete/`),
> 3) plus tard, les pages des œuvres et le guide incarné dans le musée.

## Le principe

Dans une aile cachée du musée, certaines toiles sont « vivantes ». Le guide présente
chaque œuvre ; le visiteur peut l'observer, poser une question, ou **entrer dedans**.
Entrer dans une œuvre lance un mini-jeu en 2D, avec son propre univers. À la sortie,
le guide commente la partie et le visiteur revient dans la galerie.

Règles de création :

- Ton « **contrefaçon drôle** » : chaque œuvre parodie franchement une figure geek
  célèbre, avec un nom-jeu de mots, des traits exagérés ou détournés et un faux emballage
  (« Garanti 100 % pas officiel », « Lazers vendus séparément »). Les personnages sont
  nouveaux et dessinés pour le projet : pas de sprites, musiques, logos, niveaux ni vrais
  noms repris, et aucun jeu existant refait sous un autre nom. On rit de la référence, on
  ne la reproduit pas.
- Pas de 3D dans les mini-jeux : canvas 2D, SVG ou CSS uniquement.
- Un rendu propre : formes simples, palettes resserrées, typographie lisible.

## Le guide : Ada, conservatrice des œuvres vivantes

Ada est la conservatrice de l'aile. Ton : chaleureux, malicieux, un peu geek, jamais
condescendant. Elle tutoie le visiteur. Clin d'œil : son prénom évoque la première
programmeuse de l'histoire. Elle porte une lampe de poche qui « réveille » les toiles.

### Accueil (première visite)

> **Ada** — Ah, te voilà ! Bienvenue dans l'aile des Œuvres vivantes. Ici, les toiles
> ne se contentent pas d'être regardées : elles se visitent. Approche-toi de l'une
> d'elles, je te raconte son histoire… et si tu l'oses, tu entres dedans.
>
> **Ada** — Petite précision : ce sont des contrefaçons. D'excellentes contrefaçons,
> garanties 100 % pas officielles. Si tu reconnais quelqu'un, c'est une pure
> coïncidence. Enfin, presque.

Choix proposés :

1. **« Montre-moi les œuvres »** → la galerie s'éclaire, les cartels apparaissent.
2. **« Comment on entre dans une toile ? »** → Ada : « Tu touches le cadre, tu fermes
   les yeux, tu comptes jusqu'à trois. Bon, en vrai, tu cliques sur "Entrer dans
   l'œuvre". C'est moins poétique, mais plus fiable. »
3. **« Je reviendrai plus tard »** → Ada : « Les toiles t'attendront. Elles ont tout
   leur temps : c'est un peu leur métier. »

### Retour d'un visiteur

> **Ada** — Tu es revenu ! Les toiles parlaient encore de ta dernière visite.
> Tu as déjà exploré {n} œuvres sur {total}.

### Structure commune à chaque œuvre

Pour chaque œuvre, Ada suit la même trame :

1. **Présentation** (2 à 3 répliques) : le titre, l'« artiste » fictif, ce que l'œuvre
   représente, la référence geek en clin d'œil.
2. **Choix** :
   - « Entrer dans l'œuvre » → règles du jeu en une réplique, puis le mini-jeu.
   - « Une question sur l'œuvre » → une anecdote de plus.
   - « Œuvre suivante » → on passe à la toile d'à côté.
3. **Sortie de l'œuvre** : réplique de victoire ou d'échec, le score, puis
   « Rejouer » ou « Retour à la galerie ».

## Les œuvres

Les répliques exactes d'Ada (présentation, règles, anecdote, victoire, échec) sont dans
`src/quete/oeuvres.js`, qui fait foi. Résumé des personnages :

| Œuvre | Parodie de… | Héros | Adversaires | Objectif | Faux emballage |
|---|---|---|---|---|---|
| **Super Marcel Brother** (plateforme) | le plombier moustachu | Marcel, casquette verte et moustache XXL, en réalité vendeur de chaussettes | les Champignons Ronchons | retrouver ses chaussettes orphelines et atteindre le Château Gonflable (« la princesse est dans un autre musée ») | « sans S : son frère est parti », « Garanti 100 % pas officiel » |
| **Star Wahou : épisode 4 et demi** (shoot'em up) | la saga des étoiles | le Faucon Mi-Lénifiant, vaisseau d'occasion du capitaine Han Soldes | les Envahisseurs du Disque Dur (disquettes et curseurs de souris) puis Dark Vadrouille, seigneur noir du ménage, armé d'une serpillère | sauver la station du musée | « Que la Farce soit avec toi », « Lazers vendus séparément » |
| **La Légende de Zelbo** (donjon au tour par tour, d20) | l'elfe au bonnet vert | Lunk, apprenti héros à mi-temps | la Gelée royale, le Squelette en CDD | trouver la clé à molette runique puis le Tri-Sélectif sacré (trois triangles… pour trier le verre) | « C'est dangereux d'y aller seul ! Prends ce ticket de caisse » |
| **Sonnette le Hérisson : Gravel Edition** (œuvre Decathlon) | le hérisson bleu très rapide | Sonnette, hérisson cobalt au casque menthe, sur le vrai GRVL AF | les pierres, les virages et la fatigue | boucler le parcours en ramassant les fiches techniques (citations exactes de la fiche produit) | « Va vite, mais freine avant les virages », « Prototype non officiel » |
| **Les Micro-Machins de Ouario** (entracte, six micro-jeux de 4 s) | le cousin jaloux du plombier et ses micro-défis | Ouario, casquette jaune frappée d'un €, moustache en zigzag | souffler une cartouche, attraper une pizza, écraser un bug 404, verser le café n°14, sauter des câbles, se réveiller à 4 h | en réussir quatre sur six | « Plus courts que ta pause café » |
| **Bugémon : attrapez-les tous (les bugs)** (capture au bon moment) | les monstres de poche | le dresseur Sacha (homonyme fortuit), Professeur Platane | six bugs sauvages : Segfaultin, Nullpointeur, Boucl'infinix, Pointvirgulos, Fuitamémoire, le légendaire Ça-marche-chez-moi | en capturer quatre avec des Clés-USB-Ball | « Attrapez-les tous (avant la mise en prod) » |
| **La Matrice (d'Excel)** (jeu de frappe) | le film de hackers en manteau noir | Néon, comptable ; pilule bleue (facile) ou rouge (difficile) | les Agents Lambda font pleuvoir des mots | taper 15 ou 22 mots avant trois #REF! | « Cuillère non fournie » |
| **Le Salon des Hasards** (casino) | — | fourni plus tard par l'équipe | — | — | « Sous un drap · Bientôt » |

Règles propres à l'œuvre Decathlon : charte (cobalt #3643BA, menthe #7AFFA6, fond #F5F4F5,
Inter, boutons en pilule), mention « prototype non officiel », aucun logo, parcours et score
marqués « Démo », aucun avis client affiché ni inventé. Le vélo garde sa couleur réelle
(« beige crème », d'après le jeu de données) et la « 1 sonnette » livrée dans la boîte
sert de chute à la blague.

## Easter egg final : « La Nuit Blanche »

- Débloquée quand toutes les œuvres jouables ont été **terminées avec victoire**
  (progression dans `localStorage`, clé `quete-oeuvres-v1`). Une porte « ??? » attend au
  bout de la galerie et s'illumine une fois tout fini.
- **Code secret pour la démo** : taper `NUITDELINFO` au clavier sur la galerie (ou sur la
  porte scellée) ouvre directement la fin.
- Contenu (`/quete/fin`) : la nuit du 3 au 4 décembre 2026 heure par heure, du coucher du
  soleil (≈ 16 h 30) au lever du jour (≈ 8 h), avec un compte à rebours jusqu'au rendu. On y
  croise le sujet qui tombe, les défis des partenaires, les pizzas, le café, le défi Decathlon,
  l'équipe Sacha et Helios, et **le bug de 4 h du matin**, qu'il faut attraper (trois clics)
  pour que la nuit continue. Au lever du jour : un faux trophée « 100 % pas officiel » et un
  générique de fin. Un bouton remet la quête à zéro.

## L'Aile des contrefaçons (labyrinthe 3D, `/labyrinthe`)

**Intégration au musée d'Helios** : le labyrinthe est une aile du Musée des Réussites de
l'Humanité. On y entre par la double porte au fond de la Galerie II (enseigne « Aile des
contrefaçons », bouton « 🗝 Aile des contrefaçons » dans les commandes, repère sur le
plan) ; la porte bleue du départ ramène au fond de la Galerie II (`/?depuis=aile`). Chaque
première victoire dans une œuvre vivante rapporte 80 Éclats (15 en revanche), comme les
défis des tableaux. **Fin secrète** : la « dernière porte », au fond de l'impasse la plus
lointaine, reste scellée tant que les 7 œuvres jouables ne sont pas gagnées ; ouverte, elle
mène à la Nuit Blanche (`/quete/fin`). Le code `NUITDELINFO` marche aussi dans l'aile.


Une aile en 3D (Three.js) à visiter à la première personne, pensée comme une vraie salle
de musée : cloisons vert-de-gris, plinthes, couvre-joints en laiton, béton ciré, rails de
projecteurs et dalles lumineuses au plafond.

- **Plan** (`src/musee3d/plan.js`) : grille de 7 × 7 cases de 4,5 m, labyrinthe creusé avec
  une graine fixe (même plan à chaque visite) et carré central vidé pour la **Rotonde**.
- **Œuvres vivantes** : au fond des 10 impasses, dans l'ordre de la quête, cadre doré et
  plaque gravée. `E` (ou clic) ouvre `/quete/:id` ; la position est gardée en
  `sessionStorage` et le jeu propose « Retour au labyrinthe ». Le casino reste sous un drap.
- **Tableaux** (`pieces.js`, peints par `peintures.js`) : pastiches détournés d'œuvres du
  domaine public (Vinci, Van Gogh, Munch, Hokusai, Vermeer, Delacroix) et une œuvre
  imaginée (« Nature morte aux pizzas froides »). Fiche avec zoom et cartel humoristique.
- **Reliques** (`reliques.js`) : six objets modélisés par le code sous vitrine dans la
  Rotonde ; l'inspecteur (`inspecteur.js`) permet de les faire tourner et de zoomer.
- **Le guide : Agent 00-Info** (`agent.js`). Espion en smoking, archétype des films de
  casino : nœud papillon, pochette, cocktail « secoué, pas remué », table de jeu. Personnage
  original : aucun acteur, nom ni logo repris. **Choix** : il ne remplace pas Ada. Ada reste
  la conservatrice de la galerie 2D ; l'agent travaille « au service d'Ada » et a ses propres
  répliques dans le labyrinthe (accueil, cocktail, table de jeu, orientation, rapport de
  mission, porte finale une fois la quête terminée).
- **Performances** : cloisons instanciées, 4 projecteurs qui suivent le visiteur et se
  posent sur les œuvres les plus proches (les autres gardent un halo peint), ombres limitées
  à 3 lumières, bloom léger désactivé sur petit écran.
- **Commandes** : ZQSD / WASD ou flèches, Maj pour courir, souris capturée au clic, `E` pour
  interagir ; sur écran tactile, glisser pour regarder, ▲ ▼ et « Agir ».

## Musée épuré : guide 3D, passage vers l'aile, DA verre

- **Sans menu ni monnaie** : le musée se suffit à lui-même. Le solde d'Éclats, les liens
  Album / Salon et les primes sont masqués (`AVEC_MONNAIE = false` dans `Musee3D.jsx` : le
  code d'Helios reste branché, les gains sont toujours enregistrés). La quête (`/quete…`)
  est sortie du `Layout` : plein écran, sans barre de navigation.
- **Guide 3D unique** : l'Agent 00-Info (`agent.js`, désormais avec hanches et marche)
  attend le visiteur dans la Galerie I puis l'accompagne (`scene.js`) : il se poste à côté
  du tableau regardé, devant la porte de l'aile, ou marche quelques pas devant. Sa bulle en
  verre raconte chaque œuvre à partir de son cartel (description, « Et en 2046 ? », défi).
- **Passage vers l'aile** : on franchit la double porte du fond de la Galerie II en
  marchant, un fondu enchaîne sur l'aile (plus d'écran d'accueil). Choix : deux pages
  plutôt qu'une seule scène, pour ne pas charger les deux mondes 3D en même temps.
- **DA verre** (`src/styles/verre.css`) : mêmes panneaux fumés, flous, rayons, boutons en
  pilule et titres en Cormorant Garamond pour les cartels, la fenêtre de jeu, le plan, le
  quiz, les dialogues, les fiches de l'aile, les résultats et la Nuit Blanche.

## Ce qui reste pour plus tard

- La page de chaque œuvre dans le musée (cartel complet, zoom sur la toile).
- Ada incarnée : illustration, animation de la lampe, voix éventuelle.
- La sauvegarde de progression (œuvres explorées, meilleurs scores) est déjà gardée
  localement par les mini-jeux.

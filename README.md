# Musée des Réussites de l'Humanité

**Un musée en 3D à visiter dans le navigateur, avec un guide qui vous accompagne et des tableaux dans lesquels on peut entrer pour jouer.**

Projet réalisé pendant la **Nuit de l'Info 2026** (nuit du 3 au 4 décembre 2026).
Équipe : **Sacha ADRIEN** et **Helios NOIRY**.

![La galerie et l'Agent 00-Info](docs/images/02-galerie-guide.jpg)

---

## Sommaire

1. [Le concept](#1-le-concept)
2. [La visite pas à pas](#2-la-visite-pas-à-pas)
3. [Les commandes](#3-les-commandes)
4. [Le guide : l'Agent 00-Info](#4-le-guide--lagent-00-info)
5. [Catalogue des œuvres et des mini-jeux](#5-catalogue-des-œuvres-et-des-mini-jeux)
6. [L'œuvre Decathlon](#6-lœuvre-decathlon)
7. [La fin secrète](#7-la-fin-secrète)
8. [Direction artistique](#8-direction-artistique)
9. [Architecture technique](#9-architecture-technique)
10. [Lancer le projet](#10-lancer-le-projet)
11. [Choix et limites](#11-choix-et-limites)
12. [Crédits](#12-crédits)
13. [Annexe : les espaces d'Helios](#annexe--les-espaces-dhelios-masqués-dans-le-musée)

---

## 1. Le concept

Le **Musée des Réussites de l'Humanité** expose vingt inventions, de 2006 à 2046, comme des tableaux accrochés dans une longue galerie en 3D :

- on **entre** par une porte monumentale, puis on se promène librement ;
- un **guide en 3D**, l'Agent 00-Info, marche avec le visiteur et lui présente chaque œuvre devant laquelle il s'arrête ;
- chaque tableau a son **cartel** et, pour la plupart, un **défi** : un petit jeu inspiré d'un film ou d'un jeu culte ;
- au fond du musée, une porte mène à une **aile secrète** : un labyrinthe d'« œuvres vivantes », des contrefaçons parodiques dans lesquelles on entre pour jouer ;
- tout au bout du labyrinthe, une dernière porte scellée cache une **fin secrète** consacrée à la Nuit de l'Info.

Le musée se suffit à lui-même : pas de barre de menu, pas de monnaie affichée. Tout se fait en marchant et en parlant au guide.

## 2. La visite pas à pas

### L'entrée

On arrive devant la façade. Pour entrer, on clique sur la porte, on glisse vers le bas ou on appuie sur Entrée : les battants s'ouvrent et la caméra entre dans la galerie.

![L'entrée du musée](docs/images/01-entree.jpg)

### Les deux galeries et leurs vingt tableaux

L'étage est une seule longue salle, coupée en deux par une cloison centrale :

- la **Galerie I**, « Les innovations réelles » (2006 – 2026) : dix inventions qui existent déjà, du smartphone aux interfaces cerveau-machine ;
- la **Galerie II**, « Les innovations prospectives » (2026 – 2046) : dix inventions imaginées, des batteries solides à la fusion.

Chaque invention est un tableau peint par le code (SVG). Le guide se poste à côté du tableau qu'on regarde et en fait le « briefing ». Une barre en bas de l'écran propose **Lire le cartel** et le **défi** du tableau.

![Le guide présente un tableau](docs/images/04-tableau-briefing.jpg)

La touche `M` ouvre le **plan de l'étage**. On y voit sa position en direct et la liste des 20 œuvres, et un clic y emmène directement.

![Le plan de l'étage](docs/images/03-plan.jpg)

### Le cartel et l'archive secrète

Le cartel suit l'ordre des cartels de musée : auteur, titre, date et domaine, puis le texte et la rubrique « Et en 2046 ? ». En bas, l'**archive secrète** du conservateur reste scellée tant qu'on n'a pas réussi le défi du tableau. Pour les tableaux sans défi, elle est lisible tout de suite.

![Un cartel](docs/images/05-cartel.jpg)

### Les défis et le quiz

Chaque défi s'ouvre dans une fenêtre en verre, par-dessus la galerie : les règles, puis le jeu, puis « Rejouer » ou « Retour à la galerie ». La liste des vingt défis est dans le [catalogue](#les-défis-des-tableaux-galeries-i-et-ii).

![Un défi de tableau](docs/images/06-defi-tableau.jpg)

Quand les dix cartels d'une galerie sont lus, son **quiz** s'ouvre : trois questions tirées au hasard parmi les tableaux de la galerie. Il faut un sans-faute.

### Le passage vers l'aile secrète

Au fond de la Galerie II, une double porte porte l'enseigne « Aile des contrefaçons ». On la **franchit en marchant**, ou avec le bouton « Aile des contrefaçons », qui y conduit à pied. Un fondu au noir enchaîne sur l'aile. La porte bleue du labyrinthe ramène au même endroit du musée.

![La porte de l'aile des contrefaçons](docs/images/07-porte-aile.jpg)

### Le labyrinthe

L'aile est un labyrinthe de 7 × 7 cases de 4,5 m. Il est creusé avec une graine fixe : le plan est le même à chaque visite. Son centre est vidé pour former la **Rotonde**. Une mini-carte en haut à droite montre :

- les œuvres vivantes, en or puis en vert une fois gagnées ;
- la porte de sortie, en bleu ;
- la dernière porte, en rouge puis en vert quand elle est ouverte.

![L'aile des contrefaçons](docs/images/08-aile.jpg)

### Les œuvres vivantes

Au fond des impasses, dans des cadres dorés, attendent les **œuvres vivantes**. `E` ou un clic permet d'entrer dedans : on change de page et la partie se joue en 2D. À la fin, « Retour au labyrinthe » ramène exactement où l'on était.

![Une œuvre vivante](docs/images/13-oeuvre-vivante.jpg)

### Les tableaux détournés et les reliques

En chemin, sept tableaux détournés sont exposés. Ce sont des pastiches d'œuvres du domaine public, repeints par le code :

- Vinci ;
- Van Gogh ;
- Munch ;
- Hokusai ;
- Vermeer ;
- Delacroix ;
- une « Nature morte aux pizzas froides » inventée.

Chaque tableau a sa fiche, avec un zoom et un cartel humoristique.

![Un tableau détourné](docs/images/11-tableau-detourne.jpg)

Dans la Rotonde, six **reliques** sont modélisées par le code et exposées sous vitrine : la cartouche soufflée, le sabre-néon, la disquette, l'anneau à clé USB, le dé à vingt faces et la tasse de café n° 14. On peut les faire tourner et zoomer à la souris. L'Agent 00-Info attend le visiteur au centre de la Rotonde, près d'une table de jeu.

![La Rotonde](docs/images/12-rotonde.jpg)

### La fin secrète

La « dernière porte », au fond de l'impasse la plus lointaine, reste scellée tant que les sept œuvres jouables n'ont pas été gagnées. Voir [La fin secrète](#7-la-fin-secrète).

## 3. Les commandes

### Dans le musée

| Action | Clavier et souris | Écran tactile |
|---|---|---|
| Entrer dans le musée | Clic sur la porte, Entrée, Espace, ↓ ou molette | Glisser vers le bas |
| Marcher | `Z` `Q` `S` `D`, `W` `A` `S` `D` ou ↑ ↓ ; `Maj` pour courir | Toucher le parquet, ou ↑ ↓ |
| Tourner | ← →, ou glisser la souris | Glisser, ou ⟲ ⟳ |
| Aller jusqu'à un point | Clic sur le parquet | Toucher le parquet |
| Se placer devant un tableau | Clic sur le tableau | Toucher le tableau |
| Lire le cartel | `Entrée` devant un tableau | Bouton « Lire le cartel » |
| Lancer le défi du tableau | `J` | Bouton du défi |
| Ouvrir le plan | `M` | Bouton « Plan » |
| Fermer une fenêtre | `Échap` | Bouton × |

### Dans l'aile des contrefaçons

| Action | Clavier et souris | Écran tactile |
|---|---|---|
| Marcher | `Z` `Q` `S` `D`, `W` `A` `S` `D` ou flèches ; `Maj` pour courir | ▲ ▼ |
| Regarder | Souris : un clic dans la scène la capture, `Échap` la libère. Sinon, glisser. | Glisser |
| Interagir | `E` ou clic | Toucher l'objet, ou « Agir » |
| Code secret | Taper `NUITDELINFO` | — |

Chaque mini-jeu affiche ses propres touches avant la partie (voir le [catalogue](#5-catalogue-des-œuvres-et-des-mini-jeux)). Sur mobile, les jeux de l'aile ont aussi des boutons à l'écran.

## 4. Le guide : l'Agent 00-Info

**Qui il est.** C'est un espion en smoking, archétype des films d'espionnage et de casino : nœud papillon, pochette, cocktail « secoué, pas remué ». Il se présente ainsi : « Mon nom est Info. Agent Zéro-Zéro-Info. » Il travaille « au service d'Ada », la conservatrice des œuvres vivantes. Il est modélisé entièrement par le code, dans `src/musee3d/agent.js` : aucun fichier 3D n'est téléchargé.

**Ce qu'il fait dans le musée** (`src/musee3d/scene.js`) :

- **il attend** le visiteur juste après l'entrée, puis il **l'accompagne** :
  - devant un tableau, il se poste à côté du cadre ;
  - devant la porte de l'aile, il attend près de la porte ;
  - sinon, il marche quelques pas devant le visiteur.
- **il se déplace vraiment** : il marche (jambes et bras qui se balancent), contourne la cloison centrale, évite les bancs et les piliers, et se tourne vers le visiteur quand il s'arrête ;
- **il explique les œuvres** dans une bulle en verre. Ses répliques sont tirées du cartel de chaque tableau : titre, auteur et date, description, « Et en 2046 ? ». Il signale aussi le défi du tableau s'il en a un, et il a des répliques d'accueil, de retour de l'aile et de porte de l'aile.

**Dans l'aile**, il attend au centre de la Rotonde. On peut lui parler. Il se présente et répond à trois questions : son cocktail, la table de jeu, comment s'orienter. Il fait aussi le rapport de mission et annonce l'ouverture de la dernière porte.

**Limite assumée : un personnage original et parodique.** Il évoque un archétype de cinéma sans reprendre aucun acteur réel, ni le nom, le matricule, la musique ou le logo d'une franchise existante.

## 5. Catalogue des œuvres et des mini-jeux

### Les œuvres vivantes de l'aile des contrefaçons

Chaque œuvre parodie franchement une figure geek célèbre : nom en jeu de mots, traits détournés, faux emballage (« Garanti 100 % pas officiel »). Les personnages et les décors sont tous créés pour le projet : aucun sprite, aucune musique, aucun logo et aucun niveau ne vient d'un jeu existant. Les textes exacts sont dans `src/quete/oeuvres.js`, et la conception dans [`docs/quete-guide.md`](docs/quete-guide.md).

| Œuvre | Genre | Parodie de… | Objectif | Commandes |
|---|---|---|---|---|
| **Super Marcel Brother** | Plateforme | le plombier moustachu | ramasser les chaussettes et atteindre le Château Gonflable, avec trois cœurs | ← → courir, Espace sauter (maintenir = plus haut) |
| **Les Micro-Machins de Ouario** | Six micro-jeux de 4 s | le cousin jaloux du plombier | en réussir quatre sur six | Espace, ← →, clic, lettres A à Z selon la consigne |
| **Star Wahou : épisode 4 et demi** | Shoot'em up spatial | la saga des étoiles | trois vagues de disquettes, puis Dark Vadrouille | ← → se déplacer, Espace tirer |
| **Bugémon : attrapez-les tous (les bugs)** | Capture au bon moment | les monstres de poche | capturer au moins quatre bugs sur six | Espace pour lancer la Clé-USB-Ball |
| **La Légende de Zelbo** | Exploration au tour par tour (d20) | l'elfe au bonnet vert | trouver la clé à molette runique et le Tri-Sélectif sacré | flèches pour avancer, aller sur un monstre pour l'attaquer |
| **La Matrice (d'Excel)** | Jeu de frappe | le film de hackers en manteau noir | taper les mots qui tombent avant trois #REF! (pilule bleue : facile, rouge : difficile) | clavier, mots sans accents |
| **Sonnette le Hérisson : Gravel Edition** | Course à vélo (œuvre Decathlon) | le hérisson bleu très rapide | boucler le parcours en ramassant les fiches techniques | ↑ ↓ pignon, Espace sauter, B freiner |
| **Le Salon des Hasards** | Casino | — | sous un drap : « bientôt » | — |

<table>
  <tr>
    <td><img src="docs/images/14-jeu-plateforme.jpg" alt="Super Marcel Brother" /></td>
    <td><img src="docs/images/15-jeu-shootemup.jpg" alt="Star Wahou : épisode 4 et demi" /></td>
  </tr>
  <tr>
    <td><img src="docs/images/17-jeu-donjon.jpg" alt="La Légende de Zelbo" /></td>
    <td><img src="docs/images/10-dialogue-agent.jpg" alt="Dialogue avec l'Agent 00-Info dans la Rotonde" /></td>
  </tr>
</table>

### Les défis des tableaux (Galeries I et II)

Il y a vingt mini-jeux, un par tableau, créés par Helios dans `src/musee3d/jeux/` :

| Défi | Clin d'œil |
|---|---|
| Le Serpent de poche | le jeu du serpent des téléphones à touches |
| Combler l'ADN | *Jurassic Park* |
| La Ruée vers le bloc | la fièvre du minage de cryptomonnaie |
| Chat ou pas chat ? | la série *Silicon Valley* et les chats d'ImageNet |
| Opération Gattaca | *Gattaca* |
| Plus que ce qu'on voit | *Transformers* (pliage de protéine) |
| The Falcon has landed | Apollo 11 et les atterrissages de fusées |
| Réplique culte | *Star Wars*, *Toy Story*, *Terminator*… |
| Simon ARN | le jeu de mémoire à quatre couleurs |
| Utilise la Force | la télékinésie Jedi, version implant cérébral |
| Le réacteur de Tony | *Iron Man* |
| Je suis désolé, Dave | *2001, l'Odyssée de l'espace* |
| Test de Voight-Kampff | *Blade Runner* |
| Les Cartes de Schrödinger | le chat de Schrödinger (memory) |
| Pilule rouge, pilule bleue | *Matrix* |
| WALL-E aspire le ciel | *WALL-E* |
| Facteur auto-guérisseur | *Wolverine* |
| Amarrage | *Interstellar* |
| Multipass cellulaire | *Le Cinquième Élément* |
| 1,21 gigawatt | *Retour vers le futur* |

## 6. L'œuvre Decathlon

**Sonnette le Hérisson : Gravel Edition** est l'œuvre du défi Decathlon : un hérisson cobalt au casque menthe roule sur le vrai vélo gravel GRVL AF. Ses règles :

- elle porte la mention **« Prototype non officiel »** ;
- **aucun logo** Decathlon n'apparaît ;
- elle suit la charte : cobalt `#3643BA`, menthe `#7AFFA6`, fond `#F5F4F5`, police Inter, boutons en pilule ;
- le parcours, le temps et le score sont fictifs et marqués **« Démo »** ;
- les fiches techniques ramassées pendant la course sont des **citations exactes** de la fiche produit (jeu de données Decathlon) ;
- **aucun avis client** n'est affiché ni inventé ;
- le vélo garde sa vraie couleur, « beige crème », et la sonnette livrée dans la boîte sert de chute à la blague.

![L'œuvre Decathlon](docs/images/16-jeu-gravel-decathlon.jpg)

## 7. La fin secrète

**Pour la débloquer en jouant**, il faut gagner les sept œuvres vivantes jouables. La dernière porte du labyrinthe passe alors du rouge au vert, et l'agent l'annonce dans son rapport de mission.

**Pour la démo, un raccourci : tapez `NUITDELINFO` au clavier**, dans l'aile des contrefaçons ou sur la galerie des œuvres vivantes (`/quete`). Ce code est fait pour le jury : il ouvre directement la fin.

**Ce qu'elle contient**, « La Nuit Blanche » (`/quete/fin`) :

- la nuit du 3 au 4 décembre 2026, heure par heure, du coucher du soleil (16 h 30) au lever du jour, avec un compte à rebours jusqu'au rendu ;
- on y croise le sujet qui tombe, les pizzas, le café, le défi Decathlon, l'équipe et le **bug de 4 h du matin**, qu'il faut attraper (trois clics) pour que la nuit continue ;
- au lever du jour viennent un trophée « 100 % pas officiel » et un générique de fin.

Un bouton remet la quête à zéro.

| La fin débloquée par le code | La nuit, heure par heure |
|---|---|
| ![La fin secrète](docs/images/18-fin-secrete.jpg) | ![La Nuit Blanche](docs/images/19-nuit-blanche.jpg) |

## 8. Direction artistique

**Un seul style partout : le verre.** On part du « liquid glass » d'Helios : des boutons presque transparents, avec un liseré lumineux et un reflet qui glisse au survol. On en tire un système commun, dans [`src/styles/verre.css`](src/styles/verre.css) :

- **panneaux en verre fumé**, très flous (`blur(24px) saturate(1.7)`), avec un liseré lumineux et un rayon de 22 px. Ils servent aux cartels, au plan, au quiz, à la fenêtre de défi, à la bulle du guide, aux fiches et au dialogue de l'aile, aux résultats et à la fin secrète ;
- **boutons en pilule**, de trois sortes : principal (goutte claire, texte encre), normal (verre translucide) et discret (simple liseré). Ils grossissent légèrement au survol ;
- **voiles** : derrière une fenêtre, la scène reste visible, floutée, au lieu d'être masquée ;
- **fondus** au noir entre le musée et l'aile.

**Typographie** :

- **Cormorant Garamond** pour les titres d'œuvres, les titres de panneaux et les enseignes : c'est l'esprit cartel de musée ;
- **Inter** pour les textes et les boutons ;
- **Plus Jakarta Sans** dans certains titres des pages de jeu d'origine.

**Couleurs** :

- le musée est clair : papier `#FBFAF7`, encre `#1C1C1C`, bois et pierre chaude ;
- l'aile est sombre : cloisons vert-de-gris, laiton, béton ciré ;
- l'or `#E6C77E` sert aux surtitres et aux accents ;
- le vert `#7AFFA6` signale les réussites.

Les choix d'origine d'Helios sont décrits dans [`docs/direction-artistique.md`](docs/direction-artistique.md).

## 9. Architecture technique

### La pile

| Outil | Rôle |
|---|---|
| **React 19** | interface : pages, fenêtres, bulles |
| **React Router 7** | routage |
| **Vite 8** | serveur de développement et build |
| **Three.js 0.180** | scènes 3D du musée et de l'aile |
| **GSAP 3** | animations : porte d'entrée, trajets de la caméra |
| **oxlint** | lint |

Il n'y a ni serveur, ni base de données, ni IA externe : tout tourne dans le navigateur.

### L'arborescence

```
src/
  App.jsx                ← routes
  main.jsx               ← point d'entrée, feuilles de style globales
  pages/
    Musee3D.jsx          ← accueil : musée 3D, bulle du guide, cartels, quiz, plan, défis
    Labyrinthe.jsx       ← l'aile des contrefaçons (3D) et ses fenêtres
    Quete.jsx            ← galerie 2D des œuvres vivantes (/quete)
    QueteOeuvre.jsx      ← une œuvre vivante : présentation, partie, résultat
    QueteFin.jsx         ← la fin secrète « La Nuit Blanche » et le code NUITDELINFO
  musee3d/
    scene.js             ← scène du musée : déplacements, collisions, guide, porte de l'aile
    entree.js, salle.js  ← façade, porte, architecture de la galerie
    textures.js          ← cartels et titres peints
    agent.js             ← l'Agent 00-Info (modélisé par le code) et la table de jeu
    labyrinthe.js        ← scène de l'aile : murs, œuvres, reliques, mini-carte
    plan.js              ← génération du labyrinthe (graine fixe)
    pieces.js            ← tableaux détournés, reliques, répliques du guide
    peintures.js         ← les pastiches peints par le code
    reliques.js          ← les six reliques modélisées par le code
    inspecteur.js        ← faire tourner et zoomer une relique
    jeux/                ← les 20 défis des tableaux
  quete/
    oeuvres.js           ← les œuvres vivantes et les répliques d'Ada
    jeux/                ← les mini-jeux 2D des œuvres vivantes
    outils.js            ← progression, code secret
  oeuvres/illustrations.js ← les 20 tableaux du musée (SVG)
  data/                  ← museum_data.json et données des autres espaces
  styles/
    verre.css            ← DA commune « verre »
    musee3d.css, labyrinthe.css, quete.css, …
  banque/, casino/, chronos/, components/, config/, son/ ← espaces d'Helios (voir [§ 11](#11-choix-et-limites))
docs/
  quete-guide.md         ← conception des œuvres vivantes et du guide
  cahier-des-charges.md, direction-artistique.md
  images/                ← captures de ce README
vercel.json, public/_redirects ← routes de l'application d'une page (Vercel, Netlify)
```

### Les scènes 3D

L'architecture est faite de couches : **Three.js rend, GSAP anime, React gère l'interface.**

- **Création** : chaque scène est une fonction (`creerMusee`, `creerLabyrinthe`) qui reçoit un conteneur HTML et des fonctions de rappel (tableau proche, porte de l'aile, cible visée…). Elle renvoie une petite API : `entrer`, `allerTableau`, `allerAile`, `revenirDeAile`, `detruire`…
- **Chargement à la demande** : le code 3D est chargé avec `import()`, après les polices, pour que les textes peints soient nets.
- **Aucun fichier 3D externe** : l'architecture, les tableaux, l'agent et les reliques sont tous construits par le code. Les matériaux sont physiques (PBR) et l'éclairage d'ambiance vient d'une `RoomEnvironment`.
- **Post-traitement du musée** : occlusion ambiante (GTAO), léger bloom et effet « objectif photo » (vignettage, grain, aberration chromatique). Il est désactivé sur les petits écrans.
- **Performances de l'aile** :
  - les cloisons sont instanciées ;
  - quatre projecteurs suivent le visiteur et se posent sur les œuvres les plus proches ;
  - les ombres sont limitées à trois lumières ;
  - le bloom est coupé sur petit écran.
- **Collisions** : on teste des rectangles (bancs, piliers, cloison) et on glisse le long des obstacles.

### Le routage

| Adresse | Page |
|---|---|
| `/` | le musée 3D, en plein écran. `/?depuis=aile` y revient devant la porte de l'aile ; `/?oeuvre=inv_05` va directement à un tableau. |
| `/labyrinthe` | l'aile des contrefaçons, en plein écran |
| `/quete` | la galerie 2D des œuvres vivantes |
| `/quete/:id` | une œuvre vivante (son mini-jeu) |
| `/quete/fin` | la fin secrète |
| `/salon`, `/boutique`, `/album`, `/profil`, `/atelier`, `/coulisses`, `/charte` | les espaces casino et cartes d'Helios, avec leur propre mise en page (masqués, voir § 11) |

### La sauvegarde (`localStorage`)

| Clé | Contenu |
|---|---|
| `salon-serendipite:musee:v1` | cartels lus, défis gagnés, quiz réussis dans le musée |
| `quete-oeuvres-v1` | œuvres vivantes explorées et gagnées, meilleurs scores, fin débloquée |
| `salon-serendipite:banque:v2` | banque d'Éclats et cartes (toujours tenue à jour, même masquée) |
| `labyrinthe-position` (`sessionStorage`) | position dans l'aile pendant qu'on joue dans une œuvre |

Pour repartir de zéro, tapez `localStorage.clear()` dans la console du navigateur.

### Le réglage `AVEC_MONNAIE`

En haut de `src/pages/Musee3D.jsx`, la constante `AVEC_MONNAIE = false` masque dans le musée :

- le solde d'Éclats ;
- les liens Album et Salon ;
- les primes (« +20 », « +80 + carte ») ;
- la carte à collectionner dans le cartel.

Le code reste branché : les gains sont toujours enregistrés dans la banque. Avec `true`, tout réapparaît.

## 10. Lancer le projet

Il faut Node.js 20.19 ou plus récent (exigé par Vite 8).

```bash
npm install
npm run dev          # serveur de développement : http://localhost:5173
npm run build        # build de production dans dist/
npm run preview      # sert le build localement
npm run lint         # oxlint
```

Scripts de vérification des espaces d'Helios :

```bash
npm run check:data     # cohérence des données statiques
npm run check:casino   # simule les jeux et affiche leur taux de redistribution
npm run check:chronos  # vérifie que Chronos comprend les questions types
npm run data:nova      # régénère nova_history.json
```

**Déploiement.** C'est une application d'une seule page, servie en fichiers statiques. Sur **Vercel**, `vercel.json` renvoie toutes les adresses vers `index.html` : il suffit d'importer le dépôt, avec la commande de build `npm run build` et le dossier de sortie `dist`. Sur Netlify, `public/_redirects` fait la même chose.

## 11. Choix et limites

- **L'aile est une page à part.** Mettre le labyrinthe dans la même scène que le musée chargerait deux mondes 3D à la fois (lumières, ombres, post-traitement). Nous avons préféré deux pages reliées par la marche et un fondu au noir : on franchit la porte à pied, l'aile apparaît, et on revient au même endroit.
- **Ada reste la voix des jeux 2D.** Dans les pages des œuvres vivantes et dans la fin secrète, c'est encore Ada, la conservatrice, qui parle. Ses textes tutoient le visiteur, alors que l'agent le vouvoie : il faudrait les réécrire pour n'avoir qu'un seul guide partout.
- **Des espaces masqués, mais encore accessibles par leur adresse.** Helios a construit tout un « Salon de la Sérendipité » autour du musée : banque d'Éclats, cartes à collectionner, casino, guide « Chronos ». Il est décrit dans [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md). Pour garder un musée épuré, ces espaces ne sont plus reliés au musée, mais rien n'est supprimé : `/salon`, `/boutique`, `/album`, `/profil`, `/atelier`, `/coulisses` et `/charte` répondent toujours.
- **La fluidité n'a pas été mesurée.** Le parcours a été vérifié dans un navigateur sans fenêtre, où le nombre d'images par seconde n'est pas représentatif. Sur un petit écran, le post-traitement est déjà coupé.
- **Devant un tableau, le guide est parfois au bord de l'image**, selon la largeur de l'écran.

## 12. Crédits

- **Équipe** : Sacha ADRIEN et Helios NOIRY.
- **Polices** : Cormorant Garamond, Inter et Plus Jakarta Sans, via Google Fonts (licence SIL Open Font License).
- **Bibliothèques** : React, React Router, Three.js, GSAP, Vite, oxlint.
- **Tout est dessiné pour le projet.** Les tableaux, les pastiches, les reliques, l'Agent 00-Info, les décors et les personnages des mini-jeux sont créés par le code (SVG, canvas, Three.js). Aucune image, aucun modèle 3D, aucune musique ni aucun logo n'est repris. Les tableaux détournés s'inspirent d'œuvres du domaine public (artistes morts depuis plus de 70 ans), repeintes ici.
- **Les parodies sont des clins d'œil** : noms, personnages et emballages sont des contrefaçons « 100 % pas officielles », sans lien avec les marques évoquées.
- **Decathlon** : prototype non officiel réalisé pour le défi de la Nuit de l'Info, sans logo, avec des données marquées « Démo ».

---

## Annexe : les espaces d'Helios (masqués dans le musée)

Ces espaces existent toujours et restent accessibles par leur adresse (voir [§ 11](#11-choix-et-limites)). Leur description ci-dessous reprend celle d'Helios.

### Données statiques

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

### Banque, TCG et casino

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

### IA « Chronos »

Bouton « Demander à Chronos » en bas à droite de toutes les pages. Chronos fonctionne **sans IA externe**
(pas de clé d'API, pas de coût, marche hors ligne) : `src/chronos/cerveau.js` reconnaît le sujet de la question par
mots-clés (`src/chronos/connaissances.js`) et compose la réponse à partir des fiches, de l'historique boursier, des
règles des jeux et de la partie du joueur (solde, album, bonus). Il corrige les fautes de frappe
(`src/chronos/texte.js`, distance de Levenshtein), se souvient du dernier sujet (« qui l'a inventé ? », « et l'année
suivante ? »), répond aux listes, thèmes, records, définitions et à la petite conversation, et propose des questions
adaptées à chaque réponse. L'anecdote secrète d'une invention n'est racontée qu'à qui possède sa carte.
`npm run check:chronos` vérifie 79 questions types, dont des conversations enchaînées.

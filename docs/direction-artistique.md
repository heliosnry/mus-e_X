# Direction artistique — Esthétique Galerie & Maison

Charte graphique de référence (remplace la DA « Néo-Sérendipité 2046 » du cahier des charges, §2).
L'interface s'inspire des catalogues d'exposition et des maisons de couture : silence visuel (espace négatif
généreux), rigueur typographique et finesse des filets de séparation plutôt qu'effets décoratifs.

## 01 — Les 5 règles d'or (sur chaque écran)

1. **Zéro ombre portée** : aucun `box-shadow`. La hiérarchie se construit par l'espacement et des filets de `1px`.
2. **Angles stricts** : `border-radius: 0` pour tous les conteneurs, boutons et visuels.
3. **Jamais de blanc pur ni de noir pur** : fond blanc cassé galerie `#F9F8F6`, texte noir encre `#121212`.
4. **Respiration** : marges latérales larges (8 % à 12 % sur ordinateur) et espacements verticaux généreux.
5. **Transitions lentes** : animations et survols de `0.5s` à `0.7s`, courbe `ease-out`, sans rebond ni clignotement.

## 02 — Palette (quasi monochrome)

| Rôle | Nom | Hex | Usage |
|---|---|---|---|
| Fond principal | Albâtre Galerie | `#F9F8F6` | Arrière-plan global |
| Fond secondaire | Pierre Claire | `#F1EFEA` | Alternance de sections, encadrés, pied de page |
| Texte & actions | Encre Charbon | `#121212` | Titres, textes, boutons principaux, filets forts |
| Texte secondaire | Gris Minéral | `#6E6D6A` | Légendes, dates, métadonnées, sur-titres |
| Filets & bordures | Lin Doux | `#E2E0D8` | Lignes de séparation de 1px, bordures de tableaux |
| Accent unique | Laiton Brossé | `#9A8468` | Numérotation éditoriale, états actifs, soulignements subtils |

## 03 — Typographie

| Élément | Police | Taille (ordinateur) | Interligne & casse |
|---|---|---|---|
| Titre H1 (hero) | Cormorant Garamond 300 | 56–64px | 1.05, italique ponctuel |
| Titre H2 (section) | Cormorant Garamond 400 | 32–40px | 1.15 |
| Sur-titre & menu | Inter 500 | 11–12px | MAJUSCULES, lettres +0.14em |
| Corps de texte | Inter 400 | 16px | 1.6, 65 caractères max |

## 04 — Composants

1. **Barre de navigation** : hauteur 80px, filet bas `1px #E2E0D8`. Liens à gauche, logotype serif centré, action
   unique à droite. Fond transparent en haut, `#F9F8F6` au défilement.
2. **Grille asymétrique** : 12 colonnes, gouttière 32px ; associer un bloc large (7 col.) à un bloc vertical décalé
   vers le bas (4 col. + 1 col. vide) plutôt que des rangées de cartes identiques.
3. **Visuels & survol** : cadre strict, `overflow: hidden` ; au survol, zoom lent à 1.03 en 0.7s.
4. **Cartel descriptif** : sous chaque visuel, filet supérieur `1px #121212`, titre serif à gauche, catégorie ou date
   en Gris Minéral à droite.
5. **Index accordéon** : lignes séparées par `1px #E2E0D8`, numéro (`01`), titre H2 à gauche, signe `+` fin à droite.

Boutons de référence : bouton plein Encre Charbon en majuscules espacées (« DÉCOUVRIR LA SÉLECTION ») et lien
souligné avec flèche (« CONSULTER LE CATALOGUE → »).

## 05 — Checklist avant mise en ligne

- Contraste minimum 4.5:1 (garanti par `#121212` sur `#F9F8F6`).
- Paragraphes limités à 65–70 caractères (`max-width: 60ch`).
- Mobile : grilles sur 1 colonne sous 768px, marges latérales de 20px minimum, H1 réduit à 36px.

## Adaptation au Salon de la Sérendipité

- **Raretés sans couleurs vives** : elles se distinguent par le cadre et la typographie — Standard (filet Lin),
  Brevet Lépine (filet Laiton + mention « Certifié Lépine »), Hasard Heureux (double filet Laiton), Holographique
  2046 (filet Laiton + lueur nacrée lente qui suit le curseur), Anomalie Secrète (carte inversée Encre Charbon).
- **Gains et pertes** : signalés par le signe (+ / −) et la typographie (Laiton pour un gain, Gris Minéral pour une
  perte), pas par du vert et du rouge.
- **Animations** : fondus, montées lentes, tracés de filets et retournements de cartes en 0.6–0.7s `ease-out`.
  Pas de particules, de secousses ni de clignotements.

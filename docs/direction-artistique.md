# Direction artistique — Design system hybride « CGI × iGaming »

Remplace la charte « Galerie & Maison » (toujours consultable dans l'historique Git).
Objectif : garder la rigueur et la palette de CGI tout en adoptant l'ergonomie des plateformes de jeu
(Stake, Betclic, Winamax…) : fond sombre, actions très visibles, sensation tactile.

## 1. Synthèse

| Élément | Codes casino / iGaming | Charte CGI | Application hybride |
|---|---|---|---|
| Fond principal | Noir bleuté `#0B0E14` | Blanc / gris clair | Dark Slate CGI `#0E1018` avec subtiles lueurs violettes radiales |
| Cartes / conteneurs | Gris nuit + bordure fine | Blocs structurés nets | Surfaces `#171A26`, bordure `rgba(255,255,255,0.08)`, grille stricte |
| Action (CTA) | Vert néon ou or | Rouge `#E31937` | Dégradé signature `#E31937 → #6E2585`, halo rouge maîtrisé |
| Forme des boutons | Pilule ou 12px, effet 3D | Rectangulaire 4px, plat | Rayon 8px, léger biseau 3D et transition lumineuse |
| Badges & récompenses | Or métallique, néon | Pictogrammes minimalistes | Pilules rouge CGI pour LIVE, or ambré `#F5B041` pour VIP |
| Typographie | ExtraBold, condensée, chiffres alignés | Sans-serif institutionnelle | Plus Jakarta Sans (titres, scores) + Inter (textes, labels) |

## 2. Palette

| Rôle | Hex |
|---|---|
| Fond Dark Slate | `#0E1018` |
| Surfaces | `#171A26` (survol `#1E2232`) |
| Rouge CGI (action, LIVE, pertes, krach) | `#E31937` — biseau `#8E0E22` |
| Prune CGI (fin du dégradé) | `#6E2585` |
| Violet CGI (secondaire) | `#5236AB` |
| Or ambré (gains, VIP, jackpot) | `#F5B041` sur fond `#1D192B` |
| Texte | `#FFFFFF`, secondaire `#A3A8BC` |

## 3. Boutons (trois niveaux)

- **Primaire — « Action / Lancer / Débloquer »** (`.btn--plein`) : dégradé rouge CGI → prune, biseau
  `border-bottom: 3px solid #8E0E22` qui s'enfonce au clic, halo `rgba(227,25,55,0.4)`, rayon 8px.
- **Secondaire — « Explorer / Détails »** (`.btn--lien`) : fond `rgba(82,54,171,0.16)`, bordure 1px `#5236AB`,
  texte blanc ; se remplit en violet au survol (180ms).
- **Spécial — « Jackpot / Récompense / VIP »** (`.btn--vip`) : fond `#1D192B`, bordure et texte or `#F5B041`.

## 4. Codes iGaming repris

- Badges flottants : `LIVE` (rouge, point qui pulse), `NOUVEAU` (violet), `HOT`, `VIP` / jackpot (or).
- Chiffres alignés (`tabular-nums`) pour soldes, mises, multiplicateurs et totaux.
- Cartes de jeu verticales 3:4 dans le Salon, micro-élévation au survol.
- Tables de cartes : tapis de feutre sombre teinté prune, liseré or.

## 5. Éléments fournis

- **Croupier Chronos** (`public/jeux/chronos-croupier.webp`) : zoom léger au survol, zoom et lueur de l'œil
  doré à chaque réplique.
- **Dos de carte** (`public/jeux/dos-carte.webp`) : métal brossé noir, cadre argent, accents rouges lumineux.
  La face des cartes est dessinée en CSS dans le même style (composant `CarteCasino`).

import EclatToken from '../components/EclatToken.jsx'
import Capsule from '../components/Capsule.jsx'
import TcgCard from '../components/TcgCard.jsx'
import Index from '../components/Index.jsx'
import { PALETTE, RARETES } from '../config/rarities.js'
import { CAPSULES } from '../config/capsules.js'
import { getCarte } from '../data/index.js'

// Une vraie carte de museum_data.json par niveau de rareté.
const EXEMPLES = ['inv_02', 'inv_04', 'inv_09', 'inv_15', 'sec_21'].map(getCarte)

const REGLES = [
  ['Zéro ombre portée', 'La hiérarchie se construit par l’espacement et des filets de 1px.'],
  ['Angles stricts', 'Aucun arrondi : conteneurs, boutons et visuels ont des angles droits.'],
  ['Ni blanc ni noir purs', 'Fond Albâtre Galerie, texte Encre Charbon : un contraste adouci.'],
  ['Respiration', 'Marges latérales de 8 à 12 % et espacements verticaux généreux.'],
  ['Transitions lentes', '0,5 à 0,7 s, courbe ease-out, sans rebond ni clignotement.'],
]

/** Charte graphique « Galerie & Maison » : référence visuelle de tous les composants. */
export default function Charte() {
  return (
    <div className="conteneur section charte">
      <header className="charte__entete">
        <p className="surtitre">Direction artistique &amp; système de design</p>
        <h1>
          Charte <em>Galerie &amp; Maison</em>
        </h1>
        <p className="hero__chapo">
          L'interface s'inspire des catalogues d'exposition et des maisons de couture : silence visuel, rigueur
          typographique et finesse des filets plutôt qu'effets décoratifs.
        </p>
      </header>

      <section aria-labelledby="t-regles">
        <p className="numero-editorial">01</p>
        <h2 id="t-regles">Les cinq règles d'or</h2>
        <ol className="regles">
          {REGLES.map(([titre, texte]) => (
            <li key={titre}>
              <span className="regles__titre">{titre}</span>
              <span className="doux">{texte}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="t-palette">
        <p className="numero-editorial">02</p>
        <h2 id="t-palette">Palette chromatique</h2>
        <div className="palette">
          {PALETTE.map((c) => (
            <div key={c.hex} className="pastille">
              <div className="pastille__couleur" style={{ background: c.hex }} />
              <div className="cartel">
                <span className="cartel__titre">{c.nom}</span>
                <span className="cartel__meta">{c.hex}</span>
              </div>
              <p className="doux petit">{c.role} — {c.usage}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="t-typo">
        <p className="numero-editorial">03</p>
        <h2 id="t-typo">Système typographique</h2>
        <div className="typos">
          <div className="typo">
            <p className="surtitre">Titres — Cormorant Garamond</p>
            <p className="typo__specimen">
              Ciseaux génétiques <em>CRISPR</em>
            </p>
          </div>
          <div className="typo">
            <p className="surtitre">Interface &amp; lecture — Inter</p>
            <p>Mécanisme de défense bactérien découvert en étudiant des ferments lactiques.</p>
            <p className="surtitre">Sur-titre · menu · 2006 — 2046</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="t-composants">
        <p className="numero-editorial">04</p>
        <h2 id="t-composants">Composants</h2>
        <div className="specimens">
          <div className="specimens__boutons">
            <button className="btn btn--plein" type="button">Découvrir la sélection</button>
            <button className="btn btn--lien" type="button">Consulter le catalogue</button>
          </div>
          <div className="cartel">
            <span className="cartel__titre">Étude n° 04 — Ciseaux génétiques</span>
            <span className="cartel__meta">Édition 2012</span>
          </div>
          <Index
            elements={[
              { to: '/salon', titre: 'Index accordéon', texte: 'Numéro, titre serif, signe fin.' },
              { to: '/boutique', titre: 'Deuxième ligne', texte: 'Séparée par un filet Lin Doux.' },
            ]}
          />
          <div className="specimens__objets">
            <div className="objet">
              <div className="vitrine vitrine--petite">
                <EclatToken size={96} />
              </div>
              <div className="cartel">
                <span className="cartel__titre">Éclat de Mémoire</span>
                <span className="cartel__meta">Monnaie</span>
              </div>
            </div>
            {['archives', 'horizon', 'serendipite'].map((t) => (
              <div key={t} className="objet">
                <div className="vitrine vitrine--petite">
                  <Capsule type={t} showLabel={false} />
                </div>
                <div className="cartel">
                  <span className="cartel__titre">{CAPSULES[t].nom}</span>
                  <span className="cartel__meta">{CAPSULES[t].prix ? `${CAPSULES[t].prix} Éclats` : 'Casino'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="t-raretes">
        <p className="numero-editorial">05</p>
        <h2 id="t-raretes">Les cinq niveaux de rareté</h2>
        <p className="doux">Sans couleurs vives : la rareté se lit dans le cadre et la typographie.</p>
        <div className="cartes">
          {EXEMPLES.map((c) => (
            <div key={c.id} className="cartes__item">
              <TcgCard card={c} numero={c.numero} />
              <div className="cartel">
                <span className="cartel__titre">{c.rarity}</span>
                <span className="cartel__meta">{RARETES[c.rarity].taux ? `${RARETES[c.rarity].taux * 100} %` : '0,5–2 %'}</span>
              </div>
              <p className="doux petit">{RARETES[c.rarity].effet}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

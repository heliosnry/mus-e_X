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
  ['Fond Dark Slate', 'Fond #0E1018 avec de subtiles lueurs violettes radiales ; surfaces #171A26 à bordure fine.'],
  ['Dégradé signature', 'Les actions principales passent du rouge CGI #E31937 au prune #6E2585.'],
  ['Boutons tactiles', 'Rayon de 8px, biseau 3D qui s’enfonce au clic, halo lumineux maîtrisé.'],
  ['Badges iGaming', 'LIVE en rouge CGI, VIP et jackpots en or ambré #F5B041.'],
  ['Chiffres alignés', 'Plus Jakarta Sans pour les titres et scores, Inter pour les textes, chiffres tabulaires.'],
]

/** Charte graphique « CGI × iGaming » : référence visuelle de tous les composants. */
export default function Charte() {
  return (
    <div className="conteneur section charte">
      <header className="charte__entete">
        <p className="surtitre">Direction artistique &amp; design system</p>
        <h1>
          Charte <em>CGI × iGaming</em>
        </h1>
        <p className="hero__chapo">
          La rigueur et la palette de CGI, l'ergonomie des plateformes de jeu : fond sombre, actions très visibles,
          sensation tactile.
        </p>
      </header>

      <section aria-labelledby="t-regles">
        <p className="numero-editorial">01</p>
        <h2 id="t-regles">Les principes</h2>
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
            <p className="surtitre">Titres &amp; scores — Plus Jakarta Sans</p>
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
            <button className="btn btn--plein" type="button">Lancer la partie</button>
            <button className="btn btn--lien" type="button">Explorer</button>
            <button className="btn btn--vip" type="button">Jackpot</button>
            <span className="badge badge--live">Live</span>
            <span className="badge badge--vip">VIP</span>
            <span className="badge badge--nouveau">Nouveau</span>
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
        <p className="doux">Chaque rareté a son cadre et sa lueur ; survolez la carte Holographique.</p>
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

import EclatToken from '../components/EclatToken.jsx'
import Capsule from '../components/Capsule.jsx'
import TcgCard from '../components/TcgCard.jsx'
import { PALETTE, RARETES } from '../config/rarities.js'

// Cartes d'exemple pour valider les 5 traitements de rareté.
// Les vraies données arriveront avec museum_data.json (étape 2).
const EXEMPLES = [
  { id: 'demo_01', title: 'Smartphone tactile', year: 2007, rarity: 'Standard', stats: { impact: 92, serendipity: 30 }, public_summary: "Un écran multitouch remplace le clavier et met internet dans toutes les poches.", numero: '01/20' },
  { id: 'inv_04', title: 'Ciseaux Génétiques CRISPR-Cas9', year: 2012, rarity: 'Brevet Lépine', stats: { impact: 96, serendipity: 78 }, public_summary: "Outil moléculaire permettant de modifier l'ADN avec une précision inédite.", numero: '04/20' },
  { id: 'demo_09', title: 'Vaccins à ARNm', year: 2020, rarity: 'Hasard Heureux', stats: { impact: 94, serendipity: 82 }, public_summary: "Des décennies de recherche discrète deviennent une réponse mondiale en moins d'un an.", numero: '09/20' },
  { id: 'demo_17', title: 'Fusion à gain net', year: 2034, rarity: 'Holographique 2046', stats: { impact: 99, serendipity: 55 }, public_summary: "Projection 2046 : la première centrale de démonstration injecte du courant sur le réseau.", numero: '17/20' },
  { id: 'sec_21', title: "Le Bug de l'An 2038", year: 2038, rarity: 'Anomalie Secrète', stats: { impact: 66, serendipity: 99 }, public_summary: "Le 19 janvier 2038, les horloges Unix 32 bits retournent en 1901. Faille temporelle détectée.", numero: '21/20' },
]

export default function Charte() {
  return (
    <div className="conteneur section charte">
      <header className="charte__entete">
        <p className="surtitre">Direction artistique</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Charte « Néo-Sérendipité 2046 »</h1>
        <p className="doux">
          Musée technologique nocturne × salon privé de casino × brevets du Concours Lépine. Cette page sert de
          référence visuelle pendant toute la nuit : chaque composant réutilisable y est présenté.
        </p>
      </header>

      {/* --- Palette --- */}
      <section aria-labelledby="t-palette">
        <h2 id="t-palette">A. Palette chromatique</h2>
        <div className="palette">
          {PALETTE.map((c) => (
            <div key={c.hex} className="verre pastille">
              <div className="pastille__couleur" style={{ background: c.hex }} />
              <div className="pastille__info">
                <span className="surtitre" style={{ color: 'var(--texte-doux)' }}>{c.role}</span>
                <strong className="titre">{c.nom}</strong>
                <code className="mono">{c.hex}</code>
                <p className="doux">{c.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Typographie --- */}
      <section aria-labelledby="t-typo">
        <h2 id="t-typo">Système typographique</h2>
        <div className="typos">
          <div className="verre typo">
            <span className="surtitre">Titres & inventions</span>
            <p className="titre" style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>Space Grotesk</p>
            <p className="titre">Ciseaux Génétiques CRISPR-Cas9</p>
          </div>
          <div className="verre typo">
            <span className="surtitre">Lecture des fiches</span>
            <p style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>Plus Jakarta Sans</p>
            <p className="doux">Mécanisme de défense bactérien découvert en étudiant des ferments lactiques.</p>
          </div>
          <div className="verre typo">
            <span className="surtitre">Dates, multiplicateurs, n° de série</span>
            <p className="mono" style={{ fontSize: 'var(--fs-xl)', fontWeight: 700 }}>JetBrains Mono</p>
            <p className="mono">2006–2046 · ×7.77 · 21/20</p>
          </div>
        </div>
      </section>

      {/* --- Éléments clés --- */}
      <section aria-labelledby="t-elements">
        <h2 id="t-elements">B. Éléments clés</h2>
        <div className="elements">
          <div className="verre element element--jeton">
            <EclatToken size={120} />
            <div>
              <h3>Éclat de Mémoire</h3>
              <p className="doux">Jeton octogonal en laiton brossé serti d'un cœur lumineux cyan gravé d'une ampoule.</p>
              <div className="hero__actions">
                <button className="btn btn--or" type="button">+100 Éclats</button>
                <button className="btn btn--emeraude" type="button">Miser</button>
                <button className="btn btn--cyan" type="button">Demander à Chronos</button>
              </div>
            </div>
          </div>
          <div className="verre element element--capsules">
            <Capsule type="archives" />
            <Capsule type="horizon" />
            <Capsule type="serendipite" />
          </div>
        </div>
      </section>

      {/* --- Raretés --- */}
      <section aria-labelledby="t-raretes">
        <h2 id="t-raretes">Les 5 niveaux de rareté</h2>
        <p className="doux">Survolez la carte Holographique 2046 pour voir le reflet prisme interactif.</p>
        <div className="cartes">
          {EXEMPLES.map((c) => (
            <div key={c.id} className="cartes__item">
              <TcgCard card={c} numero={c.numero} />
              <div className="cartes__legende">
                <strong className="titre">{c.rarity}</strong>
                <span className="mono doux">
                  {RARETES[c.rarity].taux ? `${RARETES[c.rarity].taux * 100} %` : '0,5–2 %'}
                </span>
                <p className="doux">{RARETES[c.rarity].effet}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Planche de référence --- */}
      <section aria-labelledby="t-planche">
        <h2 id="t-planche">Planche visuelle officielle</h2>
        <figure className="verre planche">
          <img src="/da/moodboard.png" alt="Planche de DA : palette, jeton Éclat de Mémoire, 3 capsules temporelles et 5 cadres de rareté" />
          <figcaption className="doux">Référence d'origine utilisée pour construire les composants ci-dessus.</figcaption>
        </figure>
      </section>
    </div>
  )
}

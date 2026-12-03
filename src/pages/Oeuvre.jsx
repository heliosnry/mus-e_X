import { Link, useParams } from 'react-router-dom'
import { MUSEE, getCarte, getSalle } from '../data/index.js'
import { useBanque } from '../banque/contexte.js'
import { RARETES } from '../config/rarities.js'
import Barre from '../components/Barre.jsx'
import Statut from '../components/Statut.jsx'
import Introuvable from './Introuvable.jsx'

/**
 * Fiche d'une œuvre. Lire la fiche rapporte +20 Éclats (une seule fois)
 * et ouvre l'archive secrète (#archives), vers laquelle pointent les cartes TCG.
 */
export default function Oeuvre() {
  const { id } = useParams()
  const carte = getCarte(id)
  if (!carte) return <Introuvable />
  if (!carte.salle) return <ArchiveScellee carte={carte} />
  return <Fiche carte={carte} />
}

function Fiche({ carte }) {
  const { aLu, lire } = useBanque()
  const salle = getSalle(carte.salle)
  const lue = aLu(carte.id)
  const i = salle.inventions.indexOf(carte.id)
  const precedente = getCarte(salle.inventions[i - 1])
  const suivante = getCarte(salle.inventions[i + 1])

  return (
    <div className="conteneur section fiche">
      <nav className="fil mono" aria-label="Fil d'Ariane">
        <Link to="/musee">Musée</Link> / <Link to={`/musee/salle/${salle.id}`}>Salle {salle.numero}</Link> /{' '}
        <span>{carte.numero}</span>
      </nav>

      <article className="fiche__grille">
        <div className="verre fiche__texte">
          <p className="surtitre">
            Fiche {carte.numero} · {salle.nom}
          </p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>{carte.title}</h1>
          <p className="fiche__meta mono">
            <span className="or">{carte.year}</span>
            <Statut statut={carte.statut} />
            <span style={{ color: RARETES[carte.rarity].couleur }}>{carte.rarity}</span>
          </p>
          <p className="doux">{carte.origine}</p>
          <p className="fiche__description">{carte.description}</p>

          {lue ? (
            <p className="fiche__lue mono">✓ Fiche lue · +{MUSEE.recompenses.lecture_oeuvre} Éclats encaissés</p>
          ) : (
            <button type="button" className="btn btn--or" onClick={() => lire(carte)}>
              J'ai lu la fiche · +{MUSEE.recompenses.lecture_oeuvre} Éclats
            </button>
          )}
        </div>

        <aside className="verre fiche__stats" aria-label="Indicateurs">
          <div className="fiche__fenetre blueprint" aria-hidden="true">
            <span className="mono">{carte.numero}</span>
          </div>
          <Indicateur label="Impact Humain" valeur={carte.stats.impact} />
          <Indicateur label="Indice de Sérendipité" valeur={carte.stats.serendipity} type="serendipite" />
        </aside>
      </article>

      <section id="archives" className={`verre archive${lue ? '' : ' archive--fermee'}`} aria-labelledby="t-archive">
        <h2 id="t-archive">Archive secrète</h2>
        {lue ? (
          <p>{carte.archive_secrete}</p>
        ) : (
          <p className="doux">🔒 Lisez la fiche ci-dessus pour ouvrir cette archive.</p>
        )}
      </section>

      <nav className="pagination" aria-label="Autres fiches de la salle">
        {precedente ? <Link to={`/musee/${precedente.id}`}>← {precedente.title}</Link> : <span />}
        {suivante ? (
          <Link to={`/musee/${suivante.id}`}>{suivante.title} →</Link>
        ) : (
          <Link to={`/musee/salle/${salle.id}#quiz`}>Passer au quiz de la salle →</Link>
        )}
      </nav>
    </div>
  )
}

function Indicateur({ label, valeur, type = 'impact' }) {
  return (
    <div className={`indicateur indicateur--${type}`}>
      <span className="doux">{label}</span>
      <span className="mono">{valeur}/100</span>
      <Barre valeur={valeur} total={100} label={label} />
    </div>
  )
}

/** Cartes secrètes 21/20–25/20 : elles ne s'exposent pas, elles se méritent (étape 7). */
function ArchiveScellee({ carte }) {
  return (
    <section className="conteneur section">
      <div className="verre a-venir archive-scellee">
        <p className="surtitre" style={{ color: 'var(--neon-glitch)' }}>Anomalie détectée · {carte.numero}</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Archive scellée</h1>
        <p className="doux">Cette archive n'appartient à aucune salle du musée. Un indice circule :</p>
        <blockquote className="mono">« {carte.indice} »</blockquote>
        <Link to="/musee" className="btn btn--cyan">Retour au musée</Link>
      </div>
    </section>
  )
}

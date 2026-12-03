import { Link, useParams } from 'react-router-dom'
import { SALLES, getSalle } from '../data/index.js'
import { useBanque } from '../banque/contexte.js'
import Barre from '../components/Barre.jsx'
import Quiz from '../components/Quiz.jsx'
import Statut from '../components/Statut.jsx'
import Introuvable from './Introuvable.jsx'

/** Une salle d'exposition : ses 5 œuvres puis son quiz. */
export default function Salle() {
  const { salleId } = useParams()
  const salle = getSalle(salleId)
  const { aLu } = useBanque()
  if (!salle) return <Introuvable quoi="Cette salle" />

  const i = SALLES.findIndex((s) => s.id === salle.id)
  const precedente = SALLES[i - 1]
  const suivante = SALLES[i + 1]
  const lues = salle.oeuvres.filter((o) => aLu(o.id)).length

  return (
    <div className="conteneur section salle">
      <nav className="fil mono" aria-label="Fil d'Ariane">
        <Link to="/musee">Musée</Link> / <span>Salle {salle.numero}</span>
      </nav>

      <header>
        <p className="surtitre">Salle {salle.numero} · {salle.periode.join('–')}</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>{salle.nom}</h1>
        <p className="doux">{salle.description}</p>
        <Barre valeur={lues} total={salle.oeuvres.length} label="Fiches lues dans cette salle" />
        <p className="mono doux petit">{lues}/{salle.oeuvres.length} fiches lues</p>
      </header>

      <ul className="oeuvres">
        {salle.oeuvres.map((o) => (
          <li key={o.id}>
            <Link to={`/musee/${o.id}`} className={`verre oeuvre-tuile${aLu(o.id) ? ' oeuvre-tuile--lue' : ''}`}>
              <span className="mono oeuvre-tuile__meta">
                {o.numero} · {o.year}
                <Statut statut={o.statut} />
              </span>
              <strong className="titre">{o.title}</strong>
              <span className="doux">{o.public_summary}</span>
              <span className="oeuvre-tuile__etat mono">{aLu(o.id) ? '✓ Lue · archive ouverte' : 'Lire la fiche →'}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Quiz key={salle.id} salle={salle} />

      <nav className="pagination" aria-label="Autres salles">
        {precedente ? <Link to={`/musee/salle/${precedente.id}`}>← {precedente.nom}</Link> : <span />}
        {suivante && <Link to={`/musee/salle/${suivante.id}`}>{suivante.nom} →</Link>}
      </nav>
    </div>
  )
}

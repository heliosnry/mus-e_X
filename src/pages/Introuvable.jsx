import { Link } from 'react-router-dom'

/** Identifiant de salle ou de fiche inconnu dans le musée. */
export default function Introuvable({ quoi = 'Cette fiche' }) {
  return (
    <section className="conteneur section">
      <div className="verre a-venir">
        <p className="surtitre">Archive introuvable</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>{quoi} n'existe dans aucune décennie</h1>
        <p className="doux">Le lien est peut-être mal recopié.</p>
        <Link to="/musee" className="btn btn--cyan">Retour au musée</Link>
      </div>
    </section>
  )
}

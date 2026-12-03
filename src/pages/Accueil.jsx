import { Link } from 'react-router-dom'
import Capsule from '../components/Capsule.jsx'

export default function Accueil() {
  return (
    <section className="conteneur hero">
      <div>
        <p className="surtitre">Musée des Réussites de l'Humanité</p>
        <h1>
          Le Salon de la <span style={{ color: 'var(--emeraude)' }}>Sérendipité</span> &amp; TCG
        </h1>
        <p className="doux hero__texte">
          Explorez 40 ans d'inventions de <span className="mono">2006</span> à <span className="mono">2046</span>,
          gagnez des Éclats de Mémoire, tentez votre chance au salon et complétez l'Album d'Archiviste.
        </p>
        <div className="hero__actions">
          <Link to="/musee" className="btn btn--emeraude">Entrer dans le musée</Link>
          <Link to="/charte" className="btn btn--cyan">Voir la charte DA</Link>
        </div>
      </div>
      <div className="hero__capsules" aria-hidden="true">
        <Capsule type="archives" showLabel={false} />
        <Capsule type="horizon" showLabel={false} />
        <Capsule type="serendipite" showLabel={false} />
      </div>
    </section>
  )
}

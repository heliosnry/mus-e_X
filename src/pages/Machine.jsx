import { Link } from 'react-router-dom'
import MachineASous from '../components/MachineASous.jsx'

/** La machine à sous, accessible depuis le Salon. */
export default function Machine() {
  return (
    <section className="conteneur section faille">
      <nav className="fil mono" aria-label="Fil d'Ariane" style={{ justifySelf: 'start' }}>
        <Link to="/salon">Salon</Link> / <span>Machine à sous</span>
      </nav>
      <header className="faille__entete">
        <p className="surtitre">Salon de la Sérendipité</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>La Faille Temporelle</h1>
        <p className="doux">Trois rouleaux, six symboles d'inventions. Le sablier ⌛ est le plus précieux.</p>
      </header>
      <MachineASous />
    </section>
  )
}

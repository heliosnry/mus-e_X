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
        <h1>La Faille Temporelle</h1>
        <p className="doux">5 rouleaux, 10 lignes de paiement, joker ★, tours gratuits ◎ et jackpot progressif ⧗.</p>
      </header>
      <MachineASous />
    </section>
  )
}

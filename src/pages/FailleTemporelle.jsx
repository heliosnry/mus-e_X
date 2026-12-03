import { Link } from 'react-router-dom'
import MachineASous from '../components/MachineASous.jsx'

/** Page 404 « Faille Temporelle » : la machine à sous s'y cache aussi. */
export default function FailleTemporelle() {
  return (
    <section className="conteneur section faille">
      <header className="faille__entete">
        <p className="surtitre" style={{ color: 'var(--neon-glitch)' }}>Erreur 404 · Faille temporelle</p>
        <h1 className="faille__titre" style={{ fontSize: 'var(--fs-2xl)' }}>Cette page n'existe dans aucune décennie…</h1>
        <p className="doux">…mais une vieille machine à sous y a été oubliée. Deux sabliers ⌛ ouvrent la faille.</p>
      </header>
      <MachineASous />
      <Link to="/" className="btn btn--cyan">Revenir en 2046</Link>
    </section>
  )
}

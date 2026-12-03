import { Link } from 'react-router-dom'
import MachineASous from '../components/MachineASous.jsx'

/** Page 404 « Faille Temporelle » : la machine à sous s'y cache aussi. */
export default function FailleTemporelle() {
  return (
    <section className="conteneur section faille">
      <header className="faille__entete">
        <p className="surtitre">Erreur 404 · Faille temporelle</p>
        <h1 className="faille__titre">Cette page n'existe dans aucune décennie…</h1>
        <p className="doux">…mais une vieille machine à sous y a été oubliée. Alignez trois 7 pour ouvrir la faille.</p>
      </header>
      <MachineASous />
      <Link to="/" className="btn btn--lien">Revenir en 2046</Link>
    </section>
  )
}

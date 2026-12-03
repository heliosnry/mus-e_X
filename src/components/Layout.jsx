import { NavLink, Outlet, Link } from 'react-router-dom'
import EclatToken from './EclatToken.jsx'

const LIENS = [
  { to: '/musee', label: 'Musée' },
  { to: '/salon', label: 'Salon de la Sérendipité' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/album', label: 'Album' },
  { to: '/charte', label: 'Charte DA' },
]

/** Coque de l'application : en-tête vitré, navigation, solde d'Éclats, pied de page. */
export default function Layout() {
  // Le solde réel arrivera à l'étape 3 (localStorage).
  const solde = 0

  return (
    <>
      <a href="#contenu" className="sr-only">Aller au contenu</a>
      <header className="entete">
        <div className="conteneur entete__inner">
          {/* Le logo deviendra le déclencheur du Coffre Concours Lépine (7 clics, étape 7) */}
          <Link to="/" className="logo" aria-label="Accueil — Le Salon de la Sérendipité">
            <EclatToken size={38} title="" />
            <span className="logo__nom">
              Salon de la Sérendipité
              <small>MUSÉE · 2006–2046</small>
            </span>
          </Link>

          <nav className="nav" aria-label="Navigation principale">
            {LIENS.map((l) => (
              <NavLink key={l.to} to={l.to}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="solde" aria-label={`${solde} Éclats de Mémoire`}>
            <EclatToken size={24} title="" />
            <span>{solde.toLocaleString('fr-FR')}</span>
          </div>
        </div>
      </header>

      <main id="contenu">
        <Outlet />
      </main>

      <footer className="pied">
        <div className="conteneur pied__inner">
          <span>Nuit de l'Informatique — Le Salon de la Sérendipité &amp; TCG (2006–2046)</span>
          {/* Bouton discret « Mode Inspecteur » : branché à l'étape 8 (?jury=1) */}
          <span className="mono">v0.2 · étape 2</span>
        </div>
      </footer>
    </>
  )
}

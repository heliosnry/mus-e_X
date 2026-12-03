import { useEffect } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import EclatToken from './EclatToken.jsx'
import { useBanque } from '../banque/contexte.js'

const LIENS = [
  { to: '/musee', label: 'Musée' },
  { to: '/salon', label: 'Salon de la Sérendipité' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/album', label: 'Album' },
  { to: '/charte', label: 'Charte DA' },
]

/** Coque de l'application : en-tête vitré, navigation, solde d'Éclats, pied de page. */
export default function Layout() {
  const { solde, gain } = useBanque()
  const { pathname, hash } = useLocation()

  // Changement de page : on remonte en haut, sauf si le lien vise une ancre (#archives, #quiz).
  useEffect(() => {
    const cible = hash && document.getElementById(hash.slice(1))
    if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo(0, 0)
  }, [pathname, hash])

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

          <div className="solde" role="status" aria-label={`${solde} Éclats de Mémoire`}>
            <EclatToken size={24} title="" />
            <span>{solde.toLocaleString('fr-FR')}</span>
            {/* La clé change à chaque gain : React recrée l'élément et l'animation repart. */}
            {gain && (
              <span key={gain.cle} className={`solde__gain${gain.montant < 0 ? ' solde__gain--perte' : ''}`} aria-hidden="true">
                {gain.montant > 0 ? '+' : ''}
                {gain.montant}
              </span>
            )}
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
          <span className="mono">v0.3 · étape 3</span>
        </div>
      </footer>
    </>
  )
}

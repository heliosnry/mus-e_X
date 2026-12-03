import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import EclatToken from './EclatToken.jsx'
import BonusQuotidien from './BonusQuotidien.jsx'
import CoffreLepine from './CoffreLepine.jsx'
import CompteurAnime from './CompteurAnime.jsx'
import Chronos from './Chronos.jsx'
import { useBanque } from '../banque/contexte.js'
import { COFFRE } from '../config/casino.js'

const LIENS = [
  { to: '/musee', label: 'Musée' },
  { to: '/salon', label: 'Salon de la Sérendipité' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/album', label: 'Album' },
  { to: '/charte', label: 'Charte DA' },
]

/** Coque de l'application : en-tête vitré, navigation, solde d'Éclats, pied de page. */
export default function Layout() {
  const { solde, gain, ouvrirCoffre } = useBanque()
  const { pathname } = useLocation()
  const clics = useRef([])
  const [coffre, setCoffre] = useState(null) // { butin } quand la fenêtre est ouverte

  // Changement de page : on remonte en haut.
  // Accolades obligatoires : scrollTo renvoie une promesse dans les navigateurs récents,
  // et React prendrait toute valeur renvoyée pour une fonction de nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Coffre du Concours Lépine : 7 clics sur le logo en moins de 2,5 secondes.
  function clicLogo() {
    const maintenant = Date.now()
    clics.current = [...clics.current, maintenant].filter((t) => maintenant - t < COFFRE.delaiMs)
    if (clics.current.length >= COFFRE.clics) {
      clics.current = []
      setCoffre({ butin: ouvrirCoffre() })
    }
  }

  return (
    <>
      <a href="#contenu" className="sr-only">Aller au contenu</a>
      <header className="entete">
        <div className="conteneur entete__inner">
          <Link to="/" className="logo" aria-label="Accueil — Le Salon de la Sérendipité" onClick={clicLogo}>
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

          <div className="entete__banque">
            <BonusQuotidien compact />
            <div className="solde" role="status" aria-label={`${solde} Éclats de Mémoire`}>
              <EclatToken size={24} title="" />
              <CompteurAnime valeur={solde} />
              {/* La clé change à chaque mouvement : React recrée l'élément et l'animation repart. */}
              {gain && (
                <span
                  key={`halo-${gain.cle}`}
                  className={`solde__halo${gain.montant < 0 ? ' solde__halo--perte' : ''}`}
                  aria-hidden="true"
                />
              )}
              {gain && (
                <span key={gain.cle} className={`solde__gain${gain.montant < 0 ? ' solde__gain--perte' : ''}`} aria-hidden="true">
                  {gain.montant > 0 ? '+' : ''}
                  {gain.montant}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <main id="contenu">
        <Outlet />
      </main>

      <Chronos />

      {coffre && <CoffreLepine butin={coffre.butin} onFermer={() => setCoffre(null)} />}

      <footer className="pied">
        <div className="conteneur pied__inner">
          <span>Nuit de l'Informatique — Le Salon de la Sérendipité &amp; TCG (2006–2046)</span>
          {/* Bouton discret « Mode Inspecteur » : branché à l'étape 8 (?jury=1) */}
          <span className="mono">v0.4 · données du cahier</span>
        </div>
      </footer>
    </>
  )
}

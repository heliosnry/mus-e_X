import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import EclatToken from './EclatToken.jsx'
import BonusQuotidien from './BonusQuotidien.jsx'
import CoffreLepine from './CoffreLepine.jsx'
import CompteurAnime from './CompteurAnime.jsx'
import Chronos from './Chronos.jsx'
import BoutonSon from './BoutonSon.jsx'
import PanneauJury from './PanneauJury.jsx'
import { useBanque } from '../banque/contexte.js'
import { COFFRE } from '../config/casino.js'

// Charte : 2 à 3 liens à gauche, logotype centré, action unique à droite.
const LIENS = [
  { to: '/quete', label: 'Quête' },
  { to: '/salon', label: 'Salon' },
  { to: '/boutique', label: 'Boutique' },
  { to: '/album', label: 'Album' },
  { to: '/profil', label: 'Profil' },
]

/** Coque de l'application : barre de navigation éditoriale, pied de page, Chronos et coffre caché. */
export default function Layout() {
  const { solde, gain, ouvrirCoffre } = useBanque()
  const { pathname } = useLocation()
  const clics = useRef([])
  const [coffre, setCoffre] = useState(null) // { butin } quand la fenêtre est ouverte
  const [defile, setDefile] = useState(false) // la page a défilé : la barre prend un fond
  const [menuOuvert, setMenuOuvert] = useState(false)
  // Mode Inspecteur : ouvert d'office si l'adresse contient ?jury=1 (cahier §5).
  const [jury, setJury] = useState(() => {
    const auto = new URLSearchParams(window.location.search).get('jury') === '1'
    return { ouvert: auto, auto }
  })

  // Changement de page : on remonte en haut.
  // Accolades obligatoires : scrollTo renvoie une promesse dans les navigateurs récents,
  // et React prendrait toute valeur renvoyée pour une fonction de nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Fond transparent en haut de page, Albâtre dès que l'on défile.
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 8)
    surDefilement()
    window.addEventListener('scroll', surDefilement, { passive: true })
    return () => window.removeEventListener('scroll', surDefilement)
  }, [])

  // Coffre du Concours Lépine : 7 clics sur le logotype en moins de 2,5 secondes.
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
      <header className={`entete${defile ? ' entete--defile' : ''}${menuOuvert ? ' entete--menu' : ''}`}>
        <div className="entete__inner">
          <button
            type="button"
            className="entete__burger"
            aria-expanded={menuOuvert}
            aria-controls="navigation"
            onClick={() => setMenuOuvert((o) => !o)}
          >
            {menuOuvert ? 'Fermer' : 'Menu'}
          </button>

          <nav id="navigation" className="nav" aria-label="Navigation principale" onClick={() => setMenuOuvert(false)}>
            {LIENS.map((l) => (
              <NavLink key={l.to} to={l.to}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <Link to="/" className="logo" aria-label="Accueil — Le Salon de la Sérendipité" onClick={clicLogo}>
            <span className="logo__nom">Salon de la Sérendipité</span>
            <span className="logo__sous-titre">Musée · 2006 — 2046</span>
          </Link>

          <div className="entete__banque">
            <BoutonSon />
            <BonusQuotidien compact />
            <Link to="/album" className="solde" aria-label={`${solde} Éclats de Mémoire — voir l'album`}>
              <EclatToken size={22} title="" />
              <CompteurAnime valeur={solde} />
              <span className="solde__unite">Éclats</span>
              {gain && (
                <span
                  key={gain.cle}
                  className={`solde__gain${gain.montant < 0 ? ' solde__gain--perte' : ''}`}
                  aria-hidden="true"
                >
                  {gain.montant > 0 ? '+' : '−'}
                  {Math.abs(gain.montant)}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <main id="contenu">
        <Outlet />
      </main>

      <Chronos />

      {jury.ouvert && <PanneauJury auto={jury.auto} onFermer={() => setJury({ ouvert: false, auto: false })} />}

      {coffre && <CoffreLepine butin={coffre.butin} onFermer={() => setCoffre(null)} />}

      <footer className="pied">
        <div className="conteneur pied__inner">
          <div>
            <p className="logo__nom">Salon de la Sérendipité</p>
            <p className="doux petit">Nuit de l'Informatique — Musée des Réussites de l'Humanité, 2006–2046.</p>
            <p className="doux petit">Jeu sans argent réel. Les Éclats de Mémoire n'ont aucune valeur hors du musée.</p>
          </div>
          <nav className="pied__liens" aria-label="Liens secondaires">
            <Link to="/musee">Le Musée</Link>
            <Link to="/charte">Charte graphique</Link>
            <Link to="/coulisses">Les coulisses du hasard</Link>
            <Link to="/atelier">Atelier de fusion</Link>
            <button type="button" className="pied__inspecteur" onClick={() => setJury({ ouvert: true, auto: false })}>Mode Inspecteur</button>
          </nav>
          {/* Bouton discret « Mode Inspecteur » : branché à l'étape 8 (?jury=1) */}
          <span className="surtitre pied__version">v0.8 · Musée 3D</span>
        </div>
      </footer>
    </>
  )
}

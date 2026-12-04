import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { INVENTIONS, SALLES } from '../data/index.js'
import '../styles/musee3d.css'

const SALLE = SALLES.find((s) => s.id === 'salle_1')
const ETAGE = { numero: 1, periode: '2006 – 2016', nom: SALLE.nom }

/** Deux œuvres de l'étage 1 tirées au hasard (gauche, droite). */
function tirerDeux() {
  const pool = INVENTIONS.filter((o) => o.salle === 'salle_1')
  const i = Math.floor(Math.random() * pool.length)
  let j = Math.floor(Math.random() * (pool.length - 1))
  if (j >= i) j++
  return [pool[i], pool[j]]
}

export default function Musee3D() {
  const scene = useRef(null)
  const api = useRef(null)
  const racine = useRef(null)
  const etiquettes = useRef({}) // étiquettes HTML suivies par les flèches 3D
  const actions = useRef({}) // derniers gestionnaires (appelés depuis la scène 3D)
  const [oeuvres] = useState(tirerDeux)
  const [phase, setPhase] = useState('chargement') // chargement | porte | ouverture | elan | salle
  const [vue, setVue] = useState('centre') // centre | gauche | droite
  const [enRoute, setEnRoute] = useState(false)
  const [survol, setSurvol] = useState(false)
  const [cartel, setCartel] = useState(null) // index de l'œuvre affichée

  /* Création de la scène 3D (une fois les polices chargées pour les cartels). */
  useEffect(() => {
    let annule = false
    const polices = Promise.all([
      document.fonts.load('300 96px "Cormorant Garamond"'),
      document.fonts.load('500 34px "Cormorant Garamond"'),
    ])
    const delai = new Promise((r) => setTimeout(r, 1500))
    Promise.race([polices, delai])
      .then(() => import('../musee3d/scene.js'))
      .then(({ creerMusee }) => {
        if (annule || !scene.current) return
        api.current = creerMusee(scene.current, {
          oeuvres,
          etage: ETAGE,
          onPhase: setPhase,
          onSurvol: setSurvol,
          onFleche: (cible) => actions.current.aller?.(cible),
          onTableau: (i) => actions.current.tableau?.(i),
          etiquette: (id) => etiquettes.current[id],
        })
        setPhase('porte')
      })
    return () => {
      annule = true
      api.current?.detruire()
      api.current = null
    }
  }, [oeuvres])

  const entrer = () => api.current?.entrer()

  /* Le bouton « Entrer » disparaît : on garde le focus clavier dans le musée. */
  useEffect(() => {
    if (phase === 'salle') racine.current?.focus({ preventScroll: true })
  }, [phase])

  const aller = (cible) => {
    if (phase !== 'salle' || enRoute || cible === vue) return
    setCartel(null)
    setEnRoute(true)
    setSurvol(false)
    api.current?.allerVers(cible, () => {
      setEnRoute(false)
      setVue(cible)
    })
  }
  const clicTableau = (i) => {
    const cote = i === 0 ? 'gauche' : 'droite'
    if (vue === cote) setCartel(i)
    else aller(cote)
  }
  useEffect(() => {
    actions.current = { aller, tableau: clicTableau }
  })

  /* Molette, swipe et clavier. */
  useEffect(() => {
    let departY = null
    const molette = (e) => {
      if (e.deltaY > 8) api.current?.entrer()
    }
    const toucheDebut = (e) => {
      departY = e.touches[0].clientY
    }
    const toucheFin = (e) => {
      if (departY === null) return
      const dy = e.changedTouches[0].clientY - departY
      if (Math.abs(dy) > 40) api.current?.entrer()
      departY = null
    }
    window.addEventListener('wheel', molette, { passive: true })
    window.addEventListener('touchstart', toucheDebut, { passive: true })
    window.addEventListener('touchend', toucheFin)
    return () => {
      window.removeEventListener('wheel', molette)
      window.removeEventListener('touchstart', toucheDebut)
      window.removeEventListener('touchend', toucheFin)
    }
  }, [])

  useEffect(() => {
    const clavier = (e) => {
      if (cartel !== null) {
        if (e.key === 'Escape') setCartel(null)
        return
      }
      if (phase === 'porte' && ['ArrowDown', 'Enter', ' ', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        api.current?.entrer()
      } else if (phase === 'salle') {
        if (e.key === 'ArrowLeft') aller(vue === 'droite' ? 'centre' : 'gauche')
        if (e.key === 'ArrowRight') aller(vue === 'gauche' ? 'centre' : 'droite')
        if (e.key === 'ArrowDown' || e.key === 'Escape') aller('centre')
        if (e.key === 'Enter' && vue !== 'centre' && e.target === racine.current) setCartel(vue === 'gauche' ? 0 : 1)
      }
    }
    window.addEventListener('keydown', clavier)
    return () => window.removeEventListener('keydown', clavier)
  })

  const oeuvreVue = vue === 'gauche' ? 0 : vue === 'droite' ? 1 : null
  const accrocher = (id) => (el) => {
    etiquettes.current[id] = el
  }
  // Étiquettes posées sur les flèches au sol (comme les noms de rue dans Street View)
  const ETIQUETTES = [
    { id: 'vers-gauche', cible: 'gauche', texte: oeuvres[0].title, sens: '←' },
    { id: 'vers-droite', cible: 'droite', texte: oeuvres[1].title, sens: '→' },
  ]

  return (
    <div ref={racine} tabIndex={-1} className={`musee3d musee3d--${phase}`}>
      <div
        ref={scene}
        className={`musee3d__scene${survol ? ' musee3d__scene--survol' : ''}`}
        onClick={phase === 'porte' ? entrer : undefined}
        aria-hidden="true"
      />
      <div className="musee3d__flou musee3d__flou--g" aria-hidden="true" />
      <div className="musee3d__flou musee3d__flou--d" aria-hidden="true" />
      <div className="musee3d__traits" aria-hidden="true" />

      <header className="musee3d__entete">
        <span className="musee3d__marque">Musée des Réussites de l’Humanité</span>
        <nav aria-label="Autres espaces">
          <Link to="/album" className="verre">Album</Link>
          <Link to="/salon" className="verre">Salon de la Sérendipité →</Link>
        </nav>
      </header>

      {phase === 'chargement' && <p className="musee3d__chargement">Ouverture des portes du musée…</p>}

      {phase === 'porte' && (
        <section className="musee3d__accueil">
          <h1 className="sr-only">Musée des Réussites de l’Humanité</h1>
          <button type="button" className="verre musee3d__entrer" onClick={entrer}>
            <span className="musee3d__chevron" aria-hidden="true" />
            Glissez vers le bas pour entrer
          </button>
        </section>
      )}

      {(phase === 'salle' || phase === 'elan') && (
        <div className="musee3d__etage">
          <span>
            Étage {ETAGE.numero} · {ETAGE.periode}
          </span>
          <strong>{ETAGE.nom}</strong>
        </div>
      )}

      <div className="musee3d__etiquettes">
        {ETIQUETTES.map((e) => (
          <button
            key={e.id}
            ref={accrocher(e.id)}
            type="button"
            className="verre musee3d__etiquette"
            tabIndex={phase === 'salle' && !enRoute && ETIQUETTES_VISIBLES[vue].includes(e.id) ? 0 : -1}
            onClick={() => aller(e.cible)}
          >
            <span aria-hidden="true">{e.sens}</span> {e.texte}
          </button>
        ))}
      </div>

      {phase === 'salle' && vue !== 'centre' && !enRoute && (
        <nav className="musee3d__barre verre" aria-label="Œuvre">
          <button type="button" onClick={() => aller('centre')}>
            <span aria-hidden="true">↺</span> Retour
          </button>
          <span aria-hidden="true" />
          <button type="button" onClick={() => setCartel(oeuvreVue)}>
            Lire le cartel
          </button>
          <span aria-hidden="true" />
          <button type="button" onClick={() => aller(vue === 'gauche' ? 'droite' : 'gauche')}>
            Autre œuvre
          </button>
        </nav>
      )}

      {cartel !== null && <Cartel oeuvre={oeuvres[cartel]} fermer={() => setCartel(null)} />}
    </div>
  )
}

const ETIQUETTES_VISIBLES = {
  centre: ['vers-gauche', 'vers-droite'],
  gauche: [],
  droite: [],
}

function Cartel({ oeuvre, fermer }) {
  const bouton = useRef(null)
  useEffect(() => {
    bouton.current?.focus()
  }, [])
  return (
    <div className="musee3d__voile" onClick={fermer}>
      <article
        className="musee3d__cartel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cartel-titre"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="musee3d__surtitre">
          {oeuvre.year} · {oeuvre.domain}
        </p>
        <h2 id="cartel-titre">{oeuvre.title}</h2>
        <p className="musee3d__createur">{oeuvre.origine}</p>
        <p>{oeuvre.description}</p>
        <h3>Impact</h3>
        <p>{oeuvre.public_summary}</p>
        <h3>Et en 2046 ?</h3>
        <p>{oeuvre.projection_2046}</p>
        <button ref={bouton} type="button" className="musee3d__principal" onClick={fermer}>
          Retour à la salle
        </button>
      </article>
    </div>
  )
}

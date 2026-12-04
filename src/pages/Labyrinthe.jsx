import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OEUVRES, remplir } from '../quete/oeuvres.js'
import { Toile } from '../quete/Visuels.jsx'
import { lireProgression, finAtteinte, debloquerFin, useCodeSecret, ECLATS_QUETE } from '../quete/outils.js'
import { CODE_SECRET } from './QueteFin.jsx'
import { useBanque } from '../banque/contexte.js'
import { TABLEAUX, RELIQUES, AGENT } from '../musee3d/pieces.js'
import '../styles/labyrinthe.css'

const CLE_POSITION = 'labyrinthe-position'

const JOUABLES = OEUVRES.filter((o) => o.disponible !== false).map((o) => o.id)

/** Vignettes SVG des œuvres vivantes (rendues cachées dans la page), converties en images
 *  pour les toiles 3D. */
function vignettes(racine) {
  const res = {}
  for (const el of racine?.querySelectorAll('[data-vignette]') ?? []) {
    const svg = el.querySelector('svg')?.cloneNode(true)
    if (!svg) continue
    svg.setAttribute('width', '1024')
    svg.setAttribute('height', '640')
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice')
    const texte = new XMLSerializer().serializeToString(svg)
    res[el.dataset.vignette] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(texte)}`
  }
  return res
}

function lirePosition() {
  try {
    return JSON.parse(sessionStorage.getItem(CLE_POSITION))
  } catch {
    return null
  }
}

export default function Labyrinthe() {
  const scene = useRef(null)
  const carte = useRef(null)
  const sources = useRef(null)
  const api = useRef(null)
  const navigate = useNavigate()
  const [pret, setPret] = useState(false)
  const [accueil, setAccueil] = useState(true)
  const [retour] = useState(() => lirePosition() !== null) // de retour d'une œuvre
  const [verrou, setVerrou] = useState(false)
  const [cible, setCible] = useState(null)
  const [fenetre, setFenetre] = useState(null) // { type, id }
  const [message, setMessage] = useState(null)
  const actions = useRef({})
  const banque = useBanque()
  const minuteur = useRef(null)
  useEffect(() => () => clearTimeout(minuteur.current), [])

  /* Création de la scène (chargée à la demande, polices d'abord pour les cartels) */
  useEffect(() => {
    let annule = false
    const polices = Promise.all([document.fonts.load('600 40px "Cormorant Garamond"'), document.fonts.load('600 22px "Inter"')])
    Promise.race([polices, new Promise((r) => setTimeout(r, 1200))])
      .then(() => import('../musee3d/labyrinthe.js'))
      .then(({ creerLabyrinthe }) => {
        if (annule || !scene.current) return
        const p = lireProgression()
        api.current = creerLabyrinthe(scene.current, {
          oeuvres: OEUVRES,
          vignettes: vignettes(sources.current),
          gagnees: p.gagnees,
          finOuverte: finAtteinte(p, JOUABLES),
          carte: carte.current,
          depart: lirePosition(),
          onCible: setCible,
          onVerrou: setVerrou,
          onAction: (c) => actions.current.agir?.(c),
        })
        if (import.meta.env.DEV) window.__labyrinthe = api.current // pilotage pendant les tests
        setPret(true)
      })
    return () => {
      annule = true
      api.current?.detruire()
      api.current = null
    }
  }, [])

  /* La scène se fige quand une fenêtre est ouverte */
  useEffect(() => {
    api.current?.figer(fenetre !== null || accueil)
  }, [fenetre, accueil, pret])

  const fermer = () => {
    setFenetre(null)
    // On reprend la souris directement (le clic sur « Fermer » compte comme geste utilisateur)
    setTimeout(() => api.current?.verrouiller(), 0)
  }

  const dire = (texte) => {
    setMessage(texte)
    clearTimeout(minuteur.current)
    minuteur.current = setTimeout(() => setMessage(null), 5000)
  }
  const ouvrirFin = () => {
    sessionStorage.removeItem(CLE_POSITION)
    api.current?.figer(true)
    navigate('/quete/fin', { state: { depuis: 'labyrinthe' } })
  }
  // Code secret de démonstration : taper NUITDELINFO dans l'aile ouvre la dernière porte.
  useCodeSecret(CODE_SECRET, () => {
    debloquerFin()
    ouvrirFin()
  })

  const agir = (c) => {
    if (c.type === 'sortie') {
      sessionStorage.removeItem(CLE_POSITION)
      api.current?.figer(true)
      navigate('/?depuis=aile')
      return
    }
    if (c.type === 'fin') {
      if (c.ouverte) ouvrirFin()
      else {
        const p = lireProgression()
        const reste = JOUABLES.filter((id) => !p.gagnees.includes(id)).length
        dire(remplir(AGENT.scellee, { n: reste }))
      }
      return
    }
    if (c.type === 'quete') {
      if (!c.disponible) {
        dire(AGENT.bientot)
        return
      }
      try {
        sessionStorage.setItem(CLE_POSITION, JSON.stringify(api.current.position()))
      } catch {
        // stockage indisponible : on repartira du départ
      }
      api.current?.figer(true)
      navigate(`/quete/${c.id}`, { state: { depuis: 'labyrinthe' } })
      return
    }
    setFenetre({ type: c.type, id: c.id })
  }
  useEffect(() => {
    actions.current = { agir }
  })

  useEffect(() => {
    const echap = (e) => {
      if (e.key === 'Escape' && fenetre) fermer()
    }
    window.addEventListener('keydown', echap)
    return () => window.removeEventListener('keydown', echap)
  })

  const commencer = () => {
    setAccueil(false)
    setTimeout(() => {
      api.current?.figer(false)
      if (window.matchMedia('(pointer: fine)').matches) api.current?.verrouiller()
    }, 0)
  }

  const tactile = (v) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      api.current?.avancer(v)
    },
    onPointerUp: () => api.current?.avancer(0),
    onPointerLeave: () => api.current?.avancer(0),
    onPointerCancel: () => api.current?.avancer(0),
  })

  return (
    <div className="laby">
      <div ref={scene} className="laby__scene" aria-hidden="true" />
      <canvas ref={carte} className="laby__carte" aria-label="Plan du labyrinthe" />
      <div ref={sources} hidden>
        {OEUVRES.map((o) => (
          <div key={o.id} data-vignette={o.id}>
            <Toile id={o.id} />
          </div>
        ))}
      </div>

      <header className="laby__entete">
        <Link to="/?depuis=aile" className="laby__verre" onClick={() => sessionStorage.removeItem(CLE_POSITION)}>
          ← Musée
        </Link>
        <span className="laby__titre">Aile des contrefaçons</span>
        <span className="laby__verre laby__solde" title="Éclats de Mémoire">
          <span className="laby__piece" aria-hidden="true" /> {banque.solde.toLocaleString('fr-FR')}
        </span>
      </header>

      {!accueil && !fenetre && <div className={`laby__viseur${cible ? ' laby__viseur--actif' : ''}`} aria-hidden="true" />}

      {!accueil && !fenetre && cible && (
        <div className="laby__invite" role="status">
          <strong>{cible.titre}</strong>
          <span>
            <kbd>E</kbd> ou clic · {cible.sous}
          </span>
        </div>
      )}

      {message && (
        <p className="laby__message" role="status">
          <strong>{AGENT.nom} :</strong> {message}
        </p>
      )}

      {!accueil && !fenetre && !verrou && pret && (
        <p className="laby__aide">
          <span className="laby__aide-souris">Cliquez dans la scène pour piloter à la souris · </span>
          ZQSD / flèches pour marcher · Maj pour courir · E pour interagir · Échap pour libérer la souris
        </p>
      )}

      {!accueil && !fenetre && (
        <div className="laby__tactile" aria-hidden="true">
          <button type="button" {...tactile(1)}>▲</button>
          <button type="button" {...tactile(-1)}>▼</button>
          <button type="button" className="laby__tactile-agir" onClick={() => api.current?.agir()} disabled={!cible}>
            Agir
          </button>
        </div>
      )}

      {accueil && (
        <section className="laby__accueil">
          <div className="laby__carton">
            <p className="laby__surtitre">Musée des Réussites de l’Humanité · aile secrète</p>
            <h1>Aile des contrefaçons</h1>
            <p>
              Derrière la porte du fond de la Galerie II, un labyrinthe. Au fond des impasses, les <strong>œuvres vivantes</strong> : entrez
              dedans pour jouer (+{ECLATS_QUETE.premiere} Éclats par première victoire). En chemin, des tableaux détournés et, dans la Rotonde, des
              reliques sous vitrine gardées par l’<strong>Agent 00-Info</strong>. Tout au bout, une dernière porte reste scellée… tant que
              toutes les œuvres ne sont pas tombées.
            </p>
            <ul className="laby__touches">
              <li>
                <kbd>Z</kbd>
                <kbd>Q</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd> ou flèches : marcher · <kbd>Maj</kbd> : courir
              </li>
              <li>Souris : regarder · <kbd>E</kbd> ou clic : interagir · <kbd>Échap</kbd> : libérer la souris</li>
              <li>Sur écran tactile : glisser pour regarder, ▲ ▼ pour avancer, toucher une œuvre pour agir</li>
            </ul>
            <button type="button" className="laby__verre laby__verre--plein" onClick={commencer} disabled={!pret}>
              {!pret ? 'Accrochage des tableaux…' : retour ? 'Reprendre la visite' : 'Commencer la visite'}
            </button>
          </div>
        </section>
      )}

      {fenetre?.type === 'tableau' && <FicheTableau tableau={TABLEAUX.find((t) => t.id === fenetre.id)} fermer={fermer} />}
      {fenetre?.type === 'relique' && <FicheRelique relique={RELIQUES.find((r) => r.id === fenetre.id)} fermer={fermer} />}
      {fenetre?.type === 'agent' && <DialogueAgent fermer={fermer} />}
    </div>
  )
}

/* ------------------------------------------------------------- Tableau --- */
function FicheTableau({ tableau, fermer }) {
  const bouton = useRef(null)
  const [src, setSrc] = useState(null)
  const [zoom, setZoom] = useState(null) // origine du zoom en %
  useEffect(() => {
    bouton.current?.focus()
    let vivant = true
    import('../musee3d/peintures.js').then(({ peindre }) => {
      if (vivant) setSrc(peindre(tableau.id).toDataURL('image/jpeg', 0.9))
    })
    return () => {
      vivant = false
    }
  }, [tableau.id])
  const viser = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <div className="laby__voile" onClick={fermer}>
      <article className="laby__fiche laby__fiche--tableau" role="dialog" aria-modal="true" aria-labelledby="fiche-titre" onClick={(e) => e.stopPropagation()}>
        <div
          className={`laby__toile${zoom ? ' laby__toile--zoom' : ''}`}
          onPointerMove={zoom ? viser : undefined}
          onClick={(e) => (zoom ? setZoom(null) : viser(e))}
          title={zoom ? 'Cliquer pour dézoomer' : 'Cliquer pour zoomer'}
        >
          {src && <img src={src} alt={`${tableau.titre}, pastiche peint par le code`} style={zoom ? { transformOrigin: zoom } : undefined} />}
        </div>
        <div className="laby__cartel">
          {/* Ordre d'un cartel du musée : auteur, titre en italique, date et technique, texte, crédit */}
          <p className="laby__surtitre">Aile des contrefaçons · tableau</p>
          <p className="laby__auteur">{tableau.artiste}</p>
          <h2 id="fiche-titre">{tableau.titre}</h2>
          <p className="laby__date">
            {tableau.annee} · {tableau.technique}
          </p>
          <hr className="laby__filet" />
          <p>{tableau.texte}</p>
          <p className="laby__inspire">D’après : {tableau.inspire} · Musée des Réussites de l’Humanité, aile des contrefaçons</p>
          <button ref={bouton} type="button" className="laby__verre laby__verre--plein" onClick={fermer}>
            Retour au labyrinthe
          </button>
        </div>
      </article>
    </div>
  )
}

/* -------------------------------------------------------------- Relique --- */
function FicheRelique({ relique, fermer }) {
  const bouton = useRef(null)
  const vue = useRef(null)
  useEffect(() => {
    bouton.current?.focus()
    let detruire = null
    let vivant = true
    import('../musee3d/inspecteur.js').then(({ creerInspecteur }) => {
      if (vivant && vue.current) detruire = creerInspecteur(vue.current, relique.id)
    })
    return () => {
      vivant = false
      detruire?.()
    }
  }, [relique.id])
  return (
    <div className="laby__voile" onClick={fermer}>
      <article className="laby__fiche laby__fiche--relique" role="dialog" aria-modal="true" aria-labelledby="fiche-titre" onClick={(e) => e.stopPropagation()}>
        <div ref={vue} className="laby__inspecteur" aria-label="Relique en 3D : glisser pour tourner, molette ou pincer pour zoomer" />
        <div className="laby__cartel">
          <p className="laby__surtitre">Aile des contrefaçons · relique</p>
          <h2 id="fiche-titre">{relique.titre}</h2>
          <p className="laby__date">{relique.epoque}</p>
          <hr className="laby__filet" />
          <p>{relique.texte}</p>
          <p className="laby__inspire">Glisser pour tourner · molette ou pincer pour zoomer</p>
          <button ref={bouton} type="button" className="laby__verre laby__verre--plein" onClick={fermer}>
            Remettre sous vitrine
          </button>
        </div>
      </article>
    </div>
  )
}

/* ---------------------------------------------------------------- Guide --- */
function DialogueAgent({ fermer }) {
  const [p] = useState(lireProgression)
  const fini = finAtteinte(p, JOUABLES)
  const [replique, setReplique] = useState(0) // index dans l'accueil, puis réponses
  const [reponse, setReponse] = useState(null)
  const bouton = useRef(null)
  useEffect(() => {
    bouton.current?.focus()
  }, [replique, reponse])
  const accueilFini = replique >= AGENT.accueil.length - 1
  const texte = reponse ?? AGENT.accueil[replique]
  const rapport = remplir(AGENT.progression, { n: JOUABLES.filter((id) => p.gagnees.includes(id)).length, total: JOUABLES.length })
  return (
    <div className="laby__voile laby__voile--bas" onClick={fermer}>
      <section className="laby__dialogue" role="dialog" aria-modal="true" aria-labelledby="agent-nom" onClick={(e) => e.stopPropagation()}>
        <PortraitAgent />
        <div className="laby__bulle">
          <p className="laby__surtitre" id="agent-nom">
            {AGENT.nom} · {AGENT.role}
          </p>
          <p className="laby__replique">« {texte} »</p>
          {accueilFini && !reponse && <p className="laby__rapport">{fini ? AGENT.fin : rapport}</p>}
          <div className="laby__choix">
            {!accueilFini ? (
              <button ref={bouton} type="button" className="laby__verre laby__verre--plein" onClick={() => setReplique((r) => r + 1)}>
                Continuer
              </button>
            ) : (
              <>
                {AGENT.choix.map((c, i) => (
                  <button key={c.id} ref={i === 0 ? bouton : undefined} type="button" className={i === 0 ? 'laby__verre laby__verre--plein' : 'laby__verre'} onClick={() => setReponse(c.reponse)}>
                    {c.question}
                  </button>
                ))}
                {fini && (
                  <Link to="/quete/fin" state={{ depuis: 'labyrinthe' }} className="laby__verre laby__verre--plein">
                    Ouvrir la dernière porte
                  </Link>
                )}
                <button type="button" className="laby__verre laby__verre--discret" onClick={fermer}>
                  « {AGENT.aurevoir} »
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

/** Petit portrait dessiné de l'agent (silhouette en smoking, nœud papillon, verre à cocktail). */
function PortraitAgent() {
  return (
    <svg className="laby__portrait" viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" rx="60" fill="#1b2026" />
      <path d="M18 120c4-26 20-36 42-36s38 10 42 36z" fill="#14161d" />
      <path d="M48 86l12 30 12-30z" fill="#f3f1ec" />
      <path d="M48 86l-8 6 16 24zM72 86l8 6-16 24z" fill="#0b0c10" />
      <path d="M52 88l8 3 8-3-2 6-6-2-6 2z" fill="#0b0c10" />
      <rect x="53" y="70" width="14" height="14" rx="5" fill="#d7a587" />
      <ellipse cx="60" cy="54" rx="19" ry="23" fill="#d7a587" />
      <path d="M41 50c0-16 8-24 20-24s19 8 19 20c-6-8-14-11-24-10-6 1-11 6-15 14z" fill="#3a2a1e" />
      <ellipse cx="53" cy="55" rx="2.2" ry="1.6" fill="#2b2b2b" />
      <ellipse cx="67" cy="55" rx="2.2" ry="1.6" fill="#2b2b2b" />
      <path d="M49 50l7-1M64 48.5l7 1.5" stroke="#33251a" strokeWidth="2" strokeLinecap="round" />
      <path d="M55 66q6 3 11-1" stroke="#a5604f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M92 74l12-12h-24z" fill="rgba(255,255,255,0.35)" stroke="#e8e4d8" strokeWidth="1.2" />
      <path d="M92 74v18M86 92h12" stroke="#e8e4d8" strokeWidth="1.6" />
      <circle cx="94" cy="66" r="2.4" fill="#6b7a2a" />
    </svg>
  )
}

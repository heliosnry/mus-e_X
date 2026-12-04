import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { INVENTIONS, MUSEE } from '../data/index.js'
import { useBanque } from '../banque/contexte.js'
import TcgCard from '../components/TcgCard.jsx'
import { GAINS, JEUX, ecrireProgression, lireProgression } from '../musee3d/jeux/index.js'
import { jouer } from '../son/sons.js'
import { AGENT } from '../musee3d/pieces.js'
import '../styles/musee3d.css'

/** Plan de l'étage (mêmes règles de placement que la scène 3D, sans charger Three.js). */
const PLAN = { L: 14, P: 62, SEP: -31 }
function emplacement(i) {
  const g = i < 10 ? 0 : 1
  const k = i % 10
  const cote = k % 2 ? 1 : -1
  return { cote, x: cote * (PLAN.L / 2 - 0.06), z: (g ? PLAN.SEP - 5 : -5) - Math.floor(k / 2) * 5.2 }
}
const GALERIES = MUSEE.galeries

/** Monnaie (Éclats), album et salon : masqués dans l'expérience musée (le code reste branché,
 *  les gains sont toujours enregistrés). Repasser à true pour les réafficher. */
const AVEC_MONNAIE = false

export default function Musee3D() {
  const banque = useBanque()
  const [params] = useSearchParams()
  const scene = useRef(null)
  const api = useRef(null)
  const racine = useRef(null)
  const actions = useRef({})
  const [phase, setPhase] = useState('chargement') // chargement | porte | ouverture | elan | salle
  const [galerie, setGalerie] = useState(1)
  const [proche, setProche] = useState(null) // index du tableau devant lequel on se tient
  const [survol, setSurvol] = useState(false)
  const [cartel, setCartel] = useState(null)
  const [jeu, setJeu] = useState(null)
  const [plan, setPlan] = useState(false)
  const [aide, setAide] = useState(true)
  const [progression, setProgression] = useState(lireProgression)
  const [pieces, setPieces] = useState(null) // petite animation « +20 Éclats »
  const [quiz, setQuiz] = useState(null) // numéro de la galerie dont on passe le quiz
  const [aile, setAile] = useState(false) // devant la porte de l'Aile des contrefaçons
  const [accueilVu, setAccueilVu] = useState(false) // le guide a fini ses présentations
  const [sortie, setSortie] = useState(false) // fondu avant de passer dans l'aile
  const navigate = useNavigate()
  const depuisAile = useRef(params.get('depuis') === 'aile') // lu une fois, à la création de la scène
  const [retourAile] = useState(() => params.get('depuis') === 'aile')

  /* Création de la scène 3D (une fois les polices chargées pour les cartels). */
  useEffect(() => {
    let annule = false
    const polices = Promise.all([document.fonts.load('300 96px "Cormorant Garamond"'), document.fonts.load('italic 400 36px "Cormorant Garamond"'), document.fonts.load('600 19px Inter')])
    Promise.race([polices, new Promise((r) => setTimeout(r, 1500))])
      .then(() => import('../musee3d/scene.js'))
      .then(({ creerMusee }) => {
        if (annule || !scene.current) return
        api.current = creerMusee(scene.current, {
          oeuvres: INVENTIONS,
          onPhase: setPhase,
          onSurvol: setSurvol,
          onProche: (i) => {
            setProche(i)
            if (i !== null) setAccueilVu(true)
          },
          onGalerie: setGalerie,
          onTableau: (i) => actions.current.tableau?.(i),
          onAile: setAile,
          onEntrerAile: () => actions.current.entrerAile?.(),
        })
        setPhase('porte')
        // Retour du labyrinthe : on réapparaît devant la porte de l'aile, sans repasser l'entrée
        if (depuisAile.current) api.current.revenirDeAile()
      })
    return () => {
      annule = true
      api.current?.detruire()
      api.current = null
    }
  }, [])

  /* Lien direct depuis une carte de l'album : /?oeuvre=inv_05 */
  const cible = INVENTIONS.findIndex((o) => o.id === params.get('oeuvre'))
  const entrer = () =>
    api.current?.entrer(() => {
      if (cible >= 0) setTimeout(() => api.current?.allerTableau(cible), 300)
    })

  useEffect(() => {
    if (phase === 'salle') racine.current?.focus({ preventScroll: true })
  }, [phase])
  useEffect(() => {
    if (phase !== 'salle' || !aide) return
    const id = setTimeout(() => setAide(false), 9000)
    return () => clearTimeout(id)
  }, [phase, aide])

  const gagner = (montant, motif) => {
    banque.crediter(montant, motif)
    setPieces({ montant, cle: Date.now() })
  }
  const majProgression = (p) => {
    setProgression(p)
    ecrireProgression(p)
  }

  const ouvrirCartel = (i) => {
    setCartel(i)
    const o = INVENTIONS[i]
    if (!progression.lus.includes(o.id)) {
      majProgression({ ...progression, lus: [...progression.lus, o.id] })
      gagner(GAINS.lecture, `Musée : lecture du cartel « ${o.title} »`)
    }
  }
  const finJeu = (i, gagne) => {
    const o = INVENTIONS[i]
    if (!gagne) return { gagne }
    const premiere = !progression.gagnes.includes(o.id)
    if (premiere) {
      majProgression({ ...progression, gagnes: [...progression.gagnes, o.id] })
      banque.obtenirCarte(o.id)
      gagner(GAINS.premiereVictoire, `Musée : ${JEUX[o.id].nom} réussi`)
    } else gagner(GAINS.victoire, `Musée : ${JEUX[o.id].nom} (revanche)`)
    jouer('jackpot')
    return { gagne, premiere }
  }
  /* Quiz de galerie : débloqué quand les 10 cartels de la galerie sont lus, récompensé une fois. */
  const oeuvresGalerie = (g) => INVENTIONS.filter((o) => (o.galerie ?? 1) === g)
  const quizOuvert = (g) => oeuvresGalerie(g).every((o) => progression.lus.includes(o.id))
  const finQuiz = (g, reussi) => {
    if (!reussi || progression.quiz.includes(g)) return
    majProgression({ ...progression, quiz: [...progression.quiz, g] })
    gagner(MUSEE.recompenses.quiz_salle, `Musée : quiz de la galerie ${g === 1 ? 'I' : 'II'}`)
    jouer('jackpot')
  }

  /* Passage dans l'aile : on franchit la porte en marchant, fondu, puis la page de l'aile. */
  const entrerAile = () => {
    if (sortie) return
    setSortie(true)
    setTimeout(() => navigate('/labyrinthe'), 450)
  }
  useEffect(() => {
    actions.current = { tableau: (i) => setProche(i), entrerAile }
  })

  /* Clavier : Échap ferme, Entrée lit le cartel, J lance le jeu, M ouvre le plan. */
  useEffect(() => {
    const clavier = (e) => {
      if (jeu !== null || cartel !== null || plan || quiz !== null) {
        if (e.key === 'Escape') {
          setJeu(null)
          setCartel(null)
          setPlan(false)
          setQuiz(null)
        }
        return
      }
      if (phase === 'porte' && ['ArrowDown', 'Enter', ' ', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        entrer()
      } else if (phase === 'salle') {
        if (e.key === 'Enter' && proche !== null && e.target === racine.current) ouvrirCartel(proche)
        if (e.key.toLowerCase() === 'j' && proche !== null && JEUX[INVENTIONS[proche].id]) setJeu(proche)
        if (e.key.toLowerCase() === 'm') setPlan(true)
      }
    }
    window.addEventListener('keydown', clavier)
    return () => window.removeEventListener('keydown', clavier)
  })

  /* Molette / swipe devant la porte pour entrer. */
  useEffect(() => {
    if (phase !== 'porte') return
    let departY = null
    const molette = (e) => e.deltaY > 8 && entrer()
    const debut = (e) => (departY = e.touches[0].clientY)
    const fin = (e) => {
      if (departY !== null && Math.abs(e.changedTouches[0].clientY - departY) > 40) entrer()
      departY = null
    }
    window.addEventListener('wheel', molette, { passive: true })
    window.addEventListener('touchstart', debut, { passive: true })
    window.addEventListener('touchend', fin)
    return () => {
      window.removeEventListener('wheel', molette)
      window.removeEventListener('touchstart', debut)
      window.removeEventListener('touchend', fin)
    }
  })

  const oeuvreProche = proche !== null ? INVENTIONS[proche] : null
  const jeuProche = oeuvreProche && JEUX[oeuvreProche.id]
  const gal = GALERIES[galerie - 1]
  const modal = cartel !== null || jeu !== null || plan || quiz !== null
  const repliques = repliquesGuide({ proche, aile, accueilVu, depuisAile: retourAile })
  const lusGalerie = gal ? oeuvresGalerie(galerie).filter((o) => progression.lus.includes(o.id)).length : 0

  return (
    <div ref={racine} tabIndex={-1} className={`musee3d musee3d--${phase}`}>
      <div ref={scene} className={`musee3d__scene${survol ? ' musee3d__scene--survol' : ''}`} onClick={phase === 'porte' ? entrer : undefined} aria-hidden="true" />
      <div className="musee3d__flou musee3d__flou--g" aria-hidden="true" />
      <div className="musee3d__flou musee3d__flou--d" aria-hidden="true" />
      <div className="musee3d__traits" aria-hidden="true" />

      <header className="musee3d__entete">
        <span className="musee3d__marque">Musée des Réussites de l’Humanité</span>
        {AVEC_MONNAIE && <nav aria-label="Autres espaces">
          <span className="verre musee3d__solde" aria-live="polite" title="Éclats de Mémoire">
            <span className="musee3d__piece" aria-hidden="true" /> {banque.solde.toLocaleString('fr-FR')}
            {pieces && (
              <span key={pieces.cle} className="musee3d__gain">
                +{pieces.montant}
              </span>
            )}
          </span>
          <Link to="/album" className="verre">
            Album
          </Link>
          <Link to="/salon" className="verre">
            Salon →
          </Link>
        </nav>}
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

      {(phase === 'salle' || phase === 'elan') && gal && (
        <div className="musee3d__etage" key={galerie}>
          <span>
            Galerie {galerie === 1 ? 'I' : 'II'} · {gal.periode.join(' – ')}
          </span>
          <strong>{gal.nom.split(' : ')[1].replace(/^./, (c) => c.toUpperCase())}</strong>
          <em>
            {progression.lus.length}/20 cartels lus · {progression.gagnes.length}/{Object.keys(JEUX).length} défis réussis
          </em>
        </div>
      )}

      {phase === 'salle' && aide && !modal && (
        <p className="verre musee3d__aide-nav" role="note">
          Cliquez au sol pour marcher · glissez pour regarder · ZQSD ou flèches · M : plan
          <button type="button" onClick={() => setAide(false)} aria-label="Masquer l’aide">
            ×
          </button>
        </p>
      )}

      {phase === 'salle' && !modal && (
        <>
          {oeuvreProche ? (
            <nav className="musee3d__barre verre" aria-label={`Œuvre : ${oeuvreProche.title}`}>
              <span className="musee3d__barre-titre">
                <small>{oeuvreProche.horizon ?? oeuvreProche.year}</small>
                <cite>{oeuvreProche.title}</cite>
              </span>
              <span aria-hidden="true" />
              <button type="button" onClick={() => ouvrirCartel(proche)}>
                Lire le cartel{AVEC_MONNAIE && !progression.lus.includes(oeuvreProche.id) && <b className="musee3d__prime">+{GAINS.lecture}</b>}
              </button>
              {jeuProche && (
                <>
                  <span aria-hidden="true" />
                  <button type="button" className="musee3d__jouer" onClick={() => setJeu(proche)}>
                    🎮 {jeuProche.nom}
                    {AVEC_MONNAIE && <b className="musee3d__prime">{progression.gagnes.includes(oeuvreProche.id) ? `+${GAINS.victoire}` : `+${GAINS.premiereVictoire} + carte`}</b>}
                  </button>
                </>
              )}
            </nav>
          ) : aile ? (
            <nav className="musee3d__barre verre" aria-label="Aile des contrefaçons">
              <span className="musee3d__barre-titre">
                <small>Aile secrète · labyrinthe 3D</small>
                <cite>Aile des contrefaçons</cite>
              </span>
              <span aria-hidden="true" />
              <button type="button" className="musee3d__jouer" onClick={() => api.current?.allerAile()}>
                Entrer dans l’aile →
              </button>
            </nav>
          ) : null}
          <div className="musee3d__commandes">
            <button type="button" className="verre" onClick={() => setPlan(true)}>
              ◫ Plan
            </button>
            <button type="button" className="verre" onClick={() => api.current?.allerAile()} title="La porte au fond de la Galerie II">
              🗝 Aile des contrefaçons
            </button>
            {gal &&
              (quizOuvert(galerie) ? (
                <button type="button" className="verre musee3d__quiz-btn" onClick={() => setQuiz(galerie)}>
                  🏛 Quiz de la galerie
                  {AVEC_MONNAIE && !progression.quiz.includes(galerie) && <b className="musee3d__prime">+{MUSEE.recompenses.quiz_salle}</b>}
                </button>
              ) : (
                <span className="verre musee3d__quiz-btn musee3d__quiz-btn--ferme" title="Lis tous les cartels de cette galerie pour débloquer son quiz">
                  🔒 Quiz : {lusGalerie}/10 cartels
                </span>
              ))}
            <span className="musee3d__pad">
              <button type="button" className="verre" aria-label="Tourner à gauche" onClick={() => api.current?.tourner(Math.PI / 4)}>
                ⟲
              </button>
              <button type="button" className="verre" aria-label="Avancer" onClick={() => api.current?.pas(1)}>
                ↑
              </button>
              <button type="button" className="verre" aria-label="Reculer" onClick={() => api.current?.pas(-1)}>
                ↓
              </button>
              <button type="button" className="verre" aria-label="Tourner à droite" onClick={() => api.current?.tourner(-Math.PI / 4)}>
                ⟳
              </button>
            </span>
          </div>
        </>
      )}

      {phase === 'salle' && !modal && <BulleGuide key={repliques.key} lignes={repliques.lignes} cartel={repliques.cartel} accueil={repliques.accueil} fini={() => setAccueilVu(true)} lire={() => proche !== null && ouvrirCartel(proche)} />}
      <div className={`fondu${sortie ? ' fondu--sortie' : retourAile ? ' fondu--retour' : ' fondu--rien'}`} aria-hidden="true" />

      {plan && (
        <Plan
          api={api}
          progression={progression}
          fermer={() => setPlan(false)}
          aller={(i) => {
            setPlan(false)
            api.current?.allerTableau(i)
          }}
        />
      )}
      {cartel !== null && <Cartel oeuvre={INVENTIONS[cartel]} possede={banque.possede(INVENTIONS[cartel].id)} fermer={() => setCartel(null)} jouer={JEUX[INVENTIONS[cartel].id] ? () => (setCartel(null), setJeu(cartel)) : null} />}
      {quiz !== null && <QuizGalerie numero={quiz} oeuvres={oeuvresGalerie(quiz)} dejaFait={progression.quiz.includes(quiz)} terminer={(r) => finQuiz(quiz, r)} fermer={() => setQuiz(null)} />}
      {jeu !== null && <FenetreJeu oeuvre={INVENTIONS[jeu]} dejaGagne={progression.gagnes.includes(INVENTIONS[jeu].id)} terminer={(g) => finJeu(jeu, g)} fermer={() => setJeu(null)} />}
    </div>
  )
}

/* -------------------------------------------------- Guide (bulle) --- */
/** Ce que dit l'Agent 00-Info selon l'endroit : briefing du tableau regardé (tiré de son
 *  cartel), porte de l'aile, ou présentations à l'arrivée. */
function repliquesGuide({ proche, aile, accueilVu, depuisAile }) {
  const m = AGENT.musee
  if (proche !== null) {
    const o = INVENTIONS[proche]
    const intro = m.briefing[proche % m.briefing.length].replace('{n}', o.numero ?? proche + 1)
    const lignes = [`${intro} «\u00a0${o.title}\u00a0», ${o.origine}, ${o.horizon ?? o.year}.`, o.description, m.futur + o.projection_2046]
    if (JEUX[o.id]) lignes.push(m.defi)
    return { key: `t${proche}`, lignes, cartel: true }
  }
  if (!accueilVu && depuisAile) return { key: 'accueil', lignes: [m.retour], accueil: true }
  if (aile) return { key: 'aile', lignes: [m.aile] }
  if (!accueilVu) return { key: 'accueil', lignes: depuisAile ? [m.retour] : m.accueil, accueil: true }
  return { key: 'rien', lignes: [] }
}

function BulleGuide({ lignes, cartel, accueil, fini, lire }) {
  const [rang, setRang] = useState(0)
  const [ferme, setFerme] = useState(false)
  if (ferme || !lignes.length) return null
  const dernier = rang >= lignes.length - 1
  return (
    <aside className="bulle-guide verre-panneau" aria-live="polite" aria-label={`${AGENT.nom} vous parle`}>
      <p className="bulle-guide__nom">
        <span className="bulle-guide__pastille" aria-hidden="true" />
        {AGENT.nom}
        <button type="button" className="verre-fermer" onClick={() => (setFerme(true), accueil && fini())} aria-label="Faire taire le guide">
          ×
        </button>
      </p>
      <p className="bulle-guide__texte" key={rang}>
        {lignes[rang]}
      </p>
      <div className="bulle-guide__actions">
        {!dernier ? (
          <button type="button" className="verre-bouton verre-bouton--petit" onClick={() => setRang((r) => r + 1)}>
            Suite <span aria-hidden="true">→</span>
          </button>
        ) : accueil ? (
          <button type="button" className="verre-bouton verre-bouton--petit" onClick={() => (setFerme(true), fini())}>
            Allons-y
          </button>
        ) : null}
        {cartel && (
          <button type="button" className="verre-bouton verre-bouton--petit verre-bouton--discret" onClick={lire}>
            Lire le cartel
          </button>
        )}
        <span className="bulle-guide__compte">
          {rang + 1}/{lignes.length}
        </span>
      </div>
    </aside>
  )
}

/* ------------------------------------------------------------- Cartel --- */
function Cartel({ oeuvre, possede, fermer, jouer: lancerJeu }) {
  const bouton = useRef(null)
  useEffect(() => bouton.current?.focus(), [])
  return (
    <div className="musee3d__voile" onClick={fermer}>
      <article className={`musee3d__cartel${AVEC_MONNAIE ? ' musee3d__cartel--carte' : ''}`} role="dialog" aria-modal="true" aria-labelledby="cartel-titre" onClick={(e) => e.stopPropagation()}>
        {AVEC_MONNAIE && (
          <div className="musee3d__cartel-carte">
            <TcgCard card={oeuvre} numero={oeuvre.numero} locked={!possede} />
            <p className="musee3d__cartel-note">{possede ? 'Cette carte est dans ton album.' : 'Carte pas encore dans ton album.'}</p>
          </div>
        )}
        <div>
          {/* Ordre d'un cartel de musée : auteur (gras), titre (italique), date et technique, puis le texte. */}
          <p className="musee3d__surtitre">{(oeuvre.galerie ?? 1) === 2 ? 'Galerie II · Innovations prospectives' : 'Galerie I · Innovations réelles'}</p>
          <p className="musee3d__auteur">{oeuvre.origine}</p>
          <h2 id="cartel-titre">{oeuvre.title}</h2>
          <p className="musee3d__date">
            {oeuvre.horizon ?? oeuvre.year} · {oeuvre.domain}
          </p>
          <hr className="musee3d__filet" />
          <p>{oeuvre.description}</p>
          <h3>Et en 2046 ?</h3>
          <p>{oeuvre.projection_2046}</p>
          {oeuvre.secret_archive &&
            (possede || (!AVEC_MONNAIE && !lancerJeu) ? (
              <aside className="musee3d__archive">
                <h3>🗝 Archive secrète</h3>
                <p>{oeuvre.secret_archive}</p>
              </aside>
            ) : (
              <aside className="musee3d__archive musee3d__archive--scellee">
                <h3>🔒 Archive scellée</h3>
                <p>{lancerJeu ? 'Réussis le défi de ce tableau' : 'Obtiens cette carte (capsules, Salon)'} pour lire la note cachée du conservateur.</p>
              </aside>
            ))}
          <p className="musee3d__credit">Musée des Réussites de l’Humanité · inv. {oeuvre.numero}</p>
          <div className="musee3d__cartel-actions">
            {lancerJeu && (
              <button type="button" className="musee3d__principal" onClick={lancerJeu}>
                🎮 Relever le défi
              </button>
            )}
            <button ref={bouton} type="button" className="musee3d__principal musee3d__principal--fantome" onClick={fermer}>
              Retour à la galerie
            </button>
          </div>
        </div>
      </article>
    </div>
  )
}

/* ------------------------------------------------- Quiz de galerie --- */
function tirerQuestions(oeuvres, n) {
  const pool = [...oeuvres]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, n).map((o) => ({ ...o.quiz, titre: o.title }))
}

function QuizGalerie({ numero, oeuvres, dejaFait: dejaFaitProp, terminer, fermer }) {
  const [dejaFait] = useState(dejaFaitProp) // figé à l'ouverture : la prime versée ne doit pas changer le message
  const [questions, setQuestions] = useState(() => tirerQuestions(oeuvres, MUSEE.recompenses.quiz_questions))
  const [rang, setRang] = useState(0)
  const [reponse, setReponse] = useState(null)
  const [bonnes, setBonnes] = useState(0)
  const bouton = useRef(null)
  useEffect(() => bouton.current?.focus(), [rang, reponse])
  const fini = rang >= questions.length
  const reussi = fini && bonnes === questions.length
  const q = questions[rang]

  const choisir = (k) => {
    if (reponse !== null) return
    setReponse(k)
    jouer(k === q.answer_index ? 'gain' : 'jeton')
    if (k === q.answer_index) setBonnes((b) => b + 1)
  }
  const suivante = () => {
    const dernier = rang + 1 >= questions.length
    if (dernier) terminer(bonnes === questions.length)
    setRang((r) => r + 1)
    setReponse(null)
  }
  const recommencer = () => {
    setQuestions(tirerQuestions(oeuvres, MUSEE.recompenses.quiz_questions))
    setRang(0)
    setBonnes(0)
    setReponse(null)
  }

  return (
    <div className="musee3d__voile" onClick={fermer}>
      <section className="musee3d__cartel musee3d__quiz" role="dialog" aria-modal="true" aria-labelledby="quiz-titre" onClick={(e) => e.stopPropagation()}>
        <p className="musee3d__surtitre">
          Quiz · Galerie {numero === 1 ? 'I' : 'II'} · {fini ? 'résultat' : `question ${rang + 1}/${questions.length}`}
        </p>
        {!fini ? (
          <>
            <h2 id="quiz-titre">{q.question}</h2>
            <p className="musee3d__date">
              À propos de : <cite>{q.titre}</cite>
            </p>
            <div className="musee3d__quiz-options">
              {q.options.map((opt, k) => (
                <button
                  key={opt}
                  type="button"
                  className={reponse === null ? '' : k === q.answer_index ? 'est-juste' : k === reponse ? 'est-faux' : 'est-eteint'}
                  onClick={() => choisir(k)}
                  disabled={reponse !== null}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="musee3d__cartel-actions">
              {reponse !== null && (
                <button ref={bouton} type="button" className="musee3d__principal" onClick={suivante}>
                  {rang + 1 >= questions.length ? 'Voir le résultat' : 'Question suivante →'}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <h2 id="quiz-titre">
              {bonnes}/{questions.length} {reussi ? '· Sans faute !' : ''}
            </h2>
            <p>
              {reussi
                ? dejaFait
                  ? 'Toujours incollable. Tu connais cette galerie par cœur.'
                  : AVEC_MONNAIE
                    ? `Bravo, tu as bien visité la galerie : +${MUSEE.recompenses.quiz_salle} Éclats.`
                    : 'Bravo, tu as bien visité la galerie : sans-faute !'
                : 'Il faut un sans-faute. Relis les cartels et retente ta chance.'}
            </p>
            <div className="musee3d__cartel-actions">
              {!reussi && (
                <button ref={bouton} type="button" className="musee3d__principal" onClick={recommencer}>
                  Nouvelles questions
                </button>
              )}
              <button ref={reussi ? bouton : null} type="button" className="musee3d__principal musee3d__principal--fantome" onClick={fermer}>
                Retour à la galerie
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

/* --------------------------------------------------------- Mini-jeu --- */
function FenetreJeu({ oeuvre, dejaGagne, terminer, fermer }) {
  const def = JEUX[oeuvre.id]
  const [etat, setEtat] = useState('regles') // regles | jeu | fin
  const [resultat, setResultat] = useState(null)
  const [essai, setEssai] = useState(0)
  const bouton = useRef(null)
  useEffect(() => bouton.current?.focus(), [etat])
  const Jeu = def.composant
  return (
    <div className="musee3d__voile musee3d__voile--jeu">
      <section className="mj" role="dialog" aria-modal="true" aria-labelledby="mj-titre">
        <header className="mj__tete">
          <div>
            <p className="mj__surtitre">Défi du tableau · {oeuvre.title}</p>
            <h2 id="mj-titre">{def.nom}</h2>
          </div>
          <button type="button" className="mj__fermer" onClick={fermer} aria-label="Fermer le défi">
            ×
          </button>
        </header>
        {etat === 'regles' && (
          <div className="mj__regles">
            <p className="mj__ref">🎬 {def.reference}</p>
            <p>{def.consigne}</p>
            {AVEC_MONNAIE && <p className="mj__prime">
              Récompense : {dejaGagne ? `${GAINS.victoire} Éclats (revanche)` : `${GAINS.premiereVictoire} Éclats + la carte « ${oeuvre.title} » dans ton album`}
            </p>}
            <button ref={bouton} type="button" className="mj-bouton mj-bouton--gros" onClick={() => setEtat('jeu')}>
              Lancer le défi
            </button>
          </div>
        )}
        {etat === 'jeu' && (
          <Jeu
            key={essai}
            onFin={(g) => {
              setResultat(terminer(g))
              setEtat('fin')
            }}
          />
        )}
        {etat === 'fin' && (
          <div className="mj__regles" role="status">
            {resultat.gagne ? (
              <>
                <p className="mj__victoire">🏆 Défi réussi !</p>
                {AVEC_MONNAIE ? (
                  <p>{resultat.premiere ? `+${GAINS.premiereVictoire} Éclats, et la carte « ${oeuvre.title} » rejoint ton album.` : `+${GAINS.victoire} Éclats.`}</p>
                ) : (
                  <p>{resultat.premiere ? 'L’archive secrète de ce tableau est désormais lisible sur son cartel.' : 'Toujours aussi fort.'}</p>
                )}
              </>
            ) : (
              <p>Pas cette fois. Le tableau t’attend pour une revanche.</p>
            )}
            <div className="mj-choix">
              <button
                ref={bouton}
                type="button"
                className="mj-bouton"
                onClick={() => {
                  setEssai((n) => n + 1)
                  setEtat('jeu')
                }}
              >
                Rejouer
              </button>
              <button type="button" className="mj-bouton mj-bouton--fantome" onClick={fermer}>
                Retour à la galerie
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

/* -------------------------------------------------------------- Plan --- */
function Plan({ api, progression, fermer, aller }) {
  const moi = useRef(null)
  const bouton = useRef(null)
  useEffect(() => bouton.current?.focus(), [])
  // Position du visiteur mise à jour en direct
  useEffect(() => {
    let raf
    const maj = () => {
      const p = api.current?.position()
      if (p && moi.current) moi.current.setAttribute('transform', `translate(${p.x + 7} ${-p.z}) rotate(${180 + (p.yaw * 180) / Math.PI})`)
      raf = requestAnimationFrame(maj)
    }
    maj()
    return () => cancelAnimationFrame(raf)
  }, [api])
  return (
    <div className="musee3d__voile" onClick={fermer}>
      <section className="musee3d__plan" role="dialog" aria-modal="true" aria-labelledby="plan-titre" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 id="plan-titre">Plan de l’étage</h2>
          <button ref={bouton} type="button" className="mj__fermer" onClick={fermer} aria-label="Fermer le plan">
            ×
          </button>
        </header>
        <div className="musee3d__plan-corps">
          <svg viewBox="-1 -1 16 64" className="musee3d__plan-svg" aria-hidden="true">
            <rect x="0" y="0" width="14" height="62" fill="#f4efe6" stroke="#2b2420" strokeWidth="0.25" />
            <rect x="3.8" y="30.75" width="6.4" height="0.5" fill="#bcb2a3" />
            <rect x="5.7" y="61.8" width="2.6" height="0.4" fill="#f4efe6" />
            <path d="M5.7 0 h2.6" stroke="#f4efe6" strokeWidth="0.5" />
            <text x="7" y="15.5" fontSize="1.3" textAnchor="middle" fill="#9a8d7a">GALERIE I</text>
            <text x="7" y="46.5" fontSize="1.3" textAnchor="middle" fill="#9a8d7a">GALERIE II</text>
            <rect x="5.7" y="61.7" width="2.6" height="0.6" fill="#c9a24f" />
            <text x="7" y="60.6" fontSize="0.95" textAnchor="middle" fill="#8a6a2a">
              ↓ Aile des contrefaçons
            </text>
            {INVENTIONS.map((o, i) => {
              const e = emplacement(i)
              const fait = progression.lus.includes(o.id)
              return (
                <g key={o.id} transform={`translate(${e.x + 7 - e.cote * 0.5} ${-e.z})`} onClick={() => aller(i)} className="musee3d__plan-point">
                  <rect x="-0.35" y="-1.1" width="0.7" height="2.2" fill={JEUX[o.id] ? '#6e2585' : '#2b2420'} rx="0.15" />
                  <text x={-e.cote * 1.2} y="0.45" fontSize="1.1" textAnchor="middle" fill={fait ? '#2f8f5b' : '#2b2420'}>
                    {i + 1}
                  </text>
                </g>
              )
            })}
            <g ref={moi}>
              <path d="M0 -0.9 L0.65 0.6 L0 0.25 L-0.65 0.6 Z" fill="#e31937" />
            </g>
          </svg>
          <ol className="musee3d__plan-liste">
            {INVENTIONS.map((o, i) => (
              <li key={o.id}>
                <button type="button" onClick={() => aller(i)}>
                  <span className="musee3d__plan-num">{i + 1}</span>
                  <span>
                    <cite>{o.title}</cite> <small>{o.horizon ?? o.year}</small>
                  </span>
                  <span className="musee3d__plan-etat">
                    {progression.lus.includes(o.id) && <span title="Cartel lu">✓</span>}
                    {JEUX[o.id] && <span title={progression.gagnes.includes(o.id) ? 'Défi réussi' : 'Défi à relever'}>{progression.gagnes.includes(o.id) ? '🏆' : '🎮'}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}

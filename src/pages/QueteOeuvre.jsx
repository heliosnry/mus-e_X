import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import Dialogue from '../quete/Dialogue.jsx'
import { Etiquette, Toile } from '../quete/Visuels.jsx'
import { OEUVRES, remplir } from '../quete/oeuvres.js'
import { ECLATS_QUETE, enregistrerPartie, lireProgression } from '../quete/outils.js'
import { useBanque } from '../banque/contexte.js'
import Plateforme from '../quete/jeux/Plateforme.jsx'
import Spatial from '../quete/jeux/Spatial.jsx'
import Donjon from '../quete/jeux/Donjon.jsx'
import Gravel from '../quete/jeux/Gravel.jsx'
import Bugemon from '../quete/jeux/Bugemon.jsx'
import Matrice from '../quete/jeux/Matrice.jsx'
import Entracte from '../quete/jeux/Entracte.jsx'
import '../styles/quete.css'

const JEUX = { royaume: Plateforme, entracte: Entracte, nebuleuse: Spatial, bugemon: Bugemon, grimoire: Donjon, matrice: Matrice, gravel: Gravel }

/** Une œuvre vivante : présentation par Ada, entrée dans la toile, mini-jeu, retour. */
export default function QueteOeuvre() {
  const { id } = useParams()
  const oeuvre = OEUVRES.find((o) => o.id === id)
  if (!oeuvre) return <Navigate to="/quete" replace />
  return <Oeuvre key={id} oeuvre={oeuvre} />
}

function Oeuvre({ oeuvre }) {
  const navigate = useNavigate()
  const { state: origine } = useLocation()
  const depuisLabyrinthe = origine?.depuis === 'labyrinthe'
  const [phase, setPhase] = useState('presentation') // presentation · choix · regles · jeu · resultat
  const [replique, setReplique] = useState(0)
  const [anecdote, setAnecdote] = useState(false)
  const [partie, setPartie] = useState(0)
  const [resultat, setResultat] = useState(null)
  const zoneJeu = useRef(null)

  // En entrant dans l'œuvre, la partie vient au centre de l'écran.
  useEffect(() => {
    if (phase === 'jeu') zoneJeu.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase, partie])

  const jouables = OEUVRES.filter((o) => o.disponible)
  const suivante = jouables[(jouables.findIndex((o) => o.id === oeuvre.id) + 1) % jouables.length]
  const Jeu = JEUX[oeuvre.id]

  const banque = useBanque()
  const terminer = useCallback(
    (r) => {
      const dejaGagnee = lireProgression().gagnees.includes(oeuvre.id)
      const { record, nouveau } = enregistrerPartie(oeuvre.id, r.score, r.victoire)
      // Victoire = Éclats de Mémoire, comme les défis des tableaux du musée
      let eclats = 0
      if (r.victoire) {
        eclats = dejaGagnee ? ECLATS_QUETE.revanche : ECLATS_QUETE.premiere
        banque.crediter(eclats, `Aile des contrefaçons : ${oeuvre.titre}${dejaGagnee ? ' (revanche)' : ''}`)
      }
      setResultat({ ...r, record, nouveau, eclats })
      setPhase('resultat')
    },
    [oeuvre.id, oeuvre.titre, banque],
  )

  const entrer = () => {
    setPartie((n) => n + 1)
    setPhase('jeu')
  }
  // Venu du labyrinthe 3D : on y retourne (à l'endroit où on l'avait quitté)
  const versGalerie = depuisLabyrinthe
    ? { label: 'Retour au labyrinthe', action: () => navigate('/labyrinthe') }
    : { label: 'Retour à la galerie', action: () => navigate('/quete') }
  const versSuivante = { label: 'Œuvre suivante', action: () => navigate(`/quete/${suivante.id}`, { state: origine }) }

  let dialogue = null
  if (phase === 'presentation') {
    const derniere = replique >= oeuvre.presentation.length - 1
    dialogue = {
      texte: oeuvre.presentation[replique],
      choix: derniere
        ? oeuvre.disponible
          ? [{ label: 'Continuer', action: () => setPhase('choix') }]
          : [versGalerie]
        : [{ label: 'Suivant', action: () => setReplique((r) => r + 1) }],
    }
  } else if (phase === 'choix') {
    dialogue = {
      texte: anecdote ? oeuvre.anecdote : 'Alors, tu veux entrer ? Je garde la porte ouverte derrière toi.',
      choix: [
        { label: 'Entrer dans l’œuvre', action: () => setPhase('regles') },
        ...(anecdote ? [] : [{ label: 'Une question sur l’œuvre', action: () => setAnecdote(true) }]),
        versSuivante,
        versGalerie,
      ],
    }
  } else if (phase === 'regles') {
    dialogue = {
      texte: oeuvre.regles,
      choix: [
        { label: 'C’est parti !', action: entrer },
        { label: 'Finalement, non', action: () => setPhase('choix') },
      ],
    }
  } else if (phase === 'resultat' && resultat) {
    dialogue = {
      texte: remplir(resultat.victoire ? oeuvre.victoire : oeuvre.echec, { ...resultat.valeurs, score: resultat.score }),
      choix: [{ label: 'Rejouer', action: entrer }, versSuivante, versGalerie],
    }
  }

  return (
    <div className={`quete conteneur section quete--${oeuvre.id}`}>
      <nav className="quete__fil" aria-label="Fil d’Ariane">
        <Link to="/quete">Œuvres vivantes</Link> <span aria-hidden="true">/</span> {oeuvre.titre}
      </nav>

      {phase !== 'jeu' && (
        <header className="oeuvre">
          <div className={`oeuvre__cadre${oeuvre.decathlon ? ' galerie__cadre--clair' : ''}`}>
            <Toile id={oeuvre.id} />
            <Etiquette lignes={oeuvre.etiquette} />
          </div>
          <div className="cartel-oeuvre">
            <p className="cartel-oeuvre__genre">{oeuvre.genre}</p>
            <h1 className="cartel-oeuvre__titre">{oeuvre.titre}</h1>
            <p className="cartel-oeuvre__artiste">
              {oeuvre.artiste} · {oeuvre.annee}
            </p>
            <p className="cartel-oeuvre__clin">Clin d’œil : {oeuvre.clinDoeil}</p>
            {oeuvre.decathlon && <p className="cartel-oeuvre__mention">Prototype non officiel · données produit issues du jeu de données Decathlon</p>}
          </div>
        </header>
      )}

      {dialogue && (
        <Dialogue
          texte={dialogue.texte}
          choix={dialogue.choix}
          indice={
            phase === 'regles' && oeuvre.touches ? (
              <span className="touches">
                {oeuvre.touches.map(([k, v]) => (
                  <span key={k}>
                    <kbd>{k}</kbd> {v}
                  </span>
                ))}
              </span>
            ) : null
          }
        />
      )}

      {phase === 'jeu' && Jeu && (
        <section ref={zoneJeu} className="partie" aria-label={`Dans l’œuvre : ${oeuvre.titre}`}>
          <div className="partie__barre">
            <p className="partie__titre">Dans l’œuvre · {oeuvre.titre}</p>
            <button type="button" className="btn btn--lien partie__sortir" onClick={() => setPhase('choix')}>
              Sortir de l’œuvre
            </button>
          </div>
          <Jeu key={partie} onFin={terminer} />
        </section>
      )}

      {phase === 'resultat' && resultat && (
        <section className="resultat" aria-label="Résultat de la partie">
          <p className={`resultat__verdict${resultat.victoire ? ' resultat__verdict--gagne' : ''}`}>{resultat.victoire ? 'Victoire' : 'Partie terminée'}</p>
          <p className="resultat__score">
            {resultat.score} <span>pts</span>
          </p>
          <p className="resultat__record">{resultat.nouveau ? 'Nouveau record !' : `Record : ${resultat.record} pts`}</p>
          {/* Les Éclats restent crédités mais ne s'affichent plus : la monnaie est masquée dans le musée. */}
          <dl className="resultat__details">
            {resultat.details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {resultat.fiches?.length > 0 && (
            <div className="resultat__fiches">
              <p className="resultat__fiches-titre">Fiches techniques débloquées (citations exactes de la fiche produit)</p>
              <ul>
                {resultat.fiches.map((f) => (
                  <li key={f.id}>
                    <strong>{f.titre}</strong>
                    <span>« {f.citation} »</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

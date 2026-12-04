import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Dialogue from '../quete/Dialogue.jsx'
import { OEUVRES } from '../quete/oeuvres.js'
import { debloquerFin, effacerProgression, finAtteinte, lireProgression, useBoucle, useCodeSecret } from '../quete/outils.js'
import '../styles/quete.css'

/*
 * Easter egg final : « La Nuit Blanche », la toile cachée qui ne s'ouvre qu'une fois
 * toutes les œuvres terminées (ou avec le code secret NUITDELINFO).
 * Clins d'œil à la Nuit de l'Info : du coucher au lever du soleil, défis des
 * partenaires, pizzas, café, compte à rebours, bug de 4 h du matin, défi Decathlon.
 */

export const CODE_SECRET = 'NUITDELINFO'

// La nuit va de 16 h 30 (≈ coucher du soleil) à 8 h (≈ lever du jour) : 15,5 heures.
const DEBUT = 16.5
const DUREE = 15.5
const BUG = 4 // 4 h du matin

const EVENEMENTS = [
  [16.5, 'Le soleil se couche : la Nuit de l’Info commence. Le sujet tombe, tout le monde le relit trois fois.'],
  [17.25, 'Quelqu’un dit « c’est faisable ». L’histoire retiendra qu’il avait raison… à peu près.'],
  [18, 'Choix des défis des partenaires. On en prend un de trop. Comme chaque année.'],
  [19.5, 'Les pizzas arrivent. Ouario en vole une part et la revend 4 €.'],
  [21, 'Défi Decathlon : une fiche produit qui change de forme selon qui la lit. Sonnette, lui, ne la lit toujours pas.'],
  [24, 'Minuit. Café n°7. Le code compile du premier coup. Personne n’y croit, on relance pour vérifier.'],
  [26, '2 h. Helios renomme toutes les variables en français. Sacha approuve : « etatCourant, c’est plus clair ».'],
  [28, '4 h. Silence. Puis un cri : « ÇA MARCHAIT IL Y A CINQ MINUTES ! » Le bug de 4 h du matin est arrivé.'],
  [30, '6 h. Café n°14. Les yeux piquent. Le README s’écrit presque tout seul.'],
  [31.5, '7 h 30. Compte à rebours final : plus que trente minutes avant le rendu. Plus personne ne parle.'],
  [32, '8 h. Le soleil se lève. Rendu envoyé. On a survécu à la nuit blanche.'],
]

function heure(h) {
  const v = ((h % 24) + 24) % 24
  const hh = Math.floor(v)
  const mm = Math.floor((v - hh) * 60)
  return `${String(hh).padStart(2, '0')} h ${String(mm).padStart(2, '0')}`
}

/** Couleur du ciel selon l'heure (coucher → nuit → aube). */
function ciel(h) {
  const k = (h - DEBUT) / DUREE // 0 → 1
  if (k < 0.08) return ['#ff9a5a', '#5b3a8c']
  if (k < 0.15) return ['#8a4b9c', '#1c1b4a']
  if (k < 0.86) return ['#141433', '#05051a']
  if (k < 0.95) return ['#3f3a7a', '#e8806a']
  return ['#8fd3ff', '#ffd59a']
}

export default function QueteFin() {
  const navigate = useNavigate()
  const ids = OEUVRES.filter((o) => o.disponible).map((o) => o.id)
  const [progression, setProgression] = useState(lireProgression)
  const ouverte = finAtteinte(progression, ids)

  useCodeSecret(CODE_SECRET, () => setProgression(debloquerFin()))

  if (!ouverte) {
    return (
      <div className="quete conteneur section">
        <nav className="quete__fil" aria-label="Fil d’Ariane">
          <Link to="/quete">Œuvres vivantes</Link> <span aria-hidden="true">/</span> Porte scellée
        </nav>
        <Dialogue
          texte={`Cette porte-là ne s’ouvre qu’aux visiteurs qui ont terminé toutes les œuvres. Il t’en reste ${ids.filter((id) => !progression.gagnees.includes(id)).length}. Courage !`}
          choix={[{ label: 'Retour à la galerie', action: () => navigate('/quete') }]}
        />
        <ul className="fin__liste">
          {OEUVRES.filter((o) => o.disponible).map((o) => (
            <li key={o.id} className={progression.gagnees.includes(o.id) ? 'fin__liste--ok' : undefined}>
              {progression.gagnees.includes(o.id) ? '✓' : '○'} {o.titre}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return <NuitBlanche parCode={progression.finDebloquee && !ids.every((id) => progression.gagnees.includes(id))} />
}

function NuitBlanche({ parCode }) {
  const navigate = useNavigate()
  const depuisAile = useLocation().state?.depuis === 'labyrinthe'
  const [lancee, setLancee] = useState(false)
  const [h, setH] = useState(DEBUT)
  const [bug, setBug] = useState({ coups: 0, x: 62, y: 38 })
  const [generique, setGenerique] = useState(false)
  const bugEnCours = h >= BUG + 24 && bug.coups < 3

  // Une heure de nuit ≈ 2 secondes ; la nuit s'arrête à 4 h tant que le bug court.
  useBoucle((dt) => {
    if (!lancee || generique) return
    setH((x) => {
      if (x >= BUG + 24 && bug.coups < 3) return BUG + 24
      const suivant = x + dt * 0.5
      if (suivant >= DEBUT + DUREE) {
        setGenerique(true)
        return DEBUT + DUREE
      }
      return suivant
    })
  }, lancee && !generique)

  const evenements = EVENEMENTS.filter(([moment]) => moment <= h)
  const [haut, bas] = ciel(h)
  const avancement = (h - DEBUT) / DUREE
  const resteMin = Math.max(0, Math.round((DEBUT + DUREE - h) * 60))

  function attraperBug() {
    setBug((b) => {
      const coups = b.coups + 1
      return { coups, x: 15 + ((coups * 37) % 70), y: 20 + ((coups * 23) % 50) }
    })
  }

  return (
    <div className="quete conteneur section">
      <nav className="quete__fil" aria-label="Fil d’Ariane">
        <Link to="/quete">Œuvres vivantes</Link> <span aria-hidden="true">/</span> La Nuit Blanche
      </nav>
      <header className="quete__entete">
        <p className="surtitre">Toile cachée · Nuit du 3 au 4 décembre 2026</p>
        <h1>
          La <em>Nuit Blanche</em>
        </h1>
        <p className="doux">
          Le premier jeudi de décembre, du coucher du soleil au lever du jour, des équipes codent toute la nuit. Cette toile raconte la nôtre.
        </p>
      </header>

      <Dialogue
        texte={
          parCode
            ? 'Tu as tapé le code secret… Petit malin. Je ne dirai rien au jury. Assieds-toi, la nuit va commencer.'
            : 'Tu as terminé toutes les œuvres. Bravo ! Alors je peux te montrer la dernière, celle qu’on ne montre à personne : la nuit où tout ce musée a été construit.'
        }
        choix={lancee ? [] : [{ label: 'Lancer la nuit', action: () => setLancee(true) }, { label: 'Retour à la galerie', action: () => navigate('/quete') }]}
      />

      <section className="nuit" style={{ '--ciel-haut': haut, '--ciel-bas': bas }} aria-label="La nuit de l’Info, heure par heure">
        <div className="nuit__etoiles" style={{ opacity: avancement > 0.1 && avancement < 0.9 ? 1 : 0 }} />
        <div className="nuit__astre" style={{ '--k': avancement }} />
        <div className="nuit__horloge">
          <span className="nuit__heure">{heure(h)}</span>
          <span className="nuit__rebours">Rendu dans {Math.floor(resteMin / 60)} h {String(resteMin % 60).padStart(2, '0')}</span>
        </div>
        <div className="nuit__salle" aria-hidden="true">
          <span className="nuit__ecran nuit__ecran--1" />
          <span className="nuit__ecran nuit__ecran--2" />
          <span className="nuit__pizza" />
          <span className="nuit__tasse">{Math.min(14, Math.max(1, Math.floor(avancement * 15)))}</span>
        </div>
        {bugEnCours && (
          <button type="button" className="nuit__bug" style={{ left: `${bug.x}%`, top: `${bug.y}%` }} onClick={attraperBug}>
            <span aria-hidden="true">🐞</span> Corrige-moi ! ({3 - bug.coups})
          </button>
        )}
        {!lancee && <p className="nuit__invite">Appuie sur « Lancer la nuit »</p>}
      </section>

      {lancee && (
        <ol className="fil-nuit" aria-live="polite">
          {evenements.map(([moment, texte]) => (
            <li key={moment} className={moment === 28 ? 'fil-nuit__bug' : undefined}>
              <span>{heure(moment)}</span>
              <p>{texte}</p>
            </li>
          ))}
          {bug.coups >= 3 && h >= 28 && (
            <li className="fil-nuit__ok">
              <span>{heure(28.3)}</span>
              <p>Bug corrigé. C’était un point-virgule. C’est toujours un point-virgule.</p>
            </li>
          )}
        </ol>
      )}

      {generique && (
        <section className="generique" aria-label="Générique de fin">
          <Trophee />
          <div className="generique__defile">
            <div className="generique__piste">
              <p className="generique__titre">La Quête des Œuvres vivantes</p>
              <p>Un prototype 100 % pas officiel, codé pendant la Nuit de l’Info 2026</p>
              <h3>Équipe</h3>
              <p>Sacha ADRIEN</p>
              <p>Helios NOIRY</p>
              <h3>Distribution</h3>
              <p>Ada · conservatrice et guide</p>
              <p>Marcel · plombier non certifié, vendeur de chaussettes</p>
              <p>Ouario · cousin jaloux, trésorier autoproclamé</p>
              <p>Capitaine Han Soldes · pilote d’occasion</p>
              <p>Dark Vadrouille · ménage intergalactique</p>
              <p>Lunk · héros à mi-temps</p>
              <p>Sacha (le dresseur) · homonyme parfaitement fortuit</p>
              <p>Néon · comptable éveillé</p>
              <p>Sonnette le Hérisson · n’a toujours pas lu la fiche produit</p>
              <h3>Défi Decathlon</h3>
              <p>Merci au vélo GRVL AF d’avoir prêté sa vraie fiche produit</p>
              <h3>Ravitaillement</h3>
              <p>Pizzas : pas assez · Café : beaucoup trop · Sommeil : non</p>
              <h3>Remerciements</h3>
              <p>Les organisateurs et bénévoles de la Nuit de l’Info</p>
              <p>Les partenaires et leurs défis</p>
              <p>Le soleil, pour s’être levé à l’heure</p>
              <p className="generique__mention">Aucun personnage n’a été maltraité. Quelques bugs, si.</p>
            </div>
          </div>
          <div className="generique__actions">
            <button type="button" className="btn btn--plein" onClick={() => navigate(depuisAile ? '/labyrinthe' : '/quete')}>
              {depuisAile ? 'Retour à l’Aile des contrefaçons' : 'Retour à la galerie'}
            </button>
            <button
              type="button"
              className="btn btn--lien"
              onClick={() => {
                effacerProgression()
                navigate('/quete')
              }}
            >
              Recommencer la quête à zéro
            </button>
          </div>
        </section>
      )}
    </div>
  )
}

/** Faux trophée « 100 % pas officiel ». */
function Trophee() {
  return (
    <figure className="trophee">
      <svg viewBox="0 0 200 220" aria-hidden="true">
        <defs>
          <linearGradient id="trophee-or" x1="0" x2="1">
            <stop offset="0" stopColor="#b8860b" />
            <stop offset="0.5" stopColor="#ffe28a" />
            <stop offset="1" stopColor="#b8860b" />
          </linearGradient>
        </defs>
        <path d="M50 20h100v40a50 50 0 0 1-100 0z" fill="url(#trophee-or)" />
        <path d="M50 30H24a24 24 0 0 0 30 40M150 30h26a24 24 0 0 1-30 40" fill="none" stroke="#d4a017" strokeWidth="8" />
        <rect x="88" y="108" width="24" height="40" fill="#d4a017" />
        <rect x="56" y="148" width="88" height="20" rx="4" fill="#5a3b10" />
        <rect x="44" y="168" width="112" height="34" rx="6" fill="#3a2608" />
        <text x="100" y="190" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffe28a" fontFamily="Inter, sans-serif">
          NUIT DE L’INFO 2026
        </text>
        <text x="100" y="62" textAnchor="middle" fontSize="26" fontWeight="900" fill="#5a3b10" fontFamily="Inter, sans-serif">
          100 %
        </text>
        <text x="100" y="80" textAnchor="middle" fontSize="10" fontWeight="800" fill="#5a3b10" fontFamily="Inter, sans-serif">
          PAS OFFICIEL
        </text>
      </svg>
      <figcaption>
        <strong>Trophée 100 % pas officiel</strong>
        <span>Décerné pour avoir survécu à une nuit blanche, sept œuvres contrefaites et un bug de 4 h du matin.</span>
        <span className="trophee__fine">Ce trophée n’a aucune valeur, sauf sentimentale. Non échangeable contre une pizza.</span>
      </figcaption>
    </figure>
  )
}

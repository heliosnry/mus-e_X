import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Dialogue from '../quete/Dialogue.jsx'
import { Etiquette, Toile } from '../quete/Visuels.jsx'
import { GUIDE, OEUVRES, remplir } from '../quete/oeuvres.js'
import { debloquerFin, finAtteinte, lireProgression, useCodeSecret } from '../quete/outils.js'
import '../styles/quete.css'

/** Galerie de l'aile des Œuvres vivantes : accueil d'Ada et choix d'une toile. */
export default function Quete() {
  const navigate = useNavigate()
  const [progression] = useState(lireProgression)
  const jouables = OEUVRES.filter((o) => o.disponible)
  const gagnees = jouables.filter((o) => progression.gagnees.includes(o.id)).length
  const fin = finAtteinte(progression, jouables.map((o) => o.id))

  // Code secret de démonstration : taper NUITDELINFO n'importe où sur la page.
  useCodeSecret('NUITDELINFO', () => {
    debloquerFin()
    navigate('/quete/fin')
  })
  const dejaVenu = progression.explorees.length > 0
  const [etape, setEtape] = useState(0)
  const [reponse, setReponse] = useState(null)
  const galerie = useRef(null)

  const voirOeuvres = () => {
    setReponse('Voilà ! Les cartels sont allumés. Choisis une toile et approche-toi.')
    galerie.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const choix = [
    { label: 'Montre-moi les œuvres', action: voirOeuvres },
    { label: 'Comment on entre dans une toile ?', action: () => setReponse(GUIDE.commentEntrer) },
    { label: 'Je reviendrai plus tard', action: () => setReponse(GUIDE.plusTard) },
  ]

  let texte
  let boutons = choix
  if (reponse) texte = reponse
  else if (fin) {
    texte = 'Tu as terminé toutes les œuvres… Tu entends ? Une dernière porte vient de s’ouvrir au fond de la galerie. Elle sent le café froid et la pizza.'
    boutons = [{ label: 'Ouvrir la dernière porte', action: () => navigate('/quete/fin') }, ...choix]
  } else if (dejaVenu) texte = remplir(GUIDE.retour, { n: progression.explorees.length, total: jouables.length })
  else {
    texte = GUIDE.accueil[etape]
    if (etape < GUIDE.accueil.length - 1) boutons = [{ label: 'Suivant', action: () => setEtape((e) => e + 1) }]
  }

  return (
    <div className="quete conteneur section">
      <header className="quete__entete">
        <p className="surtitre">Aile des Œuvres vivantes</p>
        <h1>
          La Quête des <em>Œuvres vivantes</em>
        </h1>
        <p className="doux">Des toiles qui rendent hommage à la culture geek… et dans lesquelles on peut entrer.</p>
        <p>
          <Link to="/labyrinthe" className="btn btn--lien">
            Explorer le Labyrinthe des Œuvres en 3D →
          </Link>
        </p>
      </header>

      <Dialogue texte={texte} choix={boutons} />

      <section ref={galerie} className="galerie" aria-label="Les œuvres">
        {OEUVRES.map((o) => {
          const record = progression.records[o.id]
          const exploree = progression.explorees.includes(o.id)
          const contenu = (
            <>
              <div className={`galerie__cadre${o.decathlon ? ' galerie__cadre--clair' : ''}`}>
                <Toile id={o.id} />
                <Etiquette lignes={o.etiquette} />
              </div>
              <div className="cartel-oeuvre">
                <p className="cartel-oeuvre__genre">{o.genre}</p>
                <h2 className="cartel-oeuvre__titre">{o.titre}</h2>
                <p className="cartel-oeuvre__artiste">
                  {o.artiste} · {o.annee}
                </p>
                <p className="cartel-oeuvre__clin">Clin d’œil : {o.clinDoeil}</p>
                {o.disponible ? (
                  <p className="cartel-oeuvre__etat">{exploree ? `Explorée · record ${record ?? 0} pts` : 'Pas encore explorée'}</p>
                ) : (
                  <p className="cartel-oeuvre__etat cartel-oeuvre__etat--bientot">Sous un drap · Bientôt</p>
                )}
              </div>
            </>
          )
          return o.disponible ? (
            <Link key={o.id} to={`/quete/${o.id}`} className="galerie__oeuvre">
              {contenu}
            </Link>
          ) : (
            <div key={o.id} className="galerie__oeuvre galerie__oeuvre--voilee" aria-disabled="true">
              {contenu}
            </div>
          )
        })}
        <Link to="/quete/fin" className={`galerie__oeuvre galerie__porte${fin ? ' galerie__porte--ouverte' : ''}`}>
          <div className="galerie__cadre galerie__cadre--nuit">
            <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
              <rect width="160" height="100" fill="#0b0b22" />
              {[...Array(16)].map((_, i) => (
                <circle key={i} cx={(i * 41) % 160} cy={(i * 17) % 60} r={i % 4 ? 0.7 : 1.3} fill="#fff" />
              ))}
              <path d="M62 100V48a18 18 0 0 1 36 0v52z" fill={fin ? '#ffd59a' : '#1e1e3a'} stroke="#f5b041" strokeWidth="2" />
              <text x="80" y="78" textAnchor="middle" fontSize="20" fontWeight="900" fill={fin ? '#5a3b10' : '#f5b041'} fontFamily="Inter, sans-serif">
                {fin ? '☾' : '?'}
              </text>
            </svg>
          </div>
          <div className="cartel-oeuvre">
            <p className="cartel-oeuvre__genre">Toile cachée</p>
            <h2 className="cartel-oeuvre__titre">{fin ? 'La Nuit Blanche' : '???'}</h2>
            <p className="cartel-oeuvre__artiste">Artiste inconnu · une nuit de décembre</p>
            <p className="cartel-oeuvre__etat">{fin ? 'Ouverte : entre !' : `Scellée · ${gagnees} / ${jouables.length} œuvres terminées`}</p>
          </div>
        </Link>
      </section>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { INVENTIONS, MUSEE, SALLES } from '../data/index.js'
import { useBanque } from '../banque/contexte.js'
import Barre from '../components/Barre.jsx'

/** Hall du musée : les 4 salles et la progression du visiteur. */
export default function Musee() {
  const { aLu, quizReussi, oeuvresLues, quizReussis } = useBanque()
  const { lecture_oeuvre, quiz_salle } = MUSEE.recompenses
  const maximum = INVENTIONS.length * lecture_oeuvre + SALLES.length * quiz_salle
  const gagnes = oeuvresLues.length * lecture_oeuvre + quizReussis.length * quiz_salle

  return (
    <div className="conteneur section musee">
      <header className="musee__entete">
        <p className="surtitre">{MUSEE.titre} · {MUSEE.periode.join('–')}</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Le Musée</h1>
        <p className="doux">
          Lisez chaque fiche pour gagner <strong className="or">+{lecture_oeuvre} Éclats</strong> et
          débloquer son archive secrète, puis réussissez le quiz de la salle pour{' '}
          <strong className="or">+{quiz_salle} Éclats</strong>.
        </p>
        <p className="doux petit">{MUSEE.avertissement}</p>
      </header>

      <div className="verre progression" aria-label="Progression de la visite">
        <Compteur valeur={oeuvresLues.length} total={INVENTIONS.length} label="fiches lues" />
        <Compteur valeur={quizReussis.length} total={SALLES.length} label="quiz réussis" />
        <Compteur valeur={gagnes} total={maximum} label="Éclats gagnés au musée" />
      </div>

      <ol className="salles">
        {SALLES.map((s) => {
          const lues = s.inventions.filter(aLu).length
          const futur = s.periode[0] >= MUSEE.annee_charniere
          return (
            <li key={s.id}>
              <Link to={`/musee/salle/${s.id}`} className={`verre salle-tuile${futur ? ' salle-tuile--futur' : ''}`}>
                <span className="mono salle-tuile__periode">
                  Salle {s.numero} · {s.periode.join('–')}
                </span>
                <h2>{s.nom}</h2>
                <p className="doux">{s.description}</p>
                <Barre valeur={lues} total={s.inventions.length} label={`Fiches lues, salle ${s.numero}`} />
                <span className="salle-tuile__etat mono">
                  {lues}/{s.inventions.length} fiches · quiz {quizReussi(s.id) ? '✓ réussi' : 'à faire'}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Compteur({ valeur, total, label }) {
  return (
    <div className="compteur">
      <span className="compteur__valeur mono">
        {valeur.toLocaleString('fr-FR')}
        <small>/{total.toLocaleString('fr-FR')}</small>
      </span>
      <span className="doux">{label}</span>
    </div>
  )
}

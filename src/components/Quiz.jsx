import { useState } from 'react'
import { MUSEE } from '../data/index.js'
import { useBanque } from '../banque/contexte.js'

/**
 * Mini-quiz d'une salle. Il faut tout réussir pour gagner +100 Éclats (une seule fois) ;
 * on peut réessayer autant de fois qu'on veut.
 */
export default function Quiz({ salle }) {
  const { quizReussi, reussirQuiz } = useBanque()
  const [reponses, setReponses] = useState({}) // index de question → index du choix
  const [corrige, setCorrige] = useState(false)
  const [gagne, setGagne] = useState(false) // la récompense a-t-elle été versée à cette tentative ?

  const dejaReussi = quizReussi(salle.id)
  const toutRepondu = salle.quiz.every((_, i) => reponses[i] !== undefined)
  const score = salle.quiz.filter((q, i) => reponses[i] === q.reponse).length
  const parfait = score === salle.quiz.length
  const recompense = MUSEE.recompenses.quiz_salle

  function valider(e) {
    e.preventDefault()
    setCorrige(true)
    setGagne(parfait && reussirQuiz(salle))
  }

  function recommencer() {
    setReponses({})
    setCorrige(false)
    setGagne(false)
  }

  return (
    <section id="quiz" className="verre quiz" aria-labelledby={`t-quiz-${salle.id}`}>
      <header className="quiz__entete">
        <h2 id={`t-quiz-${salle.id}`}>Quiz de la salle</h2>
        <span className={`badge ${dejaReussi ? 'badge--reussi' : 'badge--or'}`}>
          {dejaReussi ? '✓ Réussi' : `+${recompense} Éclats`}
        </span>
      </header>
      <p className="doux">
        {dejaReussi
          ? 'Récompense déjà encaissée. Vous pouvez rejouer pour le plaisir.'
          : `Répondez juste aux ${salle.quiz.length} questions pour gagner ${recompense} Éclats.`}
      </p>

      <form onSubmit={valider}>
        {salle.quiz.map((q, i) => (
          <fieldset key={i} className="question" disabled={corrige}>
            <legend>
              <span className="mono doux">{i + 1}.</span> {q.question}
            </legend>
            <div className="question__choix">
              {q.choix.map((c, j) => {
                const etat = corrige && (j === q.reponse ? 'juste' : reponses[i] === j ? 'faux' : '')
                return (
                  <label key={j} className={`choix${etat ? ` choix--${etat}` : ''}`}>
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={reponses[i] === j}
                      onChange={() => setReponses({ ...reponses, [i]: j })}
                    />
                    {c}
                  </label>
                )
              })}
            </div>
            {corrige && <p className="question__explication doux">{q.explication}</p>}
          </fieldset>
        ))}

        {corrige ? (
          <div className="quiz__resultat" role="status">
            <strong className="mono">
              {score}/{salle.quiz.length}
            </strong>
            <span>
              {parfait
                ? gagne ? `Sans faute ! +${recompense} Éclats` : 'Sans faute !'
                : 'Pas tout à fait… Relisez les fiches et retentez votre chance.'}
            </span>
            <button type="button" className="btn btn--cyan" onClick={recommencer}>
              Recommencer
            </button>
          </div>
        ) : (
          <button type="submit" className="btn btn--emeraude" disabled={!toutRepondu}>
            Valider mes réponses
          </button>
        )}
      </form>
    </section>
  )
}

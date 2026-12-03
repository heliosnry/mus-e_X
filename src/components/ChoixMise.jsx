import { MISES } from '../config/casino.js'
import { useBanque } from '../banque/contexte.js'

/** Sélecteur de mise commun aux jeux (les mises trop élevées pour le solde sont grisées). */
export default function ChoixMise({ mise, setMise, disabled }) {
  const { solde } = useBanque()
  return (
    <fieldset className="mises" disabled={disabled}>
      <legend className="doux petit">Mise</legend>
      {MISES.map((m) => (
        <button
          key={m}
          type="button"
          className={`jeton-mise mono${m === mise ? ' jeton-mise--actif' : ''}`}
          aria-pressed={m === mise}
          disabled={m > solde}
          onClick={() => setMise(m)}
        >
          {m}
        </button>
      ))}
    </fieldset>
  )
}

import { useBanque } from '../banque/contexte.js'
import { BANQUE } from '../config/casino.js'

/** Bouton du bonus quotidien (affiché seulement s'il est disponible). */
export default function BonusQuotidien({ compact = false }) {
  const { bonusDisponible, reclamerBonus } = useBanque()
  if (!bonusDisponible) return null
  return (
    <button
      type="button"
      className={`btn btn--or bonus${compact ? ' bonus--compact' : ''}`}
      onClick={reclamerBonus}
      title="Une fois par jour"
    >
      🎁 {compact ? `+${BANQUE.bonusQuotidien}` : `Bonus du jour : +${BANQUE.bonusQuotidien} Éclats`}
    </button>
  )
}

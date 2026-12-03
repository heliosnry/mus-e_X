import { useBanque } from '../banque/contexte.js'
import { RECOMPENSE_MISSION } from '../config/progression.js'

/** Les 3 missions du jour, avec leur progression et le bouton pour réclamer la récompense. */
export default function Missions({ compact = false }) {
  const { missions, reclamerMission } = useBanque()
  return (
    <ul className={`missions${compact ? ' missions--compact' : ''}`}>
      {missions.map((m) => (
        <li key={m.id} className={`mission${m.reclamee ? ' mission--faite' : ''}`}>
          <span className="mission__texte">{m.texte}</span>
          <span className="jauge-gw">
            <span className="jauge-gw__valeur mono">{m.progression}/{m.objectif}</span>
            <span className="jauge-gw__piste">
              <span className="jauge-gw__barre" style={{ width: `${(m.progression / m.objectif) * 100}%` }} />
            </span>
          </span>
          {m.reclamee ? (
            <span className="badge badge--neutre">Réclamée</span>
          ) : (
            <button type="button" className="btn btn--vip" onClick={() => reclamerMission(m.id)} disabled={!m.accomplie}>
              +{RECOMPENSE_MISSION}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

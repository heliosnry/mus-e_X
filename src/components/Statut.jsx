/** Badge « Historique » (2006–2025) ou « Projection » (2026–2046). */
export default function Statut({ statut }) {
  return statut === 'projection'
    ? <span className="badge badge--projection">Projection</span>
    : <span className="badge badge--historique">Historique</span>
}

import { useBanque } from '../banque/contexte.js'
import { BONUS_COLLECTION } from '../config/progression.js'

/** Bonus de collection : compléter un domaine ou une ère rapporte des Éclats et une Capsule Sérendipité. */
export default function Collections() {
  const { collections, reclamerCollection } = useBanque()
  return (
    <section aria-labelledby="t-collections">
      <h2 id="t-collections">Collections</h2>
      <p className="doux">
        Complétez un domaine ou une ère : +{BONUS_COLLECTION.eclats} Éclats et une Capsule Sérendipité, une fois par collection.
      </p>
      <ul className="collections">
        {collections.map((c) => (
          <li key={c.id} className={`verre collection${c.complete ? ' collection--complete' : ''}`}>
            <span className="surtitre">{c.type}</span>
            <strong>{c.nom}</strong>
            <span className="jauge-gw">
              <span className="jauge-gw__valeur mono">{c.possedees}/{c.cartes.length}</span>
              <span className="jauge-gw__piste">
                <span className="jauge-gw__barre" style={{ width: `${(c.possedees / c.cartes.length) * 100}%` }} />
              </span>
            </span>
            {c.reclamee ? (
              <span className="badge badge--neutre">Récompense reçue</span>
            ) : (
              <button type="button" className="btn btn--vip" onClick={() => reclamerCollection(c.id)} disabled={!c.complete}>
                Réclamer
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

import TcgCard from './TcgCard.jsx'
import DosCarte from './DosCarte.jsx'

/**
 * Révélation d'une carte : elle apparaît de dos puis se retourne en 3D.
 * La `key` donnée par le parent relance l'animation à chaque nouvelle carte.
 */
export default function CarteRetournee({ carte, type }) {
  return (
    <div className="retournement">
      <div className="retournement__interieur">
        <div className="retournement__face retournement__face--dos">
          <DosCarte type={type} />
        </div>
        <div className="retournement__face retournement__face--recto">
          <TcgCard card={carte} numero={carte.numero} />
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { abonner, basculerSon, sonActif } from '../son/sons.js'

/** Bouton Son / Muet de l'en-tête (le son est coupé par défaut). */
export default function BoutonSon() {
  const [actif, setActif] = useState(sonActif)
  useEffect(() => abonner(setActif), [])
  return (
    <button
      type="button"
      className={`bouton-son${actif ? ' bouton-son--actif' : ''}`}
      onClick={basculerSon}
      aria-pressed={actif}
      aria-label={actif ? 'Couper le son' : 'Activer le son'}
      title={actif ? 'Couper le son' : 'Activer le son'}
    >
      {actif ? '♪' : '♪̸'}
      <span className="bouton-son__texte">{actif ? 'Son' : 'Muet'}</span>
    </button>
  )
}

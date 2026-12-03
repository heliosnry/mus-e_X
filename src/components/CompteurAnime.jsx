import { useEffect, useRef, useState } from 'react'

const DUREE_MS = 700

/** Nombre qui défile jusqu'à sa nouvelle valeur (solde d'Éclats). */
export default function CompteurAnime({ valeur }) {
  const [affiche, setAffiche] = useState(valeur)
  const depart = useRef(valeur)

  useEffect(() => {
    const de = depart.current
    if (de === valeur) return
    const t0 = performance.now()
    let raf
    function etape(maintenant) {
      const p = Math.min(1, (maintenant - t0) / DUREE_MS)
      const lisse = 1 - (1 - p) ** 3 // ralentit à l'arrivée
      const v = Math.round(de + (valeur - de) * lisse)
      depart.current = v
      setAffiche(v)
      if (p < 1) raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    return () => cancelAnimationFrame(raf)
  }, [valeur])

  return <span className="mono">{affiche.toLocaleString('fr-FR')}</span>
}

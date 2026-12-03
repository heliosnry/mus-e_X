import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { BanqueContexte } from './contexte.js'
import { CLE_STOCKAGE, charger, reducteur, sauvegarder } from './etat.js'
import { MUSEE } from '../data/index.js'

/** Fournit la banque d'Éclats à toute l'application et la sauvegarde à chaque changement. */
export default function BanqueProvider({ children }) {
  const [etat, dispatch] = useReducer(reducteur, undefined, () => charger())
  // Dernier gain, pour l'animation « +20 » à côté du solde (non sauvegardé).
  const [gain, setGain] = useState(null)

  useEffect(() => sauvegarder(etat), [etat])

  // Si le site est ouvert dans deux onglets, on garde le même solde partout.
  useEffect(() => {
    function surStockage(e) {
      if (e.key === CLE_STOCKAGE) dispatch({ type: 'remplacer', etat: charger(e.newValue ?? '') })
    }
    window.addEventListener('storage', surStockage)
    return () => window.removeEventListener('storage', surStockage)
  }, [])

  const signaler = useCallback((montant) => setGain({ montant, cle: Date.now() }), [])

  const valeur = useMemo(() => {
    const aLu = (id) => etat.oeuvresLues.includes(id)
    const quizReussi = (salleId) => etat.quizReussis.includes(salleId)
    return {
      ...etat,
      gain,
      aLu,
      quizReussi,
      lire(oeuvre) {
        if (aLu(oeuvre.id)) return false
        dispatch({ type: 'lire', id: oeuvre.id, titre: oeuvre.title })
        signaler(MUSEE.recompenses.lecture_oeuvre)
        return true
      },
      reussirQuiz(salle) {
        if (quizReussi(salle.id)) return false
        dispatch({ type: 'quiz', salleId: salle.id, nom: salle.nom })
        signaler(MUSEE.recompenses.quiz_salle)
        return true
      },
      crediter(montant, motif) {
        dispatch({ type: 'crediter', montant, motif })
        signaler(montant)
      },
      /** Renvoie false si le solde est insuffisant (rien n'est débité). */
      debiter(montant, motif) {
        if (montant <= 0 || montant > etat.solde) return false
        dispatch({ type: 'debiter', montant, motif })
        signaler(-montant)
        return true
      },
      reinitialiser: () => dispatch({ type: 'reinitialiser' }),
    }
  }, [etat, gain, signaler])

  return <BanqueContexte.Provider value={valeur}>{children}</BanqueContexte.Provider>
}

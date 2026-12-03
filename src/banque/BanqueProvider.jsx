import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { BanqueContexte } from './contexte.js'
import { CLE_STOCKAGE, aujourdhui, charger, reducteur, sauvegarder } from './etat.js'
import { CAPSULES } from '../config/capsules.js'
import { BANQUE, COFFRE } from '../config/casino.js'
import { INVENTIONS, secreteParDeclencheur } from '../data/index.js'
import { tirerCarte } from '../casino/moteur.js'

/** Fournit la banque d'Éclats et la collection TCG à toute l'application. */
export default function BanqueProvider({ children }) {
  const [etat, dispatch] = useReducer(reducteur, undefined, () => charger())
  // Dernier mouvement, pour l'animation « +20 » à côté du solde (non sauvegardé).
  const [gain, setGain] = useState(null)

  useEffect(() => {
    sauvegarder(etat)
  }, [etat])

  // Mode test : avec `npm run dev`, le solde remonte à 1 000 000 d'Éclats à chaque passage sous 100 000.
  // import.meta.env.DEV vaut false dans le site construit (npm run build) : rien ne change pour les visiteurs.
  useEffect(() => {
    if (import.meta.env.DEV && etat.solde < 100_000) dispatch({ type: 'modeTest', montant: 1_000_000 })
  }, [etat.solde])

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
    const possede = (id) => (etat.collection[id] ?? 0) > 0
    const doublons = Object.values(etat.collection).reduce((s, n) => s + n - 1, 0)

    return {
      ...etat,
      gain,
      possede,
      doublons,
      bonusDisponible: etat.dernierBonus !== aujourdhui(),

      reclamerBonus() {
        if (etat.dernierBonus === aujourdhui()) return false
        dispatch({ type: 'bonus', jour: aujourdhui() })
        signaler(BANQUE.bonusQuotidien)
        return true
      },

      crediter(montant, motif) {
        if (montant <= 0) return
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

      /** Achète et ouvre une capsule. Renvoie la carte obtenue, ou null si le solde est insuffisant. */
      acheterCapsule(type) {
        const capsule = CAPSULES[type]
        if (!capsule.prix || capsule.prix > etat.solde) return null
        const carte = tirerCarte(capsule, INVENTIONS)
        dispatch({ type: 'acheterCapsule', prix: capsule.prix, nom: capsule.nom, carteId: carte.id })
        signaler(-capsule.prix)
        return carte
      },

      gagnerCapsule: (type) => dispatch({ type: 'gagnerCapsule', capsule: type }),

      /** Ouvre une capsule gagnée au casino. Renvoie la carte, ou null s'il n'y en a plus. */
      ouvrirCapsuleGagnee(type) {
        if (!etat.capsules[type]) return null
        const carte = tirerCarte(CAPSULES[type], INVENTIONS)
        dispatch({ type: 'ouvrirCapsuleGagnee', capsule: type, carteId: carte.id })
        return carte
      },

      /** Débloque la carte secrète liée à un déclencheur. Renvoie la carte si elle est nouvelle. */
      debloquer(declencheur) {
        const carte = secreteParDeclencheur(declencheur)
        if (!carte || possede(carte.id)) return null
        dispatch({ type: 'debloquer', id: carte.id })
        return carte
      },

      recycler() {
        if (!doublons) return 0
        dispatch({ type: 'recycler' })
        signaler(doublons * BANQUE.recyclageDoublon)
        return doublons
      },

      /** Coffre Lépine : renvoie la carte secrète au premier passage, null ensuite. */
      ouvrirCoffre() {
        if (etat.coffreOuvert) return null
        const carte = secreteParDeclencheur('coffre_lepine')
        dispatch({ type: 'ouvrirCoffre', montant: COFFRE.recompense, carteId: carte.id })
        signaler(COFFRE.recompense)
        return carte
      },

      reinitialiser: () => dispatch({ type: 'reinitialiser' }),
    }
  }, [etat, gain, signaler])

  return <BanqueContexte.Provider value={valeur}>{children}</BanqueContexte.Provider>
}

import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { BanqueContexte } from './contexte.js'
import { CLE_STOCKAGE, aujourdhui, charger, reducteur, sauvegarder } from './etat.js'
import { CAPSULES } from '../config/capsules.js'
import { BANQUE, COFFRE } from '../config/casino.js'
import { AVATARS, BONUS_COLLECTION, FUSION, JURY, RECOMPENSE_MISSION, SUCCES, missionsDuJour } from '../config/progression.js'
import { INVENTIONS, MUSEE, SALLES, SECRETES, secreteParDeclencheur } from '../data/index.js'
import { aleatoire, tirerCarte } from '../casino/moteur.js'
import { jouer } from '../son/sons.js'

const DONNEES = { inventions: INVENTIONS, secretes: SECRETES }

/** Collections récompensées : les 4 domaines et les 4 ères du musée. */
const COLLECTIONS = [
  ...MUSEE.domaines.map((d) => ({ id: `domaine:${d}`, nom: d, type: 'Domaine', cartes: INVENTIONS.filter((c) => c.domain === d) })),
  ...SALLES.map((s) => ({ id: `ere:${s.era}`, nom: `${s.nom} (${s.era.replace('-', '–')})`, type: 'Ère', cartes: s.inventions.map((id) => INVENTIONS.find((c) => c.id === id)) })),
]

/** Fournit la banque d'Éclats, la collection TCG et la progression à toute l'application. */
export default function BanqueProvider({ children }) {
  const [etat, dispatch] = useReducer(reducteur, undefined, () => charger())
  // Dernier mouvement, pour l'animation « +20 » à côté du solde (non sauvegardé).
  const [gain, setGain] = useState(null)

  useEffect(() => {
    sauvegarder(etat)
  }, [etat])

  // Nouveau jour : nouvelles missions (la progression part des compteurs du moment).
  useEffect(() => {
    dispatch({ type: 'nouveauJour', jour: aujourdhui() })
  }, [])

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

  const signaler = useCallback((montant) => {
    setGain({ montant, cle: Date.now() })
    jouer(montant > 0 ? 'gain' : 'jeton')
  }, [])

  const valeur = useMemo(() => {
    const possede = (id) => (etat.collection[id] ?? 0) > 0
    const doublons = Object.values(etat.collection).reduce((s, n) => s + n - 1, 0)
    const n = (e) => etat.compteurs[e] ?? 0

    // Missions du jour et leur progression (compteurs actuels − compteurs du début du jour).
    const missions = missionsDuJour(etat.missions.jour ?? aujourdhui()).map((m) => {
      const progression = Math.min(m.objectif, n(m.evenement) - (etat.missions.depart[m.evenement] ?? 0))
      return { ...m, progression, accomplie: progression >= m.objectif, reclamee: etat.missions.reclamees.includes(m.id) }
    })
    const succes = SUCCES.map((s) => ({ ...s, obtenu: s.condition(etat, DONNEES) }))
    const succesObtenus = new Set(succes.filter((s) => s.obtenu).map((s) => s.id))
    const avatars = AVATARS.map((a) => ({ ...a, debloque: !a.succes || succesObtenus.has(a.succes) }))
    const collections = COLLECTIONS.map((c) => {
      const possedees = c.cartes.filter((x) => possede(x.id)).length
      return { ...c, possedees, complete: possedees === c.cartes.length, reclamee: etat.bonusCollection.includes(c.id) }
    })
    // Doublons par rareté : un id par exemplaire en trop (une carte en 3 exemplaires compte 2 fois).
    const doublonsParRarete = {}
    for (const c of INVENTIONS) {
      for (let k = 1; k < (etat.collection[c.id] ?? 0); k++) (doublonsParRarete[c.rarity] ??= []).push(c.id)
    }

    return {
      ...etat,
      gain,
      possede,
      doublons,
      bonusDisponible: etat.dernierBonus !== aujourdhui(),
      missions,
      succes,
      avatars,
      collections,
      doublonsParRarete,

      reclamerBonus() {
        if (etat.dernierBonus === aujourdhui()) return false
        dispatch({ type: 'bonus', jour: aujourdhui() })
        signaler(BANQUE.bonusQuotidien)
        return true
      },

      /** Gain d'un jeu (compte pour le record « plus gros gain »). */
      crediter(montant, motif) {
        if (montant <= 0) return
        dispatch({ type: 'crediter', montant, motif, jeu: true })
        signaler(montant)
      },

      /** Renvoie false si le solde est insuffisant (rien n'est débité). */
      debiter(montant, motif) {
        if (montant <= 0 || montant > etat.solde) return false
        dispatch({ type: 'debiter', montant, motif })
        signaler(-montant)
        return true
      },

      /** Signale des événements de jeu (statistiques, missions, succès). */
      noter(...evenements) {
        if (evenements.length) dispatch({ type: 'noter', evenements })
      },

      /** Achète et ouvre une capsule. Renvoie la carte obtenue, ou null si le solde est insuffisant. */
      acheterCapsule(type) {
        const capsule = CAPSULES[type]
        if (!capsule.prix || capsule.prix > etat.solde) return null
        const carte = tirerCarte(capsule, INVENTIONS)
        dispatch({ type: 'acheterCapsule', prix: capsule.prix, nom: capsule.nom, carteId: carte.id })
        dispatch({ type: 'noter', evenements: ['capsule', `capsule:${type}`] })
        signaler(-capsule.prix)
        return carte
      },

      gagnerCapsule: (type) => dispatch({ type: 'gagnerCapsule', capsule: type }),

      /** Ouvre une capsule gagnée au casino. Renvoie la carte, ou null s'il n'y en a plus. */
      ouvrirCapsuleGagnee(type) {
        if (!etat.capsules[type]) return null
        const carte = tirerCarte(CAPSULES[type], INVENTIONS)
        dispatch({ type: 'ouvrirCapsuleGagnee', capsule: type, carteId: carte.id })
        dispatch({ type: 'noter', evenements: ['capsule', `capsule:${type}`] })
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

      reclamerMission(id) {
        const m = missions.find((x) => x.id === id)
        if (!m || !m.accomplie || m.reclamee) return
        dispatch({ type: 'reclamerMission', id, texte: m.texte })
        signaler(RECOMPENSE_MISSION)
      },

      reclamerCollection(id) {
        const c = collections.find((x) => x.id === id)
        if (!c || !c.complete || c.reclamee) return
        dispatch({ type: 'reclamerCollection', id, nom: c.nom })
        signaler(BONUS_COLLECTION.eclats)
      },

      choisirAvatar(id) {
        if (avatars.find((a) => a.id === id)?.debloque) dispatch({ type: 'choisirAvatar', id })
      },

      /** Atelier : 3 doublons d'une rareté → 1 carte de la rareté suivante. Renvoie la carte obtenue. */
      fusionner(rarete) {
        const cible = FUSION.suivante[rarete]
        const dispo = doublonsParRarete[rarete] ?? []
        if (!cible || dispo.length < FUSION.cout) return null
        const candidates = INVENTIONS.filter((c) => c.rarity === cible)
        const carte = candidates[Math.floor(aleatoire() * candidates.length)]
        dispatch({ type: 'fusionner', retraits: dispo.slice(0, FUSION.cout), carteId: carte.id })
        jouer('capsule')
        return carte
      },

      /* --- Mode Inspecteur (jury) --- */
      activerJury() {
        if (etat.jury.actif) return
        dispatch({ type: 'activerJury' })
        signaler(JURY.credit)
      },
      garantirSecret: (valeur = true) => dispatch({ type: 'jurySecret', valeur }),
      /** Carte gagnée dans le musée (mini-jeu d'un tableau) : ajoutée si elle manque. */
      obtenirCarte: (id) => dispatch({ type: 'remplirCollection', ids: [id] }),
      remplirAlbum: () =>dispatch({ type: 'remplirCollection', ids: INVENTIONS.map((c) => c.id) }),
      reveleSecretes: () => dispatch({ type: 'remplirCollection', ids: SECRETES.map((c) => c.id) }),

      reinitialiser: () => dispatch({ type: 'reinitialiser' }),
    }
  }, [etat, gain, signaler])

  return <BanqueContexte.Provider value={valeur}>{children}</BanqueContexte.Provider>
}


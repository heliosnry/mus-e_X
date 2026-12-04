import { useEffect, useRef } from 'react'

/** Touches qui ne doivent pas faire défiler la page pendant une partie. */
const TOUCHES_BLOQUEES = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'])

/**
 * Suivi du clavier pour les mini-jeux : renvoie une référence vers l'ensemble des
 * touches enfoncées (codes physiques, ex. "KeyA", "Space") et une file d'appuis
 * (pour les actions ponctuelles comme sauter ou changer de vitesse).
 */
export function useTouches() {
  const etat = useRef({ enfoncees: new Set(), appuis: [] })
  useEffect(() => {
    const e = etat.current
    function bas(ev) {
      if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, select')) return
      if (TOUCHES_BLOQUEES.has(ev.code)) ev.preventDefault()
      if (!ev.repeat) e.appuis.push(ev.code)
      e.enfoncees.add(ev.code)
    }
    function haut(ev) {
      e.enfoncees.delete(ev.code)
    }
    function perte() {
      e.enfoncees.clear()
    }
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    window.addEventListener('blur', perte)
    return () => {
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
      window.removeEventListener('blur', perte)
    }
  }, [])
  return etat
}

/** Vrai si l'une des touches est enfoncée. */
export function enfoncee(touches, ...codes) {
  return codes.some((c) => touches.current.enfoncees.has(c))
}

/** Vide la file d'appuis et indique si l'une des touches a été pressée depuis la dernière image. */
export function lireAppuis(touches) {
  const appuis = touches.current.appuis
  touches.current.appuis = []
  return new Set(appuis)
}

/**
 * Boucle d'animation : appelle `etape(dt, t)` à chaque image (dt en secondes, plafonné).
 * La boucle s'arrête si `actif` passe à faux ou au démontage.
 */
export function useBoucle(etape, actif = true) {
  const rappel = useRef(etape)
  useEffect(() => {
    rappel.current = etape
  })
  useEffect(() => {
    if (!actif) return undefined
    let id = 0
    let avant = performance.now()
    const tour = (maintenant) => {
      const dt = Math.min((maintenant - avant) / 1000, 1 / 30)
      avant = maintenant
      rappel.current(dt, maintenant / 1000)
      id = requestAnimationFrame(tour)
    }
    id = requestAnimationFrame(tour)
    return () => cancelAnimationFrame(id)
  }, [actif])
}

/** Prépare un canvas net sur écran haute densité, à une taille logique fixe. */
export function preparerCanvas(canvas, largeur, hauteur) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = largeur * ratio
  canvas.height = hauteur * ratio
  const ctx = canvas.getContext('2d')
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  return ctx
}

/** Rectangle à coins arrondis (chemin seulement). */
export function cheminArrondi(ctx, x, y, l, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, l, h, r)
}

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
export function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CLE = 'quete-oeuvres-v1'
const VIDE = () => ({ explorees: [], records: {}, gagnees: [], finDebloquee: false })

/** Progression locale : œuvres explorées, terminées, meilleurs scores et fin secrète. */
/** Éclats gagnés en terminant une œuvre vivante (mêmes montants que les défis du musée). */
export const ECLATS_QUETE = { premiere: 80, revanche: 15 }

export function lireProgression() {
  try {
    return { ...VIDE(), ...JSON.parse(localStorage.getItem(CLE)) }
  } catch {
    return VIDE()
  }
}

function ecrire(p) {
  try {
    localStorage.setItem(CLE, JSON.stringify(p))
  } catch {
    // stockage indisponible (navigation privée) : on ignore
  }
}

export function enregistrerPartie(id, score, victoire = false) {
  const p = lireProgression()
  if (!p.explorees.includes(id)) p.explorees.push(id)
  if (victoire && !p.gagnees.includes(id)) p.gagnees.push(id)
  const record = p.records[id] ?? 0
  const nouveau = score > record
  if (nouveau) p.records[id] = score
  ecrire(p)
  return { record: Math.max(record, score), nouveau, progression: p }
}

/** Vrai quand toutes les œuvres jouables ont été terminées (ou que le code secret a servi). */
export function finAtteinte(p, ids) {
  return p.finDebloquee || ids.every((id) => p.gagnees.includes(id))
}

/** Code secret de démonstration : débloque la fin sans tout terminer. */
export function debloquerFin() {
  const p = lireProgression()
  p.finDebloquee = true
  ecrire(p)
  return p
}

export function effacerProgression() {
  ecrire(VIDE())
}

/**
 * Écoute un mot tapé au clavier n'importe où sur la page (insensible à la casse)
 * et appelle `action` quand il est complet.
 */
export function useCodeSecret(mot, action) {
  const rappel = useRef(action)
  useEffect(() => {
    rappel.current = action
  })
  useEffect(() => {
    let tampon = ''
    function touche(ev) {
      if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, select')) return
      if (ev.key.length !== 1) return
      tampon = (tampon + ev.key.toUpperCase()).slice(-mot.length)
      if (tampon === mot.toUpperCase()) {
        tampon = ''
        rappel.current()
      }
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [mot])
}

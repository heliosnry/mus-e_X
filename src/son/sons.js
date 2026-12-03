/**
 * Design sonore (cahier §5) : petit synthétiseur Web Audio, aucun fichier audio.
 * Le son est coupé tant que le visiteur ne l'a pas activé (bouton Son / Muet de l'en-tête),
 * et ce choix est mémorisé dans le navigateur.
 */
const CLE = 'salon-serendipite:son'
let contexte = null
let actif = lireActif()
const abonnes = new Set()

function lireActif() {
  try {
    return localStorage.getItem(CLE) === 'oui'
  } catch {
    return false
  }
}

export const sonActif = () => actif

/** Active ou coupe le son ; prévient les composants abonnés (bouton de l'en-tête). */
export function basculerSon() {
  actif = !actif
  try {
    localStorage.setItem(CLE, actif ? 'oui' : 'non')
  } catch {
    // stockage indisponible : le choix vaut pour la session
  }
  abonnes.forEach((f) => f(actif))
  if (actif) jouer('jeton')
  return actif
}

export function abonner(f) {
  abonnes.add(f)
  return () => abonnes.delete(f)
}

function ctx() {
  if (!contexte) {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return null
    contexte = new Ctx()
  }
  if (contexte.state === 'suspended') contexte.resume()
  return contexte
}

/** Une note : fréquence (Hz), départ (s), durée (s), forme d'onde, volume. */
function note(c, frequence, depart, duree, forme = 'sine', volume = 0.15) {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = forme
  osc.frequency.value = frequence
  const t = c.currentTime + depart
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree)
  osc.connect(gain).connect(c.destination)
  osc.start(t)
  osc.stop(t + duree + 0.05)
}

/** Bruit bref (carte qui glisse sur le tapis). */
function souffle(c, depart, duree, volume = 0.08) {
  const tampon = c.createBuffer(1, Math.floor(c.sampleRate * duree), c.sampleRate)
  const donnees = tampon.getChannelData(0)
  for (let i = 0; i < donnees.length; i++) donnees[i] = (Math.random() * 2 - 1) * (1 - i / donnees.length)
  const source = c.createBufferSource()
  const filtre = c.createBiquadFilter()
  const gain = c.createGain()
  source.buffer = tampon
  filtre.type = 'highpass'
  filtre.frequency.value = 1800
  gain.gain.value = volume
  source.connect(filtre).connect(gain).connect(c.destination)
  source.start(c.currentTime + depart)
}

const SONS = {
  jeton: (c) => { note(c, 1760, 0, 0.08, 'triangle', 0.12); note(c, 2350, 0.04, 0.1, 'triangle', 0.08) },
  gain: (c) => [523, 659, 784, 1047].forEach((f, i) => note(c, f, i * 0.08, 0.25, 'triangle', 0.13)),
  perte: (c) => { note(c, 220, 0, 0.25, 'sine', 0.12); note(c, 165, 0.12, 0.35, 'sine', 0.1) },
  carte: (c) => souffle(c, 0, 0.12),
  roue: (c) => { for (let i = 0; i < 26; i++) note(c, 1400, 0.03 * i + 0.006 * i * i, 0.03, 'square', 0.04) },
  rouleaux: (c) => { for (let i = 0; i < 12; i++) note(c, 600 + (i % 3) * 120, i * 0.07, 0.05, 'square', 0.035) },
  capsule: (c) => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(c, f, i * 0.09, 0.4, 'sine', 0.1)),
  jackpot: (c) => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => note(c, f, i * 0.1, 0.35, 'triangle', 0.14)),
  krach: (c) => { note(c, 300, 0, 0.6, 'sawtooth', 0.08); note(c, 90, 0.1, 0.7, 'sine', 0.15) },
}

/** Joue un son s'il est activé. Sans effet si le navigateur ne connaît pas Web Audio. */
export function jouer(nom) {
  if (!actif || !SONS[nom]) return
  try {
    const c = ctx()
    if (c) SONS[nom](c)
  } catch {
    // un son raté ne doit jamais bloquer le jeu
  }
}

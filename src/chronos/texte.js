/**
 * Outils de traitement du texte pour Chronos : normalisation, pluriels, fautes de frappe.
 * Aucune dépendance : tout est fait « à la main » pour rester léger et compréhensible.
 */

/** Minuscules, sans accents ni ponctuation : « Qu'est-ce que CRISPR ? » → « qu est ce que crispr » */
export function normaliser(texte) {
  return texte
    .normalize('NFKD') // sépare les accents des lettres (é → e + ´) et transforme ₂ en 2
    .replace(/[̀-ͯ]/g, '') // supprime les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Liste des mots d'un texte normalisé. */
export const decouper = (texte) => normaliser(texte).split(' ').filter(Boolean)

/** Forme au singulier approximative : « vaccins » → « vaccin », « cerveaux » → « cerveau ». */
export function singulier(mot) {
  if (mot.length > 4 && (mot.endsWith('s') || mot.endsWith('x'))) return mot.slice(0, -1)
  return mot
}

/**
 * Distance de Levenshtein : nombre minimal de lettres à ajouter, supprimer ou remplacer
 * pour passer d'un mot à l'autre. « vacin » → « vaccin » = 1.
 * `max` arrête le calcul dès que la distance dépasse le seuil (plus rapide).
 */
export function distance(a, b, max = Infinity) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let precedente = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i]
    let minLigne = i
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1
      ligne[j] = Math.min(precedente[j] + 1, ligne[j - 1] + 1, precedente[j - 1] + cout)
      minLigne = Math.min(minLigne, ligne[j])
    }
    if (minLigne > max) return max + 1
    precedente = ligne
  }
  return precedente[b.length]
}

/** Nombre de fautes tolérées selon la longueur du mot (les mots courts doivent être exacts). */
export const tolerance = (mot) => (mot.length >= 8 ? 2 : mot.length >= 5 ? 1 : 0)

/**
 * Crée un correcteur à partir du vocabulaire connu de Chronos.
 * Un mot inconnu est remplacé par le mot connu le plus proche, s'il est assez proche.
 */
export function creerCorrecteur(vocabulaire, motsIgnores = new Set()) {
  const connus = new Set(vocabulaire)
  const liste = [...connus]
  const cache = new Map()

  return function corriger(mot) {
    if (connus.has(mot) || motsIgnores.has(mot)) return mot
    const sing = singulier(mot)
    if (connus.has(sing)) return sing
    const max = tolerance(mot)
    if (!max) return mot
    if (cache.has(mot)) return cache.get(mot)
    let meilleur = mot
    let meilleure = max + 1
    for (const candidat of liste) {
      if (candidat.length < 4) continue
      const d = distance(mot, candidat, max)
      if (d < meilleure) {
        meilleur = candidat
        meilleure = d
      }
    }
    cache.set(mot, meilleur)
    return meilleur
  }
}

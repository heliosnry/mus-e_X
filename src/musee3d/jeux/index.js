/**
 * Mini-jeux accrochés aux tableaux : un par œuvre (20 jeux).
 * Chacun détourne une référence de la pop culture liée à l'invention.
 *
 * Gains : première victoire = récompense + la carte du tableau entre dans ta collection ;
 * victoires suivantes = petite prime. La lecture d'un cartel rapporte aussi des Éclats (une fois).
 */
import { Atterrissage, LaForce, Plasma, Serpent } from './arcade.jsx'
import { ChatPasChat, Gattaca, Minage, Replique, Schrodinger, SimonArn, VoightKampff } from './enigmes.jsx'
import { AgentHal, Amarrage, AutoGuerison, ComblerAdn, Multipass, Pilule, Pliage, Reacteur, WallE } from './nouveaux.jsx'

export const JEUX = {
  inv_01: {
    nom: 'Le Serpent de poche',
    reference: 'Le jeu du serpent des téléphones à touches, avant l’écran tactile.',
    consigne: 'Mange 8 applications sans te mordre la queue. Flèches, ZQSD ou la croix.',
    composant: Serpent,
  },
  inv_02: {
    nom: 'Combler l’ADN',
    reference: 'Jurassic Park (1993), où l’on bouche les trous du génome des dinosaures.',
    consigne: 'Complète le brin avec la base complémentaire (A↔T, C↔G) : 12 bases en 25 s, 2 erreurs au plus. Touches A, T, C, G.',
    composant: ComblerAdn,
  },
  inv_03: {
    nom: 'La Ruée vers le bloc',
    reference: 'La fièvre du minage de cryptomonnaie.',
    consigne: 'Le hash défile : valide-le seulement quand il commence par 0. Trois blocs avant cinq erreurs.',
    composant: Minage,
  },
  inv_04: {
    nom: 'Chat ou pas chat ?',
    reference: 'Le classifieur « hot-dog / pas hot-dog » de la série Silicon Valley, et les chats d’ImageNet.',
    consigne: 'Classe 12 images en 25 secondes, au moins 10 justes. Un chat domestique ? ← chat, → pas chat.',
    composant: ChatPasChat,
  },
  inv_05: {
    nom: 'Opération Gattaca',
    reference: 'Le film Gattaca (1997), dont le titre est écrit avec les lettres de l’ADN.',
    consigne: 'Coupe la ligne d’ADN qui contient GATTACA. 4 manches sur 5, 9 secondes chacune.',
    composant: Gattaca,
  },
  inv_09: {
    nom: 'Plus que ce qu’on voit',
    reference: 'Transformers et son slogan : il y a plus que ce qu’on voit. Comme une protéine qui se replie.',
    consigne: 'Fais pivoter les segments pour que la chaîne relie l’entrée ▶ au bord droit, en moins de 60 s.',
    composant: Pliage,
  },
  inv_06: {
    nom: 'The Falcon has landed',
    reference: '« The Eagle has landed » (Apollo 11) et les atterrissages de fusées en direct.',
    consigne: 'Allume les moteurs pour freiner et pose-toi sur la barge à moins de 4 m/s.',
    composant: Atterrissage,
  },
  inv_07: {
    nom: 'Réplique culte',
    reference: 'Star Wars, Toy Story, Terminator… prédire le mot suivant, c’est le métier d’un Transformer.',
    consigne: 'Complète 6 répliques célèbres avec le mot le plus probable. 5 justes pour gagner.',
    composant: Replique,
  },
  inv_08: {
    nom: 'Simon ARN',
    reference: 'Le jeu électronique de mémoire à quatre couleurs des années 1980.',
    consigne: 'Mémorise la séquence A, U, G, C et rejoue-la, jusqu’à 7 lettres.',
    composant: SimonArn,
  },
  inv_10: {
    nom: 'Utilise la Force',
    reference: 'La télékinésie des chevaliers Jedi… version implant cérébral.',
    consigne: 'Maintiens appuyé pour faire monter le curseur et garde-le 6 secondes dans la zone bleue.',
    composant: LaForce,
  },
  inv_11: {
    nom: 'Le réacteur de Tony',
    reference: 'Iron Man (2008) et le réacteur miniature qui tient dans la paume de Tony Stark.',
    consigne: 'Arrête l’aiguille dans la zone verte pour charger la batterie : 5 charges sur 6, la zone rétrécit.',
    composant: Reacteur,
  },
  inv_12: {
    nom: 'Je suis désolé, Dave',
    reference: '2001, l’Odyssée de l’espace et HAL 9000, l’IA qui refuse d’ouvrir la porte.',
    consigne: 'Programme l’agent jusqu’à la porte. Chaque flèche le fait glisser jusqu’au prochain mur. 3 essais.',
    composant: AgentHal,
  },
  inv_13: {
    nom: 'Test de Voight-Kampff',
    reference: 'Blade Runner : distinguer l’humain du réplicant.',
    consigne: 'Lis la réponse du sujet et devine : humain ou réplicant ? 4 sur 6 pour gagner.',
    composant: VoightKampff,
  },
  inv_14: {
    nom: 'Les Cartes de Schrödinger',
    reference: 'Le chat de Schrödinger, mort et vivant tant qu’on n’ouvre pas la boîte.',
    consigne: 'Un memory quantique : retrouve les 6 paires en moins de 22 observations.',
    composant: Schrodinger,
  },
  inv_15: {
    nom: 'Pilule rouge, pilule bleue',
    reference: 'Matrix (1999) : Morpheus tend deux pilules à Neo.',
    consigne: 'Choisis la molécule qui remplit exactement la poche du récepteur. 4 sur 5, 10 s par récepteur.',
    composant: Pilule,
  },
  inv_16: {
    nom: 'WALL-E aspire le ciel',
    reference: 'WALL-E (Pixar, 2008), le petit robot qui nettoie une Terre étouffée.',
    consigne: 'Attrape 15 molécules de CO₂ en 40 s, mais pas l’oxygène (3 vies). Flèches, souris ou croix.',
    composant: WallE,
  },
  inv_17: {
    nom: 'Facteur auto-guérisseur',
    reference: 'Wolverine (X-Men), dont les blessures se referment toutes seules.',
    consigne: 'Clique les fissures pour les refermer avant qu’elles ne cassent la plaque. Tiens 20 s.',
    composant: AutoGuerison,
  },
  inv_18: {
    nom: 'Amarrage',
    reference: 'Interstellar (2014) et la scène d’amarrage à la station en rotation.',
    consigne: 'La Terre tourne : garde le faisceau sur le récepteur jaune 6 s au total, en 30 s. ← / → pour pivoter.',
    composant: Amarrage,
  },
  inv_19: {
    nom: 'Multipass cellulaire',
    reference: 'Le Cinquième Élément (1997) : Leeloo est reconstruite à partir d’une seule cellule.',
    consigne: 'Dépose chaque couche pile sur la précédente : 8 couches pour imprimer l’organe. Espace ou clic.',
    composant: Multipass,
  },
  inv_20: {
    nom: '1,21 gigawatt',
    reference: 'Retour vers le futur et le cri de Doc : « Great Scott ! »',
    consigne: 'Le plasma dérive : contre-le pour le garder dans l’anneau pendant 20 secondes. Flèches, ZQSD ou la croix.',
    composant: Plasma,
  },
}

export const GAINS = { premiereVictoire: 80, victoire: 15, lecture: 20 }

/* ------------------------------------------- Progression dans le musée --- */
const CLE = 'salon-serendipite:musee:v1'

export function lireProgression() {
  try {
    return { lus: [], gagnes: [], quiz: [], ...JSON.parse(localStorage.getItem(CLE) ?? '{}') }
  } catch {
    return { lus: [], gagnes: [], quiz: [] }
  }
}

export function ecrireProgression(p) {
  localStorage.setItem(CLE, JSON.stringify(p))
}

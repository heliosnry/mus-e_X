/**
 * Répliques de Chronos aux tables de jeu. `{combo}` est remplacé par une combinaison qu'il prétend avoir.
 * Aucune réplique ne révèle sa vraie main : à vous de lire s'il bluffe.
 */
import { aleatoire } from './moteur.js'

export const REPLIQUES = {
  brevets: {
    accueil: [
      'Trois brevets chacun. Le meilleur portefeuille d’inventions l’emporte.',
      'Asseyez-vous. Ici, on ne joue pas avec des cartes : on joue avec l’histoire.',
    ],
    confiant: [
      'Mes archives ne mentent jamais. Une {combo}, peut-être ?',
      'Je vous conseille de vous coucher. Amicalement.',
      'Intéressant… j’ai déjà vu cette main en 2038. Elle avait perdu.',
      'Relancez donc. J’adore les inventeurs téméraires.',
    ],
    prudent: [
      'Hmm. Mes prototypes sont… perfectibles.',
      'Je ne suis pas certain de ce que je tiens. Ni de ce que vous tenez.',
      'Prudence. Même Fleming a failli jeter sa boîte de Petri.',
    ],
    passe: ['Sage décision. Ou pas : vous ne le saurez jamais.', 'L’ante est au salon. À la prochaine donne.'],
    suivre: ['Vous suivez. Voyons ce que valent vos brevets.', 'Comparons nos portefeuilles.'],
    relancer: ['Une relance ! Voilà qui change la donne.', 'Audacieux. Les grandes inventions le sont toujours.'],
    couche: ['Je me retire… cette fois. Mes cartes resteront secrètes.', 'Je me couche. Ne prenez pas l’habitude.'],
    gagne: ['Vos brevets l’emportent. Bien joué, inventeur.', 'Le comité du Concours Lépine vous aurait primé.'],
    perdu: ['Mes archives étaient plus solides. Le salon vous remercie.', 'Le hasard est un inventeur exigeant.'],
    egalite: ['Égalité parfaite. Les brevets sont déposés le même jour.'],
    bluffDevoile: [' Et je n’avais presque rien : un bluff, voilà tout.', ' Avouez-le : vous avez cru à ma confiance.'],
    modesteDevoile: [' J’avais pourtant une belle main. La modestie est une arme.'],
  },
  gigawatts: {
    accueil: ['Deux modules chacun. Approchez 21 gigawatts sans surchauffer.', 'Le prototype tient-il la charge ? C’est vous qui décidez.'],
    cacheeForte: ['Ma carte cachée ? Un réacteur, sans doute.', 'Je ne m’inquiéterais pas pour moi, si j’étais vous.'],
    cacheeFaible: ['Ma carte cachée est… modeste.', 'Mon prototype est fragile, ce soir.'],
    tirer: ['Un module de plus.', 'Courageux.', 'Branchement en cours…'],
    stabiliser: ['Vous stabilisez. À mon tour.', 'Prototype figé. Voyons le mien.'],
    doubler: ['Double mise ! Un seul module, pas un de plus.', 'Vous misez tout sur le prochain branchement.'],
    surchauffe: ['Surchauffe ! Le prototype n’a pas tenu.', 'Trop de puissance. Les plombs ont sauté.'],
    naturel: ['21 gigawatts du premier coup. Sérendipité pure.', 'Un prototype parfait. Je m’incline.'],
    chronosSurchauffe: ['Mon prototype surchauffe. Le gain est pour vous.', 'Ah. Même les machines du futur ont leurs limites.'],
    gagne: ['Votre prototype l’emporte.', 'Belle stabilité. Les Éclats sont à vous.'],
    perdu: ['Mon prototype tient mieux la charge.', 'Le salon conserve la mise.'],
    egalite: ['Même puissance. Personne ne gagne, personne ne perd.'],
  },
}

/** Une réplique au hasard d'une catégorie, avec remplacement de {combo}. */
export function replique(jeu, categorie, h = aleatoire, combo = '') {
  const liste = REPLIQUES[jeu][categorie]
  return liste[Math.floor(h() * liste.length)].replace('{combo}', combo)
}

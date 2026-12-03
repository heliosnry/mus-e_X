/**
 * Vocabulaire de Chronos : les mots qui permettent de reconnaître chaque sujet.
 * Tous les mots sont écrits sans accent et en minuscules (voir `normaliser` dans cerveau.js).
 */

/** Mots-clés supplémentaires par carte (en plus des mots de son titre). */
export const ALIAS = {
  inv_01: ['ips', 'yamanaka', 'souches', 'pluripotentes', 'reprogrammees'],
  inv_02: ['iphone', 'smartphone', 'smartphones', 'telephone', 'portable', 'multitouch', 'tactile'],
  inv_03: ['bitcoin', 'blockchain', 'crypto', 'cryptomonnaie', 'nakamoto', 'satoshi'],
  inv_04: ['crispr', 'cas9', 'genetique', 'genetiques', 'adn', 'ciseaux', 'charpentier', 'doudna'],
  inv_05: ['alexnet', 'gpu', 'deep', 'learning', 'apprentissage', 'profond', 'neurones', 'hinton'],
  inv_06: ['fusee', 'fusees', 'spacex', 'falcon', 'reutilisable', 'lanceur'],
  inv_07: ['transformer', 'transformers', 'attention'],
  inv_08: ['alphafold', 'proteine', 'proteines', 'repliement', 'deepmind'],
  inv_09: ['arnm', 'arn', 'vaccin', 'vaccins', 'kariko', 'covid', 'pandemie', 'biontech', 'moderna'],
  inv_10: ['chatgpt', 'claude', 'generative', 'conversationnelle', 'llm', 'chatbot', 'assistants'],
  inv_11: ['batterie', 'batteries', 'sodium', 'lithium'],
  inv_12: ['traducteur', 'traduction', 'traduire', 'langues'],
  inv_13: ['beton', 'ciment', 'co2', 'carbone'],
  inv_14: ['enzyme', 'enzymes', 'plastique', 'plastiques', 'pet', 'recyclage'],
  inv_15: ['fusion', 'nucleaire', 'nif', 'iter', 'etoile'],
  inv_16: ['quantique', 'quantiques', 'qubit', 'qubits'],
  inv_17: ['photosynthese', 'feuille', 'carburant', 'solaire'],
  inv_18: ['cerveau', 'implant', 'neuralink', 'paralysie', 'pensee'],
  inv_19: ['organe', 'organes', 'bioimpression', 'imprime', 'imprimes', 'rein', 'greffe'],
  inv_20: ['archives', 'memoire', 'vivante'],
  sec_21: ['2038', 'bug', 'unix', 'faille'],
  sec_22: ['lepine', 'concours', '1901'],
  sec_23: ['fleming', 'penicilline', 'moisissure', '1928', 'antibiotique'],
  sec_24: ['micro', 'ondes', 'spencer', '1945', 'magnetron'],
}

/** Sujets reconnus, dans l'ordre où Chronos les teste (le premier qui correspond gagne). */
export const SUJETS = [
  { id: 'roulette', mots: ['roulette', 'roue', 'bille', 'amnesie', 'pari', 'parier'] },
  { id: 'bourse', mots: ['bourse', 'krach', 'crash', 'cours', 'marche', 'marches', 'nova', 'encaisser', 'investir', 'action', 'actions'] },
  { id: 'machine', mots: ['machine', 'sous', 'slot', 'jackpot', 'rouleau', 'rouleaux', 'sablier', 'levier'] },
  { id: 'secrets', mots: ['secret', 'secrete', 'secretes', 'secrets', 'anomalie', 'anomalies', 'cache', 'cachee', 'cachees', 'coffre', 'easter'] },
  { id: 'capsules', mots: ['capsule', 'capsules', 'booster', 'boosters', 'rarete', 'raretes', 'taux', 'holographique', 'standard', 'hasard', 'heureux', 'ouvrir'] },
  { id: 'album', mots: ['album', 'collection', 'doublon', 'doublons', 'manque', 'manquent', 'recycler', 'cartes', 'carte'] },
  { id: 'bonus', mots: ['bonus', 'quotidien', 'cadeau', 'gratuit', 'gratuits'] },
  { id: 'solde', mots: ['solde', 'eclats', 'eclat', 'argent', 'combien', 'riche', 'pauvre', 'jetons'] },
  { id: 'conseil', mots: ['conseil', 'conseils', 'astuce', 'astuces', 'strategie', 'gagner', 'aide-moi', 'faire'] },
  { id: 'musee', mots: ['musee', 'salle', 'salles', 'quiz', 'exposition', 'oeuvre', 'oeuvres'] },
]

/** Mots trop courants pour aider à reconnaître une invention. */
export const MOTS_VIDES = new Set(
  `a au aux avec c ca ce ces cette d dans de des du elle en es est et etait ete il ils j je l la le les leur lui m ma me mes moi mon n ne nous on ou par pas plus pour qu que quel quelle quelles quels qui quoi s sa se ses son sur t ta te tes toi ton tu un une vous y
  comment pourquoi quand parle parler raconte raconter explique expliquer dis dire sais savoir peux peut veux voudrais connais
  chronos bonjour salut merci stp svp plait annee`
    .split(/\s+/)
    .filter(Boolean),
)

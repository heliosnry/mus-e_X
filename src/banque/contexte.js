import { createContext, useContext } from 'react'

export const BanqueContexte = createContext(null)

/** Accès à la banque d'Éclats depuis n'importe quel composant. */
export function useBanque() {
  const banque = useContext(BanqueContexte)
  if (!banque) throw new Error('useBanque doit être utilisé à l’intérieur de <BanqueProvider>')
  return banque
}

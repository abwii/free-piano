import { createContext, useContext } from 'react';
import type { Reglages } from './stockage';

export interface ContexteReglages extends Reglages {
  modifier: (changement: Partial<Reglages>) => void;
}

export const Contexte = createContext<ContexteReglages | null>(null);

export function useReglages(): ContexteReglages {
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error('useReglages doit être utilisé sous FournisseurReglages');
  return contexte;
}

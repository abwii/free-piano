import { useCallback, useState } from 'react';
import { importerPartition } from '../contenu/importer';
import type { Morceau } from '../contenu/morceaux';

const CLE = 'freepiano.partitions';

function lire(): Morceau[] {
  try {
    const valeur: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    return Array.isArray(valeur) ? (valeur as Morceau[]) : [];
  } catch {
    return [];
  }
}

export type ErreurImport = 'illisible' | 'plein';

/** Les partitions ajoutées par l'utilisateur, gardées sur son appareil. */
export function useImports() {
  const [imports, setImports] = useState(lire);

  const ajouter = useCallback(async (fichier: File): Promise<ErreurImport | null> => {
    let morceau: Morceau;
    try {
      morceau = await importerPartition(fichier);
    } catch (erreur) {
      console.error(erreur);
      return 'illisible';
    }
    const suite = [...lire(), morceau];
    try {
      localStorage.setItem(CLE, JSON.stringify(suite));
    } catch {
      return 'plein';
    }
    setImports(suite);
    return null;
  }, []);

  const supprimer = useCallback((id: string) => {
    const suite = lire().filter((morceau) => morceau.id !== id);
    localStorage.setItem(CLE, JSON.stringify(suite));
    setImports(suite);
  }, []);

  return { imports, ajouter, supprimer };
}

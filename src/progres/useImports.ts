import { useCallback, useState } from 'react';
import {
  importerPartition,
  ImportRefuse,
  type Import,
  type RaisonRefus,
} from '../contenu/importer';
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

export type ErreurImport = RaisonRefus | 'plein';
export type Ajout = Import | { erreur: ErreurImport };

/** Les partitions ajoutées par l'utilisateur, gardées sur son appareil. */
export function useImports() {
  const [imports, setImports] = useState(lire);

  const ajouter = useCallback(async (fichier: File): Promise<Ajout> => {
    let lu: Import;
    try {
      lu = await importerPartition(fichier);
    } catch (erreur) {
      console.error(erreur);
      return { erreur: erreur instanceof ImportRefuse ? erreur.raison : 'illisible' };
    }
    const suite = [...lire(), lu.morceau];
    try {
      localStorage.setItem(CLE, JSON.stringify(suite));
    } catch {
      return { erreur: 'plein' };
    }
    setImports(suite);
    return lu;
  }, []);

  const supprimer = useCallback((id: string) => {
    const suite = lire().filter((morceau) => morceau.id !== id);
    localStorage.setItem(CLE, JSON.stringify(suite));
    setImports(suite);
  }, []);

  return { imports, ajouter, supprimer };
}

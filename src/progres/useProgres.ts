import { useCallback, useEffect, useState } from 'react';

const CLE = 'freepiano.progres';

/** Identifiants des exercices réussis, conservés sur l'appareil. */
export function useProgres() {
  const [reussis, setReussis] = useState(lire);

  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify(reussis));
    } catch {
      // Stockage indisponible : la progression reste en mémoire.
    }
  }, [reussis]);

  const marquer = useCallback((id: string) => {
    setReussis((actuels) => (actuels.includes(id) ? actuels : [...actuels, id]));
  }, []);

  return { reussis, marquer };
}

function lire(): string[] {
  try {
    const valeur: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    return Array.isArray(valeur) ? valeur.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

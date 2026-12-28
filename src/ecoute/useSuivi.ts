import { useEffect, useState } from 'react';

/**
 * Relit une valeur à chaque image tant que c'est utile. L'écran ne se redessine
 * que lorsqu'elle change. `lire` doit rester la même d'un rendu à l'autre.
 */
export function useSuivi(actif: boolean, lire: () => number): number | null {
  const [valeur, setValeur] = useState<number | null>(null);

  useEffect(() => {
    if (!actif) return;
    let image = requestAnimationFrame(function suivre() {
      setValeur(lire());
      image = requestAnimationFrame(suivre);
    });
    return () => {
      cancelAnimationFrame(image);
      setValeur(null);
    };
  }, [actif, lire]);

  return actif ? valeur : null;
}

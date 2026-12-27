import { useEffect } from 'react';

/**
 * Empêche l'écran de s'éteindre tant que « actif » est vrai : au piano, on ne
 * touche pas la tablette pendant de longues minutes.
 */
export function useEcranAllume(actif: boolean): void {
  useEffect(() => {
    // Absent des navigateurs anciens et des pages servies sans HTTPS.
    if (!actif || !navigator.wakeLock) return;

    let verrou: WakeLockSentinel | null = null;
    let annule = false;

    const demander = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const obtenu = await navigator.wakeLock.request('screen');
        if (annule) await obtenu.release();
        else verrou = obtenu;
      } catch {
        // Refusé (économie d'énergie) : l'appareil garde sa mise en veille habituelle.
      }
    };

    // Le navigateur relâche le verrou dès que la page est masquée.
    const auRetour = () => void demander();
    document.addEventListener('visibilitychange', auRetour);
    void demander();

    return () => {
      annule = true;
      document.removeEventListener('visibilitychange', auRetour);
      void verrou?.release();
    };
  }, [actif]);
}

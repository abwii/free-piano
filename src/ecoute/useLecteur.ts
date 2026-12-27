import { useCallback, useEffect, useRef, useState } from 'react';
import { jouer } from '../audio/lecteur';
import type { NoteTemps } from '../exercices/rythme';

/** Fait entendre des notes, et les coupe quand on quitte la page. */
export function useLecteur() {
  const [enLecture, setEnLecture] = useState(false);
  const couper = useRef<(() => void) | null>(null);

  const arreter = useCallback(() => {
    couper.current?.();
    couper.current = null;
    setEnLecture(false);
  }, []);

  const lire = useCallback(
    (plan: NoteTemps[]) => {
      arreter();
      couper.current = jouer(plan, () => setEnLecture(false));
      setEnLecture(true);
    },
    [arreter],
  );

  useEffect(() => () => couper.current?.(), []);

  return { enLecture, lire, arreter };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { jouer, type Lecture } from '../audio/lecteur';
import type { NoteTemps } from '../exercices/rythme';

/** Fait entendre des notes, et les coupe quand on quitte la page. */
export function useLecteur() {
  const [enLecture, setEnLecture] = useState(false);
  const lecture = useRef<Lecture | null>(null);

  const arreter = useCallback(() => {
    lecture.current?.arreter();
    lecture.current = null;
    setEnLecture(false);
  }, []);

  const lire = useCallback(
    (plan: NoteTemps[]) => {
      arreter();
      lecture.current = jouer(plan, () => setEnLecture(false));
      setEnLecture(true);
    },
    [arreter],
  );

  useEffect(() => () => lecture.current?.arreter(), []);

  const position = useCallback(() => lecture.current?.position() ?? 0, []);

  return { enLecture, lire, arreter, position };
}

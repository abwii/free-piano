import type { Main, NotePartition } from '../theorie/partition';

/** Une note placée dans le temps, en secondes depuis le début du morceau. */
export interface NoteTemps {
  midi: number;
  debut: number;
  duree: number;
  main: Main;
}

export type Statut = 'attendue' | 'reussie' | 'manquee';

/** Écart accepté avant ou après le bon moment, en secondes. */
export const TOLERANCE = 0.35;
/** Temps que met la détection à annoncer une note, en secondes. */
export const LATENCE = 0.12;

export function planifier(notes: NotePartition[], tempo: number): NoteTemps[] {
  const secondesParTemps = 60 / tempo;
  return notes.map(({ midi, debut, duree, main }) => ({
    midi,
    main,
    debut: debut * secondesParTemps,
    duree: duree * secondesParTemps,
  }));
}

/** Valide la première note attendue à cette hauteur et à ce moment. */
export function juger(
  plan: NoteTemps[],
  statuts: Statut[],
  midi: number,
  instant: number,
): Statut[] {
  const frappe = instant - LATENCE;
  const trouvee = plan.findIndex(
    (note, i) =>
      statuts[i] === 'attendue' && note.midi === midi && Math.abs(note.debut - frappe) <= TOLERANCE,
  );
  if (trouvee < 0) return statuts;
  return statuts.map((statut, i) => (i === trouvee ? 'reussie' : statut));
}

/** Marque comme manquées les notes dont le moment est passé. */
export function expirer(plan: NoteTemps[], statuts: Statut[], instant: number): Statut[] {
  const limite = instant - LATENCE - TOLERANCE;
  const enRetard = (i: number) => statuts[i] === 'attendue' && plan[i].debut < limite;
  if (!plan.some((_, i) => enRetard(i))) return statuts;
  return statuts.map((statut, i) => (enRetard(i) ? 'manquee' : statut));
}

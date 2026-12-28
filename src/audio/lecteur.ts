import type { NoteTemps } from '../exercices/rythme';
import { midiVersFrequence } from '../theorie/notes';

/** Silence avant la première note, en secondes. */
const AVANCE = 0.15;
const VOLUME = 0.18;

export interface Lecture {
  arreter: () => void;
  /** Secondes écoulées depuis la première note. */
  position: () => number;
}

/** Joue des notes sur le haut-parleur de l'appareil. */
export function jouer(plan: NoteTemps[], surFin: () => void): Lecture {
  const contexte = new AudioContext();
  const depart = contexte.currentTime + AVANCE;
  let fin = 0;

  for (const { midi, debut, duree } of plan) {
    const oscillateur = contexte.createOscillator();
    const volume = contexte.createGain();
    oscillateur.type = 'triangle';
    oscillateur.frequency.value = midiVersFrequence(midi);

    const attaque = depart + debut;
    const relache = attaque + duree;
    volume.gain.setValueAtTime(0, attaque);
    volume.gain.linearRampToValueAtTime(VOLUME, attaque + 0.01);
    volume.gain.exponentialRampToValueAtTime(VOLUME / 4, relache);
    volume.gain.linearRampToValueAtTime(0, relache + 0.08);

    oscillateur.connect(volume).connect(contexte.destination);
    oscillateur.start(attaque);
    oscillateur.stop(relache + 0.1);
    fin = Math.max(fin, debut + duree);
  }

  let arrete = false;
  const arreter = () => {
    if (arrete) return;
    arrete = true;
    window.clearTimeout(minuterie);
    void contexte.close();
  };
  const minuterie = window.setTimeout(
    () => {
      arreter();
      surFin();
    },
    (fin + AVANCE + 0.3) * 1000,
  );
  return { arreter, position: () => contexte.currentTime - depart };
}

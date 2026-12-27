import { midiVersFrequence } from '../src/theorie/notes';

export const FREQUENCE_TEST = 48000;

/** Timbre riche, proche d'un synthétiseur : amplitude de chaque harmonique. */
export const TIMBRE_SYNTHE = [1, 0.5, 0.33, 0.25, 0.2];

export function son(
  midi: number,
  longueur: number,
  timbre = TIMBRE_SYNTHE,
  volume = 0.2,
): Float32Array {
  const fondamentale = midiVersFrequence(midi);
  return Float32Array.from({ length: longueur }, (_, i) =>
    timbre.reduce(
      (somme, amplitude, rang) =>
        somme +
        volume *
          amplitude *
          Math.sin((2 * Math.PI * fondamentale * (rang + 1) * i) / FREQUENCE_TEST),
      0,
    ),
  );
}

export function melange(...signaux: Float32Array[]): Float32Array {
  return signaux[0].map((_, i) => signaux.reduce((somme, s) => somme + s[i], 0));
}

/** Bruit pseudo-aléatoire reproductible d'une exécution à l'autre. */
export function bruit(longueur: number, volume = 0.1): Float32Array {
  let graine = 1;
  return Float32Array.from({ length: longueur }, () => {
    graine = (graine * 48271) % 2147483647;
    return volume * ((graine / 2147483647) * 2 - 1);
  });
}

export const LARGEUR_BLANCHE = 40;
export const LARGEUR_NOIRE = 24;

const NOIRES = new Set([1, 3, 6, 8, 10]);

export interface Touche {
  midi: number;
  x: number;
  largeur: number;
  noire: boolean;
}

/** Position des touches entre deux notes, qui doivent être des touches blanches. */
export function disposerClavier(de: number, a: number): { touches: Touche[]; largeur: number } {
  const touches: Touche[] = [];
  let blanches = 0;

  for (let midi = de; midi <= a; midi++) {
    const noire = NOIRES.has(midi % 12);
    const limite = blanches * LARGEUR_BLANCHE;
    touches.push({
      midi,
      x: noire ? limite - LARGEUR_NOIRE / 2 : limite,
      largeur: noire ? LARGEUR_NOIRE : LARGEUR_BLANCHE,
      noire,
    });
    if (!noire) blanches++;
  }
  return { touches, largeur: blanches * LARGEUR_BLANCHE };
}

/** Octaves entières, de Do à Do, couvrant toutes les notes données. */
export function etendue(notes: number[]): { de: number; a: number } {
  const de = Math.floor(Math.min(...notes) / 12) * 12;
  const a = Math.ceil(Math.max(...notes) / 12) * 12;
  return { de, a: Math.max(a, de + 12) };
}

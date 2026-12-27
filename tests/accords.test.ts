import { describe, expect, it } from 'vitest';
import { analyserAccord, extrairePics } from '../src/audio/accords';
import { FREQUENCE_TEST, melange, son } from './signaux';

const DO_MAJEUR = [60, 64, 67];

function analyser(joues: number[], attendues: number[]) {
  const signal = melange(...joues.map((midi) => son(midi, 8192)));
  return analyserAccord(extrairePics(signal, FREQUENCE_TEST), attendues);
}

describe("vérification d'accord", () => {
  it('valide les accords majeurs et mineurs courants', () => {
    for (const accord of [DO_MAJEUR, [65, 69, 72], [67, 71, 74], [57, 60, 64], [62, 65, 69]]) {
      expect(analyser(accord, accord).reussi, accord.join(' ')).toBe(true);
    }
  });

  it('signale une note manquante', () => {
    expect(analyser([60, 64], DO_MAJEUR)).toMatchObject({ manquantes: [67], reussi: false });
  });

  it('signale une fausse note', () => {
    expect(analyser([60, 63, 67], DO_MAJEUR)).toMatchObject({
      manquantes: [64],
      enTrop: [63],
      reussi: false,
    });
  });
});

import { describe, expect, it } from 'vitest';
import { detecterHauteur } from '../src/audio/detecteurHauteur';
import { noteLaPlusProche } from '../src/theorie/notes';
import { bruit, FREQUENCE_TEST, son } from './signaux';

function detecter(signal: Float32Array) {
  const hauteur = detecterHauteur(signal, FREQUENCE_TEST);
  return hauteur && noteLaPlusProche(hauteur.frequence);
}

describe('detecterHauteur', () => {
  it('reconnaît toutes les notes de Do1 à Do6 (MIDI 36 à 96)', () => {
    for (let midi = 36; midi <= 96; midi++) {
      const note = detecter(son(midi, 4096));
      expect(note?.midi, `note ${midi}`).toBe(midi);
      expect(Math.abs(note!.ecartCents), `justesse de la note ${midi}`).toBeLessThan(10);
    }
  });

  it('retrouve une note dont la fondamentale est absente', () => {
    expect(detecter(son(48, 4096, [0, 1, 0.6, 0.4]))?.midi).toBe(48);
  });

  it('ignore le bruit et le silence', () => {
    expect(detecter(bruit(4096))).toBeNull();
    expect(detecter(new Float32Array(4096))).toBeNull();
  });
});

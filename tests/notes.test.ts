import { describe, expect, it } from 'vitest';
import { midiVersFrequence, nomNote, noteLaPlusProche } from '../src/theorie/notes';

describe('notes', () => {
  it('nomme le do central dans les deux notations', () => {
    expect(nomNote(60, 'solfege')).toBe('Do3');
    expect(nomNote(60, 'anglaise')).toBe('C4');
  });

  it('associe 440 Hz au La', () => {
    expect(midiVersFrequence(69)).toBe(440);
    expect(noteLaPlusProche(440).midi).toBe(69);
  });

  it("mesure l'écart de justesse en cents", () => {
    expect(noteLaPlusProche(445).ecartCents).toBeCloseTo(19.56, 1);
  });
});

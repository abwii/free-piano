import { describe, expect, it } from 'vitest';
import {
  etatInitial,
  exerciceNotes,
  mediane,
  NOTES_EXERCICE,
} from '../src/exercices/exerciceNotes';

const jouer = (midi: number, tirage = 0) =>
  ({ type: 'note', midi, ecartCents: 3, tirage }) as const;

describe('exercice des notes', () => {
  it('passe à une autre note après une réussite', () => {
    const etat = exerciceNotes(etatInitial, jouer(etatInitial.cible));
    expect(etat).toMatchObject({ reussies: 1, jouees: 1, erreur: null });
    expect(etat.cible).not.toBe(etatInitial.cible);
    expect(NOTES_EXERCICE).toContain(etat.cible);
  });

  it('garde la même note après une erreur', () => {
    const etat = exerciceNotes(etatInitial, jouer(62));
    expect(etat).toMatchObject({ cible: 60, reussies: 0, jouees: 1, erreur: 62 });
  });

  it('oublie les écarts après un accordage', () => {
    const etat = exerciceNotes(exerciceNotes(etatInitial, jouer(62)), { type: 'accorde' });
    expect(etat.ecarts).toEqual([]);
    expect(etat.jouees).toBe(1);
  });

  it('calcule la médiane', () => {
    expect(mediane([])).toBeNull();
    expect(mediane([9, -2, 4])).toBe(4);
  });
});

import { describe, expect, it } from 'vitest';
import { Analyseur, TAILLE_BLOC } from '../src/audio/analyseur';
import { SuiviNotes, type EvenementNote } from '../src/audio/suiviNotes';
import { FREQUENCE_TEST, son } from './signaux';

const silence = (blocs: number) => new Float32Array(blocs * TAILLE_BLOC);
const note = (midi: number, blocs: number) => son(midi, blocs * TAILLE_BLOC);

/** Fait passer des sons dans toute la chaîne et liste les notes débutées. */
function notesEntendues(...sons: Float32Array[]): number[] {
  const analyseur = new Analyseur(FREQUENCE_TEST);
  const suivi = new SuiviNotes();
  const evenements: EvenementNote[] = [];
  for (const signal of sons) {
    for (let i = 0; i < signal.length; i += TAILLE_BLOC) {
      evenements.push(...suivi.traiter(analyseur.ajouter(signal.subarray(i, i + TAILLE_BLOC))));
    }
  }
  return evenements.filter((e) => e.type === 'debut').map((e) => e.midi);
}

describe('suivi des notes', () => {
  it('annonce une seule fois une note tenue', () => {
    expect(notesEntendues(silence(5), note(60, 20), silence(5))).toEqual([60]);
  });

  it('distingue deux frappes de la même touche', () => {
    expect(notesEntendues(note(60, 10), silence(5), note(60, 10))).toEqual([60, 60]);
  });

  it('suit un enchaînement sans silence', () => {
    expect(notesEntendues(note(60, 10), note(62, 10), note(64, 10))).toEqual([60, 62, 64]);
  });
});

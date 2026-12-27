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

  it('distingue deux frappes séparées par une très courte coupure', () => {
    for (const coupure of [1, 2, 3]) {
      expect(notesEntendues(note(64, 10), silence(coupure), note(64, 10)), String(coupure)).toEqual(
        [64, 64],
      );
    }
  });

  /** Joue deux notes avec une coupure, à chaque décalage possible, et liste les ratés. */
  function essayer(paires: [number, number][], coupures: number[]): string[] {
    const rates: string[] = [];
    for (const [avant, apres] of paires) {
      for (const coupure of coupures) {
        for (let decalage = 0; decalage < TAILLE_BLOC; decalage += 128) {
          const premiere = son(avant, 6 * TAILLE_BLOC + decalage);
          const seconde = son(apres, 8 * TAILLE_BLOC);
          const signal = new Float32Array(
            Math.ceil((premiere.length + coupure + seconde.length) / TAILLE_BLOC) * TAILLE_BLOC,
          );
          signal.set(premiere);
          signal.set(seconde, premiere.length + coupure);
          const entendues = notesEntendues(signal).join(' ');
          if (entendues !== `${avant} ${apres}`) {
            rates.push(`${avant}>${apres} ${coupure}+${decalage} : ${entendues}`);
          }
        }
      }
    }
    return rates;
  }

  it('entend une touche rejouée, quel que soit le moment de la coupure', () => {
    // Coupures de 45 à 90 ms.
    expect(essayer([[60, 60]], [2160, 2640, 3360, 4320])).toEqual([]);
  });

  it("ne compte pas deux fois l'ancienne note quand une autre commence", () => {
    const paires: [number, number][] = [
      [65, 67],
      [67, 65],
      [62, 64],
      [64, 62],
      [60, 62],
    ];
    expect(essayer(paires, [0, 2160, 3360, 4320])).toEqual([]);
  }, 30_000);

  const trame = (niveau: number, frequence: number | null = 329.6) => ({
    niveau,
    hauteur: frequence === null ? null : { frequence, clarte: 1 },
  });
  const debuts = (trames: ReturnType<typeof trame>[]) => {
    const suivi = new SuiviNotes();
    return trames.flatMap((t) => suivi.traiter(t)).filter((e) => e.type === 'debut').length;
  };

  it("reconnaît une frappe dont l'attaque n'a pas encore de hauteur", () => {
    const tenue = [trame(0.2), trame(0.2), trame(0.2)];
    const reprise = [trame(0.2), trame(0.2), trame(0.2)];
    expect(debuts([...tenue, trame(0.001), trame(0.2, null), ...reprise])).toBe(2);
  });

  it("ne répète pas une note qui s'éteint autour du seuil", () => {
    const extinction = [0.2, 0.2, 0.05, 0.011, 0.009, 0.011, 0.009, 0.011];
    expect(debuts(extinction.map((niveau) => trame(niveau)))).toBe(1);
  });

  it('suit un enchaînement sans silence', () => {
    expect(notesEntendues(note(60, 10), note(62, 10), note(64, 10))).toEqual([60, 62, 64]);
  });
});

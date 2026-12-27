import { describe, expect, it } from 'vitest';
import { expirer, juger, LATENCE, planifier, type Statut } from '../src/exercices/rythme';

const plan = planifier(
  [
    { midi: 60, debut: 0, duree: 1, main: 'droite', mesure: 1 },
    { midi: 60, debut: 2, duree: 2, main: 'droite', mesure: 1 },
  ],
  120,
);
const attente: Statut[] = ['attendue', 'attendue'];

describe('jeu en rythme', () => {
  it('convertit les temps en secondes', () => {
    expect(plan).toEqual([
      { midi: 60, debut: 0, duree: 0.5, main: 'droite' },
      { midi: 60, debut: 1, duree: 1, main: 'droite' },
    ]);
  });

  it('valide une note jouée à temps, en tenant compte du délai de détection', () => {
    expect(juger(plan, attente, 60, 1 + LATENCE)).toEqual(['attendue', 'reussie']);
  });

  it('ignore une mauvaise note ou un mauvais moment', () => {
    expect(juger(plan, attente, 62, LATENCE)).toBe(attente);
    expect(juger(plan, attente, 60, 0.5 + LATENCE)).toBe(attente);
  });

  it('marque les notes manquées une fois leur moment passé', () => {
    expect(expirer(plan, attente, 0.2)).toBe(attente);
    expect(expirer(plan, attente, 0.6)).toEqual(['manquee', 'attendue']);
  });
});

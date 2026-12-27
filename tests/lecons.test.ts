// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { exercicesDe, LECONS } from '../src/contenu/lecons';
import { MORCEAUX } from '../src/contenu/morceaux';
import { disposerClavier, etendue } from '../src/theorie/clavier';
import { decouper, lireNotes } from '../src/theorie/partition';

const exercices = LECONS.flatMap((lecon) => lecon.etapes).filter((etape) => etape.type !== 'texte');

describe('contenu des leçons', () => {
  it('donne à chaque exercice un identifiant unique', () => {
    const identifiants = LECONS.flatMap(exercicesDe);
    expect(new Set(identifiants).size).toBe(identifiants.length);
  });

  it('ne demande que des notes présentes sur le clavier dessiné', () => {
    for (const etape of exercices) {
      if (etape.type !== 'touches') continue;
      for (const midi of etape.notes.flat()) {
        expect(midi, etape.id).toBeGreaterThanOrEqual(etape.clavier.de);
        expect(midi, etape.id).toBeLessThanOrEqual(etape.clavier.a);
      }
    }
  });

  it('contient des partitions lisibles, aux doigtés et durées cohérents', () => {
    const partitions = [
      ...exercices.flatMap((etape) => (etape.type === 'partition' ? [etape.musicXml] : [])),
      ...MORCEAUX.map((morceau) => morceau.musicXml),
    ];
    for (const xml of partitions) {
      const notes = lireNotes(xml);
      expect(decouper(notes).length).toBeGreaterThan(0);
      for (const note of notes) expect(note.duree).toBeGreaterThan(0);
    }
  });
});

describe('clavier dessiné', () => {
  it('place les touches noires à cheval sur les blanches', () => {
    const { touches, largeur } = disposerClavier(60, 64);
    expect(largeur).toBe(120);
    expect(touches.map((t) => t.x)).toEqual([0, 28, 40, 68, 80]);
  });

  it("s'étend sur des octaves entières", () => {
    expect(etendue([60, 67])).toEqual({ de: 60, a: 72 });
    expect(etendue([50, 74])).toEqual({ de: 48, a: 84 });
  });
});

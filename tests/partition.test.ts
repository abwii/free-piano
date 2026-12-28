// @vitest-environment jsdom
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { importerPartition } from '../src/contenu/importer';
import { MORCEAUX } from '../src/contenu/morceaux';
import { ecrireSerie, SERIES, tirer } from '../src/exercices/lecture';
import { debutPartition, suivrePartition } from '../src/exercices/suivrePartition';
import {
  choisirMains,
  choisirPassage,
  decouper,
  depuisLeDebut,
  dernierDepart,
  estPolyphonique,
  lireNotes,
} from '../src/theorie/partition';

const note = (step: string, duree = 1, autres = '', octave = 4) =>
  `<note>${autres}<pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>${duree}</duration></note>`;
const partition = (...mesures: string[]) =>
  `<score-partwise><part>${mesures.map((m) => `<measure>${m}</measure>`).join('')}</part></score-partwise>`;
const morceau = (id: string) => lireNotes(MORCEAUX.find((m) => m.id === id)!.musicXml);

describe('lecture du MusicXML', () => {
  it("lit les trente notes de l'Ode à la joie", () => {
    const notes = morceau('ode-a-la-joie').map((n) => n.midi);
    expect(notes).toHaveLength(30);
    expect(notes.slice(0, 4)).toEqual([64, 64, 65, 67]);
    expect(notes.at(-1)).toBe(60);
  });

  it('tient compte des altérations, des silences et des liaisons', () => {
    const xml = partition(
      '<note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch><duration>1</duration></note>' +
        '<note><rest/><duration>1</duration></note>' +
        note('B') +
        note('B', 1, '<tie type="stop"/>'),
    );
    expect(lireNotes(xml)).toEqual([
      { midi: 66, debut: 0, duree: 1, main: 'droite', mesure: 1 },
      { midi: 71, debut: 2, duree: 2, main: 'droite', mesure: 1 },
    ]);
  });

  it('lit les accords, les deux portées et les notes tenues', () => {
    const xml = partition(
      note('C', 2, '', 5).replace('</note>', '<staff>1</staff></note>') +
        note('E', 2, '<chord/>', 5).replace('</note>', '<staff>1</staff></note>') +
        '<backup><duration>2</duration></backup>' +
        note('C', 1, '', 3).replace('</note>', '<staff>2</staff></note>') +
        note('G', 1, '', 3).replace('</note>', '<staff>2</staff></note>'),
    );
    const notes = lireNotes(xml);
    expect(decouper(notes)).toEqual([
      { instant: 0, notes: [48, 72, 76], tenues: [] },
      { instant: 1, notes: [55], tenues: [72, 76] },
    ]);
    expect(choisirMains(notes, 'gauche').map((n) => n.midi)).toEqual([48, 55]);
    expect(estPolyphonique(decouper(notes))).toBe(true);
    expect(estPolyphonique(decouper(choisirMains(notes, 'gauche')))).toBe(false);
  });

  it('commence chaque mesure après la précédente, même incomplète', () => {
    const notes = lireNotes(partition(note('C'), note('D') + note('E')));
    expect(notes.map((n) => n.debut)).toEqual([0, 1, 2]);
  });

  it('isole un passage, en comptant la levée comme mesure zéro', () => {
    const notes = morceau('lettre-a-elise');
    expect(notes[0].mesure).toBe(0);

    const passage = choisirPassage(notes, 2, 3);
    expect(new Set(passage.map((n) => n.mesure))).toEqual(new Set([2, 3]));
    expect(passage[0].debut).toBeGreaterThan(0);
    expect(depuisLeDebut(passage)[0].debut).toBe(0);
  });

  it("refuse ce qui n'est pas une partition", () => {
    expect(() => lireNotes('bonjour')).toThrow();
    expect(() => lireNotes('<score-partwise/>')).toThrow(/Aucune note/);
  });
});

describe('import', () => {
  const xml = partition(note('C')).replace(
    '<part>',
    '<work><work-title>Mon air</work-title></work><part>',
  );

  it('ouvre un fichier compressé', async () => {
    const archive = new JSZip();
    archive.file(
      'META-INF/container.xml',
      '<container><rootfile full-path="air.xml"/></container>',
    );
    archive.file('air.xml', xml);
    const octets = await archive.generateAsync({ type: 'uint8array' });

    const importe = await importerPartition(new File([octets.slice()], 'air.mxl'));
    expect(importe.source).toBe('musicxml');
    expect(importe.morceau).toMatchObject({
      titre: { fr: 'Mon air' },
      niveau: null,
      musicXml: xml,
    });
  });

  it('ouvre une archive sans sommaire', async () => {
    const archive = new JSZip();
    archive.file('air.xml', partition(note('C')));
    const octets = await archive.generateAsync({ type: 'uint8array' });

    const { morceau } = await importerPartition(new File([octets.slice()], 'air.zip'));
    expect(morceau.titre.fr).toBe('air');
  });
});

describe('suivi de l’écoute', () => {
  it('désigne la dernière note commencée', () => {
    const notes = lireNotes(partition(note('C') + note('D', 2) + note('E')));
    expect([-1, 0, 0.9, 1, 2.5, 3, 9].map((t) => dernierDepart(notes, t))).toEqual([
      0, 0, 0, 1, 1, 3, 3,
    ]);
  });
});

describe('lecture à vue', () => {
  it('écrit les notes tirées, sans répétition immédiate', () => {
    for (const { notes, cle } of SERIES) {
      const tirage = tirer(notes);
      expect(tirage).toHaveLength(8);
      expect(tirage.every((midi, i) => notes.includes(midi) && midi !== tirage[i - 1])).toBe(true);
      expect(lireNotes(ecrireSerie(tirage, cle)).map((n) => n.midi)).toEqual(tirage);
    }
  });
});

describe('mode attente', () => {
  const depart = debutPartition([
    { instant: 0, notes: [60], tenues: [] },
    { instant: 1, notes: [62], tenues: [] },
  ]);

  it('avance seulement sur la bonne note', () => {
    const erreur = suivrePartition(depart, { type: 'note', midi: 61 });
    expect(erreur).toMatchObject({ position: 0, fausses: [61], erreurs: 1 });

    const suite = suivrePartition(erreur, { type: 'note', midi: 60 });
    expect(suite).toMatchObject({ position: 1, fausses: [], erreurs: 1 });
  });

  it('permet de passer une note, se termine puis recommence', () => {
    const fin = suivrePartition(suivrePartition(depart, { type: 'passer' }), { type: 'reussi' });
    expect(fin).toMatchObject({ position: 2, erreurs: 0 });
    expect(suivrePartition(fin, { type: 'passer' })).toBe(fin);
    expect(suivrePartition(fin, { type: 'recommencer' })).toEqual(depart);
  });
});

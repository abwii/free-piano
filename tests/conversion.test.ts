// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { importerPartition } from '../src/contenu/importer';
import { MORCEAUX } from '../src/contenu/morceaux';
import { lireGravure, type Glyphe, type PageGravee, type Trait } from '../src/conversion/gravure';
import { ecrireMidi, midiVersMusicXml, musicXmlVersMidi } from '../src/conversion/midi';
import { lireNotes, type NotePartition } from '../src/theorie/partition';

const resume = (notes: NotePartition[]) =>
  notes.map((n) => `${n.debut} ${n.duree} ${n.midi} ${n.main}`).sort();

/** Un fichier MIDI d'une piste, à 96 tics par noire. */
const midi = (...evenements: number[]) => {
  const piste = [...evenements, 0, 0xff, 0x2f, 0];
  return new Uint8Array([
    ...[0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96],
    ...[0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, piste.length],
    ...piste,
  ]);
};

describe('MIDI', () => {
  it('garde les notes des morceaux après un aller-retour', () => {
    for (const morceau of MORCEAUX) {
      const notes = lireNotes(morceau.musicXml);
      const octets = musicXmlVersMidi(morceau.musicXml, morceau.tempo);
      const relues = lireNotes(midiVersMusicXml(octets, 'x'));

      // Le MIDI ne garde pas la levée : on compare à partir de la première note.
      const hauteurs = (liste: NotePartition[]) => liste.map((n) => n.midi);
      expect(hauteurs(relues), morceau.id).toEqual(hauteurs(notes));
      const ecarts = (liste: NotePartition[]) => liste.map((n) => n.debut - liste[0].debut);
      expect(ecarts(relues), morceau.id).toEqual(ecarts(notes));
      const chiffrage = (xml: string) => /<beats>.*<\/beat-type>/.exec(xml)?.[0];
      expect(chiffrage(midiVersMusicXml(octets, 'x')), morceau.id).toBe(
        chiffrage(morceau.musicXml),
      );
    }
  });

  it('lit le statut courant et lie les notes à cheval sur deux mesures', () => {
    // Do3 pendant trois temps, puis Mi3 pendant deux, sans répéter le statut.
    const octets = midi(0, 0x90, 60, 80, 0x82, 0x20, 60, 0, 0, 64, 80, 0x81, 0x40, 64, 0);
    const xml = midiVersMusicXml(octets, 'Essai');

    expect(xml).toContain('<tie type="start"/>');
    expect(resume(lireNotes(xml))).toEqual(['0 3 60 droite', '3 2 64 droite']);
  });

  it('refuse un fichier sans note', async () => {
    await expect(importerPartition(new File([midi()], 'vide.mid'))).rejects.toMatchObject({
      raison: 'midi',
    });
  });

  it('importe un fichier MIDI sous le nom du fichier', async () => {
    const octets = ecrireMidi(lireNotes(MORCEAUX[0].musicXml), 90);
    const { morceau, source } = await importerPartition(new File([octets], 'Mon air.mid'));

    expect(source).toBe('midi');
    expect(morceau.titre.fr).toBe('Mon air');
    expect(morceau.tempo).toBe(90);
  });
});

describe('gravure', () => {
  /*
   * Une portée en clé de Sol dessinée à la main : interligne 5, ligne du bas à
   * 100, et un Fa dièse à l'armure.
   */
  const glyphe = (code: number, x: number, y: number): Glyphe => ({ code, x, y, taille: 20 });
  const trait = (x1: number, y1: number, x2: number, y2: number): Trait => ({ x1, y1, x2, y2 });
  const lignes = [100, 105, 110, 115, 120].map((y) => trait(20, y, 400, y));
  const barre = (x: number) => trait(x, 100, x, 120);
  const tete = (x: number, degre: number) => glyphe(0xe0a4, x, 100 + (degre - 30) * 2.5);
  // Hampe montante, à droite de la tête ; `hauteur` peut valoir une portée entière.
  const hampe = (x: number, degre: number, hauteur = 17) => {
    const y = 100 + (degre - 30) * 2.5;
    return trait(x + 5.95, y, x + 5.95, y + hauteur);
  };

  const page: PageGravee = {
    largeur: 420,
    glyphes: [
      glyphe(0xe050, 22, 105),
      glyphe(0xe262, 39, 120),
      glyphe(0xe084, 50, 115),
      glyphe(0xe084, 50, 105),
      // Première mesure : quatre noires : deux Fa et un Mi à hampe très haute.
      tete(70, 38),
      tete(110, 31),
      tete(150, 30),
      tete(190, 33),
      // Seconde mesure : deux croches liées par une ligature, puis une pause.
      tete(240, 32),
      tete(270, 34),
      glyphe(0xe4e5, 300, 110),
      glyphe(0xe4e4, 340, 110),
    ],
    traits: [
      ...lignes,
      barre(220),
      barre(400),
      hampe(70, 38),
      hampe(110, 31),
      // De la ligne du bas à celle du haut : elle ressemble à une barre de mesure.
      hampe(150, 30, 20),
      hampe(190, 33),
      hampe(240, 32),
      hampe(270, 34),
    ],
    formes: [
      {
        courbe: false,
        points: [
          [245.95, 122],
          [275.95, 127],
          [275.95, 125],
          [245.95, 120],
        ],
      },
    ],
    textes: [
      { texte: 'Mon air', x: 200, y: 300, taille: 24 },
      { texte: '= 90', x: 30, y: 140, taille: 10 },
    ],
  };

  it('lit hauteurs, durées, armure et titre', () => {
    const lecture = lireGravure([page], 'défaut');
    const notes = lireNotes(lecture.musicXml);

    expect(lecture.titre).toBe('Mon air');
    expect(lecture.musicXml).toContain('<fifths>1</fifths>');
    expect(lecture.musicXml).toContain('<sound tempo="90"/>');
    expect(lecture.aVerifier).toEqual([]);
    expect(notes.map((n) => [n.mesure, n.debut, n.duree, n.midi])).toEqual([
      [1, 0, 1, 78], // Fa dièse par l'armure
      [1, 1, 1, 66],
      [1, 2, 1, 64],
      [1, 3, 1, 69],
      [2, 4, 0.5, 67],
      [2, 4.5, 0.5, 71],
    ]);
  });

  it('signale une mesure dont le compte n’y est pas', () => {
    const incomplete = { ...page, glyphes: page.glyphes.filter((g) => g.code !== 0xe4e4) };
    expect(lireGravure([incomplete], 'x').aVerifier).toEqual([2]);
  });

  it('réunit deux portées en une partition pour les deux mains', () => {
    // La même mesure aux deux mains : une ronde en haut, une ronde en bas.
    const ronde = (x: number, y: number) => glyphe(0xe0a2, x, y);
    const deux: PageGravee = {
      ...page,
      glyphes: [glyphe(0xe050, 22, 105), glyphe(0xe062, 22, 55), ronde(70, 100), ronde(70, 40)],
      traits: [
        ...lignes,
        ...[40, 45, 50, 55, 60].map((y) => trait(20, y, 400, y)),
        trait(400, 40, 400, 120),
      ],
      formes: [],
    };
    const notes = lireNotes(lireGravure([deux], 'x').musicXml);

    expect(notes.map((n) => [n.debut, n.duree, n.midi, n.main])).toEqual([
      [0, 4, 43, 'gauche'],
      [0, 4, 64, 'droite'],
    ]);
  });

  it('lit la police de MuseScore 2 et un tempo dessiné chiffre par chiffre', () => {
    const anciens: Record<number, number> = {
      0xe050: 0xe19e,
      0xe262: 0xe10e,
      0xe0a4: 0xe12d,
      0xe4e5: 0xe107,
      0xe4e4: 0xe101,
    };
    const ancienne: PageGravee = {
      ...page,
      glyphes: page.glyphes
        .filter((g) => g.code !== 0xe084)
        .map((g) => ({ ...g, code: anciens[g.code] ?? g.code })),
      textes: [
        { texte: '4', x: 50, y: 115, taille: 20 },
        { texte: '4', x: 50, y: 105, taille: 20 },
        { texte: '=', x: 30, y: 140, taille: 10 },
        ...['1', '7', '6'].map((texte, i) => ({ texte, x: 40 + i * 6, y: 140, taille: 10 })),
      ],
    };
    const lecture = lireGravure([ancienne], 'défaut');

    expect(lecture.titre).toBe('défaut');
    expect(lecture.musicXml).toContain('<sound tempo="176"/>');
    expect(lireNotes(lecture.musicXml)).toEqual(lireNotes(lireGravure([page], 'x').musicXml));
  });

  it('refuse une page sans symbole musical', () => {
    expect(() => lireGravure([{ ...page, glyphes: [] }], 'x')).toThrow();
  });
});

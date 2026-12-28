import { describe, expect, it } from 'vitest';
import { analyserAccord, extrairePics, picsJoues } from '../src/audio/accords';
import { TAILLE_BLOC } from '../src/audio/analyseur';
import {
  etablirProfil,
  NOTES_CALIBRAGE,
  ReleveurNote,
  type ReleveNote,
} from '../src/audio/calibrage';
import { detecterHauteur } from '../src/audio/detecteurHauteur';
import { PROFIL_NEUTRE, type ProfilSonore } from '../src/audio/profil';
import { SessionEcoute } from '../src/audio/sessionEcoute';
import { noteLaPlusProche } from '../src/theorie/notes';
import { bruit, FREQUENCE_TEST, melange, son } from './signaux';

/** Ce qu'un micro de téléphone capte d'un petit haut-parleur. */
const TELEPHONE = [0.12, 1, 0.15, 0.4, 0.1];
/** Le même, en pire : le son de base a presque disparu. */
const TRES_FAIBLE = [0.04, 1, 0.04, 0.4];

function detecter(signal: Float32Array, seuil?: number) {
  const hauteur = detecterHauteur(signal, FREQUENCE_TEST, seuil);
  return hauteur && noteLaPlusProche(hauteur.frequence).midi;
}

/** Fait écouter chaque note du calibrage, telle que « joue » la produit. */
function calibrer(joue: (midi: number) => Float32Array) {
  const releves: ReleveNote[] = [];
  for (const attendue of NOTES_CALIBRAGE) {
    const releveur = new ReleveurNote(attendue);
    const signal = joue(attendue);
    for (let i = 0; i < 8; i++) {
      const ecoutee = releveur.traiter(signal, FREQUENCE_TEST, true);
      if (ecoutee?.type === 'retenue') releves.push(ecoutee.releve);
    }
  }
  return { releves, ...etablirProfil(releves) };
}

/** La note reconnue par une écoute réglée sur ce profil. */
function entendue(signal: Float32Array, profil: ProfilSonore) {
  const session = new SessionEcoute(FREQUENCE_TEST, profil);
  for (let i = 0; i < 30; i++) session.traiter(new Float32Array(TAILLE_BLOC));
  for (let i = 0; i + TAILLE_BLOC <= signal.length; i += TAILLE_BLOC) {
    const mesure = session.traiter(signal.slice(i, i + TAILLE_BLOC));
    const debut = mesure?.evenements.find((e) => e.type === 'debut');
    if (debut) return debut.midi;
  }
  return null;
}

describe('octave', () => {
  it('ne prend plus un Do3 au son de base faible pour un Do4', () => {
    // La détection seule, sans correction, se trompe bien d'une octave.
    expect(detecter(son(60, 4096, TELEPHONE), Infinity)).toBe(72);

    for (let midi = 48; midi <= 72; midi++) {
      expect(detecter(son(midi, 4096, TELEPHONE)), `note ${midi}`).toBe(midi);
    }
  });

  it('laisse les vraies notes aiguës à leur place, même dans le bruit', () => {
    for (let midi = 60; midi <= 96; midi++) {
      const signal = melange(son(midi, 4096), bruit(4096, 0.02));
      expect(detecter(signal, 0.02), `note ${midi}`).toBe(midi);
    }
  });
});

describe('calibrage', () => {
  it('ne change rien pour un clavier bien entendu', () => {
    const { profil, releves, ambigues } = calibrer((midi) => son(midi, 4096));

    expect(releves).toHaveLength(NOTES_CALIBRAGE.length);
    expect(profil.la).toBeCloseTo(440, 0);
    expect(profil).toMatchObject({ decalage: 0, fondamentaleFaible: false });
    expect(ambigues).toEqual([]);
  });

  it('apprend à retrouver un son de base presque absent', () => {
    const signal = son(60, 24000, TRES_FAIBLE);
    expect(entendue(signal, PROFIL_NEUTRE)).toBe(72);

    const { profil } = calibrer((midi) => son(midi, 4096, TRES_FAIBLE));
    expect(profil.fondamentaleFaible).toBe(true);
    expect(entendue(signal, profil)).toBe(60);
    expect(entendue(son(72, 24000, TRES_FAIBLE), profil)).toBe(72);
  });

  it('reconnaît un clavier qui sonne une octave plus haut', () => {
    const { profil } = calibrer((midi) => son(midi + 12, 4096));

    expect(profil.decalage).toBe(12);
    expect(entendue(son(72, 24000), profil)).toBe(60);
    const pics = picsJoues(son(72, 8192), FREQUENCE_TEST, profil);
    expect(analyserAccord(pics, [60], profil.la).reussi).toBe(true);
  });

  it('attend que la note d’avant se taise avant de juger', () => {
    const releveur = new ReleveurNote(67, 64);
    const ecouter = (signal: Float32Array, audible = true) =>
      Array.from({ length: 8 }, () => releveur.traiter(signal, FREQUENCE_TEST, audible)).filter(
        Boolean,
      );

    expect(ecouter(son(64, 4096, TELEPHONE))).toEqual([]);
    ecouter(new Float32Array(4096), false);
    // Rejouée après un silence, c'est bien une erreur, annoncée à la bonne octave.
    expect(ecouter(son(64, 4096, TELEPHONE))).toEqual([{ type: 'autre', midi: 64 }]);
  });

  it('signale une note autre que celle demandée', () => {
    const releveur = new ReleveurNote(60);
    const signal = son(62, 4096);
    const reponses = Array.from({ length: 8 }, () =>
      releveur.traiter(signal, FREQUENCE_TEST, true),
    );

    expect(reponses.filter(Boolean)).toEqual([{ type: 'autre', midi: 62 }]);
  });
});

describe('accord au son de base faible', () => {
  const accord = (notes: number[]) =>
    extrairePics(melange(...notes.map((midi) => son(midi, 8192, TELEPHONE))), FREQUENCE_TEST);

  it('est validé une fois le micro calibré', () => {
    const pics = accord([60, 64, 67]);
    expect(analyserAccord(pics, [60, 64, 67], 440, [], true)).toMatchObject({
      manquantes: [],
      reussi: true,
    });
  });

  it('ne valide pas pour autant l’octave au-dessus', () => {
    expect(analyserAccord(accord([72]), [60], 440, [], true).reussi).toBe(false);
  });
});

import type { ParseKeys } from 'i18next';
import auClairDeuxMains from './partitions/au-clair-deux-mains.musicxml?raw';
import auClairGauche from './partitions/au-clair-de-la-lune-gauche.musicxml?raw';
import auClair from './partitions/au-clair-de-la-lune.musicxml?raw';
import cinqNotesGauche from './partitions/cinq-notes-gauche.musicxml?raw';
import cinqNotes from './partitions/cinq-notes.musicxml?raw';
import deuxMainsTenue from './partitions/deux-mains-tenue.musicxml?raw';
import doReMi from './partitions/do-re-mi.musicxml?raw';
import gamme from './partitions/gamme.musicxml?raw';
import odeALaJoie from './partitions/ode-a-la-joie.musicxml?raw';
import solMajeur from './partitions/sol-majeur.musicxml?raw';

/** Ce que montre un clavier dessiné. */
export interface DessinClavier {
  de: number;
  a: number;
  marquees?: number[];
  /** Numéro du doigt à placer sur chaque touche. */
  doigts?: Record<number, number>;
}

export type Etape =
  | { type: 'texte'; texte: ParseKeys; clavier?: DessinClavier }
  /** Jouer des notes ou des accords, guidé par le clavier dessiné. */
  | {
      type: 'touches';
      id: string;
      texte: ParseKeys;
      notes: (number | number[])[];
      clavier: DessinClavier;
    }
  /** Jouer une suite de notes en lisant la partition. */
  | { type: 'partition'; id: string; texte: ParseKeys; musicXml: string };

export interface Lecon {
  id: string;
  niveau: 1 | 2 | 3;
  titre: ParseKeys;
  etapes: Etape[];
}

const MAIN_DROITE = { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 };
const MAIN_GAUCHE = { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 };

const OCTAVE_DROITE = { de: 60, a: 72 };
const OCTAVE_GAUCHE = { de: 48, a: 60 };

export const LECONS: Lecon[] = [
  {
    id: 'clavier',
    niveau: 1,
    titre: 'lecons.clavier.titre',
    etapes: [
      {
        type: 'texte',
        texte: 'lecons.clavier.touches',
        clavier: { de: 48, a: 76, marquees: [48, 60, 72] },
      },
      {
        type: 'touches',
        id: 'clavier-do-central',
        texte: 'lecons.clavier.doCentral',
        notes: [60, 60, 60],
        clavier: OCTAVE_DROITE,
      },
      {
        type: 'touches',
        id: 'clavier-sept-notes',
        texte: 'lecons.clavier.septNotes',
        notes: [60, 62, 64, 65, 67, 69, 71, 72],
        clavier: OCTAVE_DROITE,
      },
    ],
  },
  {
    id: 'doigts',
    niveau: 1,
    titre: 'lecons.doigts.titre',
    etapes: [
      { type: 'texte', texte: 'lecons.doigts.position' },
      {
        type: 'texte',
        texte: 'lecons.doigts.numeros',
        clavier: { ...OCTAVE_DROITE, doigts: MAIN_DROITE },
      },
      {
        type: 'touches',
        id: 'doigts-monter',
        texte: 'lecons.doigts.monter',
        notes: [60, 62, 64, 65, 67, 65, 64, 62, 60],
        clavier: { ...OCTAVE_DROITE, doigts: MAIN_DROITE },
      },
      {
        type: 'touches',
        id: 'doigts-sauter',
        texte: 'lecons.doigts.sauter',
        notes: [60, 64, 62, 65, 64, 67, 64, 60],
        clavier: { ...OCTAVE_DROITE, doigts: MAIN_DROITE },
      },
    ],
  },
  {
    id: 'do-re-mi',
    niveau: 1,
    titre: 'lecons.doReMi.titre',
    etapes: [
      { type: 'texte', texte: 'lecons.doReMi.portee' },
      { type: 'texte', texte: 'lecons.doReMi.durees' },
      {
        type: 'partition',
        id: 'do-re-mi-exercice',
        texte: 'lecons.doReMi.exercice',
        musicXml: doReMi,
      },
      {
        type: 'partition',
        id: 'au-clair-de-la-lune',
        texte: 'lecons.doReMi.auClair',
        musicXml: auClair,
      },
    ],
  },
  {
    id: 'fa-sol',
    niveau: 1,
    titre: 'lecons.faSol.titre',
    etapes: [
      { type: 'texte', texte: 'lecons.faSol.portee' },
      {
        type: 'partition',
        id: 'cinq-notes',
        texte: 'lecons.faSol.exercice',
        musicXml: cinqNotes,
      },
      {
        type: 'partition',
        id: 'ode-a-la-joie',
        texte: 'lecons.faSol.ode',
        musicXml: odeALaJoie,
      },
    ],
  },
  {
    id: 'main-gauche',
    niveau: 2,
    titre: 'lecons.mainGauche.titre',
    etapes: [
      {
        type: 'texte',
        texte: 'lecons.mainGauche.position',
        clavier: { ...OCTAVE_GAUCHE, doigts: MAIN_GAUCHE },
      },
      {
        type: 'touches',
        id: 'gauche-monter',
        texte: 'lecons.mainGauche.monter',
        notes: [48, 50, 52, 53, 55, 53, 52, 50, 48],
        clavier: { ...OCTAVE_GAUCHE, doigts: MAIN_GAUCHE },
      },
      { type: 'texte', texte: 'lecons.mainGauche.cleDeFa' },
      {
        type: 'partition',
        id: 'cinq-notes-gauche',
        texte: 'lecons.mainGauche.exercice',
        musicXml: cinqNotesGauche,
      },
      {
        type: 'partition',
        id: 'au-clair-gauche',
        texte: 'lecons.mainGauche.auClair',
        musicXml: auClairGauche,
      },
    ],
  },
  {
    id: 'gamme',
    niveau: 2,
    titre: 'lecons.gamme.titre',
    etapes: [
      { type: 'texte', texte: 'lecons.gamme.pouce' },
      { type: 'partition', id: 'gamme-de-do', texte: 'lecons.gamme.exercice', musicXml: gamme },
    ],
  },
  {
    id: 'alterations',
    niveau: 2,
    titre: 'lecons.alterations.titre',
    etapes: [
      {
        type: 'texte',
        texte: 'lecons.alterations.noires',
        clavier: { ...OCTAVE_DROITE, marquees: [61, 63, 66, 68, 70] },
      },
      {
        type: 'touches',
        id: 'alterations-monter',
        texte: 'lecons.alterations.monter',
        notes: [60, 61, 62, 63, 64],
        clavier: OCTAVE_DROITE,
      },
      { type: 'texte', texte: 'lecons.alterations.armure' },
      {
        type: 'partition',
        id: 'alterations-sol',
        texte: 'lecons.alterations.exercice',
        musicXml: solMajeur,
      },
    ],
  },
  {
    id: 'deux-mains',
    niveau: 3,
    titre: 'lecons.deuxMains.titre',
    etapes: [
      { type: 'texte', texte: 'lecons.deuxMains.methode' },
      {
        type: 'partition',
        id: 'deux-mains-tenue',
        texte: 'lecons.deuxMains.tenue',
        musicXml: deuxMainsTenue,
      },
      {
        type: 'partition',
        id: 'deux-mains-au-clair',
        texte: 'lecons.deuxMains.auClair',
        musicXml: auClairDeuxMains,
      },
    ],
  },
  {
    id: 'accords',
    niveau: 3,
    titre: 'lecons.accords.titre',
    etapes: [
      {
        type: 'texte',
        texte: 'lecons.accords.principe',
        clavier: { ...OCTAVE_DROITE, doigts: { 60: 1, 64: 3, 67: 5 } },
      },
      {
        type: 'touches',
        id: 'accords-do',
        texte: 'lecons.accords.do',
        notes: [
          [60, 64, 67],
          [60, 64, 67],
          [60, 64, 67],
        ],
        clavier: OCTAVE_DROITE,
      },
      {
        type: 'touches',
        id: 'accords-suite',
        texte: 'lecons.accords.suite',
        notes: [
          [60, 64, 67],
          [65, 69, 72],
          [67, 71, 74],
          [60, 64, 67],
        ],
        clavier: { de: 60, a: 76 },
      },
    ],
  },
];

/** Identifiants des exercices d'une leçon. */
export function exercicesDe(lecon: Lecon): string[] {
  return lecon.etapes.flatMap((etape) => (etape.type === 'texte' ? [] : [etape.id]));
}

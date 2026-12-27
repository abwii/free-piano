import { lireNotes, type Main, type NotePartition } from '../theorie/partition';
import {
  DIVISIONS,
  ecrireMusicXml,
  longueurMesure,
  type Evenement,
  type Hauteur,
  type Portee,
} from './ecrireMusicXml';

export interface NoteMidi {
  midi: number;
  /** Début et fin, en noires. */
  debut: number;
  fin: number;
  piste: number;
}

export interface Midi {
  notes: NoteMidi[];
  tempo: number;
  mesure: [number, number];
  armure: number;
}

const PERCUSSIONS = 9;

/** Lit un fichier MIDI : notes, tempo, mesure et armure. */
export function lireMidi(octets: Uint8Array): Midi {
  let position = 0;
  const octet = () => {
    if (position >= octets.length) throw new Error('Fichier MIDI tronqué');
    return octets[position++];
  };
  const entier = (taille: number) => {
    let valeur = 0;
    for (let i = 0; i < taille; i++) valeur = valeur * 256 + octet();
    return valeur;
  };
  const variable = () => {
    let valeur = 0;
    let suivant: number;
    do {
      suivant = octet();
      valeur = valeur * 128 + (suivant & 0x7f);
    } while (suivant & 0x80);
    return valeur;
  };
  const identifiant = () => String.fromCharCode(octet(), octet(), octet(), octet());

  if (identifiant() !== 'MThd') throw new Error("Ce n'est pas un fichier MIDI");
  const finEntete = entier(4) + position;
  entier(2); // format
  const pistes = entier(2);
  const parNoire = entier(2);
  if (parNoire === 0 || parNoire >= 0x8000) throw new Error('Division MIDI non prise en charge');
  position = finEntete;

  const midi: Midi = { notes: [], tempo: 0, mesure: [4, 4], armure: 0 };
  let mesureLue = false;
  let armureLue = false;

  for (let piste = 0; piste < pistes && position + 8 <= octets.length; piste++) {
    const type = identifiant();
    const fin = entier(4) + position;
    if (type !== 'MTrk') {
      position = fin;
      continue;
    }
    const enCours = new Map<number, number>();
    let instant = 0;
    let statut = 0;

    while (position < fin) {
      instant += variable() / parNoire;
      // Un octet sans le bit de poids fort reprend le statut précédent.
      if (octets[position] & 0x80) statut = octet();

      if (statut === 0xff) {
        const meta = octet();
        const suite = variable() + position;
        if (meta === 0x51 && !midi.tempo) midi.tempo = Math.round(60_000_000 / entier(3));
        if (meta === 0x58 && !mesureLue) {
          midi.mesure = [octet(), 2 ** octet()];
          mesureLue = true;
        }
        if (meta === 0x59 && !armureLue) {
          midi.armure = (octet() << 24) >> 24;
          armureLue = true;
        }
        position = suite;
      } else if (statut === 0xf0 || statut === 0xf7) {
        position += variable();
      } else {
        const genre = statut >> 4;
        const canal = statut & 0x0f;
        const note = octet();
        const force = genre === 0xc || genre === 0xd ? 0 : octet();
        if ((genre !== 0x8 && genre !== 0x9) || canal === PERCUSSIONS) continue;

        const cle = canal * 128 + note;
        const debut = enCours.get(cle);
        if (debut !== undefined) {
          midi.notes.push({ midi: note, debut, fin: instant, piste });
          enCours.delete(cle);
        }
        if (genre === 0x9 && force > 0) enCours.set(cle, instant);
      }
    }
    position = fin;
  }

  if (midi.notes.length === 0) throw new Error('Aucune note dans le fichier MIDI');
  midi.tempo ||= 120;
  midi.notes.sort((a, b) => a.debut - b.debut || a.midi - b.midi);
  return midi;
}

/** Deux pistes ou plus : la plus grave va à la main gauche. Sinon, coupure au Do central. */
function repartir(notes: NoteMidi[]): (note: NoteMidi) => Main {
  const pistes = [...new Set(notes.map((n) => n.piste))];
  if (pistes.length < 2) return (note) => (note.midi >= 60 ? 'droite' : 'gauche');

  const moyenne = (piste: number) => {
    const siennes = notes.filter((n) => n.piste === piste);
    return siennes.reduce((somme, n) => somme + n.midi, 0) / siennes.length;
  };
  const grave = pistes.reduce((a, b) => (moyenne(a) <= moyenne(b) ? a : b));
  return (note) => (note.piste === grave ? 'gauche' : 'droite');
}

const DIESES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BEMOLS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function epeler(midi: number, armure: number): Hauteur {
  const nom = (armure < 0 ? BEMOLS : DIESES)[midi % 12];
  const alter = nom.endsWith('#') ? 1 : nom.endsWith('b') ? -1 : 0;
  return { pas: nom[0], alter, octave: Math.floor(midi / 12) - 1 };
}

/** Découpe une durée en figures qui tombent sur des positions lisibles. */
function figures(depuis: number, duree: number): number[] {
  const alignements: [valeur: number, pas: number][] = [
    [16, 16],
    [12, 4],
    [8, 4],
    [6, 2],
    [4, 2],
    [3, 1],
    [2, 1],
    [1, 1],
  ];
  const resultat: number[] = [];
  let position = depuis;
  let reste = duree;
  while (reste > 0) {
    const [valeur] = alignements.find(([v, pas]) => v <= reste && position % pas === 0)!;
    resultat.push(valeur);
    position += valeur;
    reste -= valeur;
  }
  return resultat;
}

interface Bloc {
  debut: number;
  fin: number;
  midis: number[];
}

/** Une main sur sa portée : accords, silences, et liaisons d'une mesure à l'autre. */
function composer(blocs: Bloc[], nombre: number, longueur: number, armure: number): Evenement[][] {
  const mesures: Evenement[][] = Array.from({ length: nombre }, () => []);
  let instant = 0;

  const poser = (fin: number, midis: number[]) => {
    const debut = instant;
    while (instant < fin) {
      const mesure = Math.floor(instant / longueur);
      const borne = Math.min(fin, (mesure + 1) * longueur);
      for (const duree of figures(instant % longueur, borne - instant)) {
        const notes = midis.map((midi) => ({
          ...epeler(midi, armure),
          lieeAvant: instant > debut,
          lieeApres: instant + duree < fin,
        }));
        mesures[mesure].push({ duree, notes });
        instant += duree;
      }
    }
  };

  for (const bloc of blocs) {
    poser(bloc.debut, []);
    poser(bloc.fin, bloc.midis);
  }
  poser(nombre * longueur, []);
  return mesures;
}

/**
 * Met un fichier MIDI en partition. Le rythme est arrondi à la double croche, et
 * une note tenue s'arrête à la note suivante de la même main.
 */
export function midiVersMusicXml(octets: Uint8Array, titre: string): string {
  const { notes, tempo, mesure, armure } = lireMidi(octets);
  const main = repartir(notes);
  const longueur = longueurMesure(mesure);
  if (!Number.isInteger(longueur) || longueur <= 0) throw new Error('Mesure non prise en charge');

  // Le silence initial complet est retiré, pour commencer à la première mesure utile.
  const enDoubles = (noires: number) => Math.round(noires * DIVISIONS);
  const depart = Math.floor(enDoubles(notes[0].debut) / longueur) * longueur;

  const mains: Main[] = ['droite', 'gauche'];
  const blocs = mains.map((cote) => {
    const parDebut = new Map<number, Bloc>();
    for (const note of notes.filter((n) => main(n) === cote)) {
      const debut = enDoubles(note.debut) - depart;
      const fin = Math.max(enDoubles(note.fin) - depart, debut + 1);
      const bloc = parDebut.get(debut) ?? { debut, fin, midis: [] };
      bloc.fin = Math.max(bloc.fin, fin);
      if (!bloc.midis.includes(note.midi)) bloc.midis.push(note.midi);
      parDebut.set(debut, bloc);
    }
    const liste = [...parDebut.values()].sort((a, b) => a.debut - b.debut);
    liste.forEach((bloc, i) => {
      bloc.fin = Math.min(bloc.fin, liste[i + 1]?.debut ?? bloc.fin);
      bloc.midis.sort((a, b) => a - b);
    });
    return liste;
  });

  const fin = Math.max(...blocs.flat().map((bloc) => bloc.fin));
  const nombre = Math.ceil(fin / longueur);
  const portees: Portee[] = blocs.flatMap((liste, i) =>
    liste.length === 0
      ? []
      : [
          {
            cle: i === 0 ? ('sol' as const) : ('fa' as const),
            mesures: composer(liste, nombre, longueur, armure),
          },
        ],
  );

  return ecrireMusicXml({ titre, compositeur: null, armure, mesure, tempo, portees });
}

const PAR_NOIRE = 480;

/** Écrit un fichier MIDI à une piste par main. */
export function ecrireMidi(
  notes: NotePartition[],
  tempo: number,
  [temps, unite]: [number, number] = [4, 4],
  armure = 0,
): Uint8Array<ArrayBuffer> {
  const variable = (valeur: number) => {
    const octets = [valeur & 0x7f];
    for (let reste = valeur >> 7; reste > 0; reste >>= 7) octets.unshift((reste & 0x7f) | 0x80);
    return octets;
  };
  const sur = (valeur: number, taille: number) =>
    Array.from({ length: taille }, (_, i) => (valeur >>> (8 * (taille - 1 - i))) & 0xff);
  const bloc = (type: string, contenu: number[]) => [
    ...[...type].map((c) => c.charCodeAt(0)),
    ...sur(contenu.length, 4),
    ...contenu,
  ];

  const mains: Main[] = ['droite', 'gauche'];
  const pistes = mains
    .map((main) => notes.filter((n) => n.main === main))
    .filter((siennes) => siennes.length > 0)
    .map((siennes, rang) => {
      const evenements = siennes.flatMap(({ midi, debut, duree }) => [
        { instant: Math.round(debut * PAR_NOIRE), octets: [0x90, midi, 80] },
        { instant: Math.round((debut + duree) * PAR_NOIRE), octets: [0x80, midi, 0] },
      ]);
      // À instant égal, relâcher avant de frapper.
      evenements.sort((a, b) => a.instant - b.instant || a.octets[0] - b.octets[0]);

      // Tempo, mesure et armure ne s'écrivent qu'une fois, dans la première piste.
      const contenu =
        rang === 0
          ? [
              ...[0, 0xff, 0x51, 3, ...sur(Math.round(60_000_000 / tempo), 3)],
              ...[0, 0xff, 0x58, 4, temps, Math.log2(unite), 24, 8],
              ...[0, 0xff, 0x59, 2, armure & 0xff, 0],
            ]
          : [];
      let precedent = 0;
      for (const { instant, octets } of evenements) {
        contenu.push(...variable(instant - precedent), ...octets);
        precedent = instant;
      }
      contenu.push(0, 0xff, 0x2f, 0);
      return bloc('MTrk', contenu);
    });

  return new Uint8Array([
    ...bloc('MThd', [...sur(1, 2), ...sur(pistes.length, 2), ...sur(PAR_NOIRE, 2)]),
    ...pistes.flat(),
  ]);
}

/** Le MIDI d'une partition, avec sa mesure et son armure. */
export function musicXmlVersMidi(musicXml: string, tempo: number): Uint8Array<ArrayBuffer> {
  const valeur = (balise: string) =>
    Number(new RegExp(`<${balise}>\\s*(-?\\d+)\\s*</${balise}>`).exec(musicXml)?.[1] ?? NaN);
  const mesure: [number, number] = [valeur('beats') || 4, valeur('beat-type') || 4];
  return ecrireMidi(lireNotes(musicXml), tempo, mesure, valeur('fifths') || 0);
}

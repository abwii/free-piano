export type Main = 'droite' | 'gauche';
export type Mains = Main | 'deux';

/** Une note de la partition, placée en temps (noires) depuis le début. */
export interface NotePartition {
  midi: number;
  debut: number;
  duree: number;
  main: Main;
  /** Numéro de mesure tel qu'il se lit ; 0 pour une levée. */
  mesure: number;
}

/** Ce qu'il faut jouer à un instant donné. */
export interface Pas {
  instant: number;
  /** Notes à frapper. */
  notes: number[];
  /** Notes frappées plus tôt et qui sonnent encore. */
  tenues: number[];
}

const DEMI_TONS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MARGE = 0.001;

/**
 * Lit les notes d'une partition MusicXML. Les reprises ne sont pas rejouées et
 * les petites notes d'ornement sont ignorées.
 */
export function lireNotes(musicXml: string): NotePartition[] {
  const document = new DOMParser().parseFromString(musicXml, 'application/xml');
  if (document.querySelector('parsererror')) throw new Error('MusicXML illisible');

  const notes: NotePartition[] = [];
  const parties = [...document.querySelectorAll('score-partwise > part')];
  parties.forEach((partie, rang) => lirePartie(partie, rang, notes));
  if (notes.length === 0) throw new Error('Aucune note dans la partition');

  return notes.sort((a, b) => a.debut - b.debut || a.midi - b.midi);
}

function lirePartie(partie: Element, rang: number, notes: NotePartition[]): void {
  const cleDeFa = partie.querySelector('clef > sign')?.textContent === 'F';
  let divisions = 1;
  let debutMesure = 0;

  const mesures = [...partie.querySelectorAll(':scope > measure')];
  const levee = mesures[0]?.getAttribute('implicit') === 'yes';

  for (const [indice, mesure] of mesures.entries()) {
    const numero = levee ? indice : indice + 1;
    let instant = debutMesure;
    let precedent = instant;
    let finMesure = instant;

    for (const element of mesure.children) {
      const texte = (balise: string) => element.querySelector(balise)?.textContent ?? '';
      const duree = Number(texte('duration') || 0) / divisions;

      if (element.tagName === 'attributes') {
        divisions = Number(texte('divisions') || divisions);
      } else if (element.tagName === 'backup') {
        instant -= duree;
      } else if (element.tagName === 'forward') {
        instant += duree;
      } else if (element.tagName === 'note' && !element.querySelector('grace')) {
        const debut = element.querySelector('chord') ? precedent : instant;
        if (!element.querySelector('chord')) {
          precedent = instant;
          instant += duree;
        }
        if (!element.querySelector('pitch')) {
          finMesure = Math.max(finMesure, instant);
          continue;
        }

        const midi =
          (Number(texte('octave')) + 1) * 12 +
          DEMI_TONS[texte('step')] +
          Number(texte('alter') || 0);
        const portee = texte('staff');
        const gauche = portee ? portee === '2' : rang > 0 || cleDeFa;
        const main: Main = gauche ? 'gauche' : 'droite';

        // Une note liée prolonge la précédente au lieu d'être rejouée.
        const liee =
          element.querySelector('tie[type="stop"]') &&
          [...notes].reverse().find((n) => n.midi === midi && n.main === main);
        if (liee) liee.duree = debut + duree - liee.debut;
        else notes.push({ midi, debut, duree, main, mesure: numero });
      }
      finMesure = Math.max(finMesure, instant);
    }
    debutMesure = finMesure;
  }
}

export function choisirPassage(notes: NotePartition[], de: number, a: number): NotePartition[] {
  return notes.filter((note) => note.mesure >= de && note.mesure <= a);
}

/** Le moment où commencent les notes en train de sonner. Les notes sont dans l'ordre. */
export function dernierDepart(notes: NotePartition[], instant: number): number {
  let depart = notes[0]?.debut ?? 0;
  for (const note of notes) {
    if (note.debut > instant + MARGE) break;
    depart = note.debut;
  }
  return depart;
}

/** Ramène le début au temps zéro, pour écouter ou jouer un passage sans attente. */
export function depuisLeDebut(notes: NotePartition[]): NotePartition[] {
  const origine = notes[0]?.debut ?? 0;
  return notes.map((note) => ({ ...note, debut: note.debut - origine }));
}

export function deuxMains(notes: NotePartition[]): boolean {
  return new Set(notes.map((note) => note.main)).size > 1;
}

export function choisirMains(notes: NotePartition[], mains: Mains): NotePartition[] {
  return mains === 'deux' ? notes : notes.filter((note) => note.main === mains);
}

/** Regroupe les notes qui se frappent en même temps. */
export function decouper(notes: NotePartition[]): Pas[] {
  const instants = [...new Set(notes.map((note) => note.debut))].sort((a, b) => a - b);

  return instants.map((instant) => {
    const frappees = notes.filter((note) => note.debut === instant);
    const tenues = notes.filter(
      (note) => note.debut < instant - MARGE && note.debut + note.duree > instant + MARGE,
    );
    return {
      instant,
      notes: [...new Set(frappees.map((note) => note.midi))],
      tenues: [...new Set(tenues.map((note) => note.midi))],
    };
  });
}

/** Vrai si plusieurs sons se superposent : une écoute note par note ne suffit plus. */
export function estPolyphonique(pas: Pas[]): boolean {
  return pas.some(({ notes, tenues }) => notes.length > 1 || tenues.length > 0);
}

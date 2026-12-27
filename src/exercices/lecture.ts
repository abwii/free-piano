/** Lecture à vue : des notes tirées au hasard, à lire sur la portée. */
export interface Serie {
  id: 'droite-cinq' | 'droite-octave' | 'gauche-cinq' | 'gauche-octave';
  cle: 'sol' | 'fa';
  notes: number[];
}

export const SERIES: Serie[] = [
  { id: 'droite-cinq', cle: 'sol', notes: [60, 62, 64, 65, 67] },
  { id: 'droite-octave', cle: 'sol', notes: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76] },
  { id: 'gauche-cinq', cle: 'fa', notes: [48, 50, 52, 53, 55] },
  { id: 'gauche-octave', cle: 'fa', notes: [43, 45, 47, 48, 50, 52, 53, 55, 57, 59, 60] },
];

const NOMS = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
const LONGUEUR = 8;

/** Tire une série sans deux notes identiques à la suite. */
export function tirer(notes: number[], hasard = Math.random): number[] {
  const tirage: number[] = [];
  while (tirage.length < LONGUEUR) {
    const choix = notes.filter((midi) => midi !== tirage.at(-1));
    tirage.push(choix[Math.floor(hasard() * choix.length)]);
  }
  return tirage;
}

/** Écrit des notes naturelles en noires, sur une portée. */
export function ecrireSerie(midis: number[], cle: Serie['cle']): string {
  const signe = cle === 'sol' ? '<sign>G</sign><line>2</line>' : '<sign>F</sign><line>4</line>';
  const note = (midi: number) =>
    `<note><pitch><step>${NOMS[midi % 12]}</step><octave>${Math.floor(midi / 12) - 1}</octave></pitch><duration>1</duration><type>quarter</type></note>`;
  const mesures = [midis.slice(0, 4), midis.slice(4)].map((mesure, i) => {
    const attributs =
      i === 0
        ? `<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef>${signe}</clef></attributes>`
        : '';
    return `<measure number="${i + 1}">${attributs}${mesure.map(note).join('')}</measure>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${mesures.join('')}</part></score-partwise>`;
}

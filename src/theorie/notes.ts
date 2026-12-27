/** « solfege » : Do Ré Mi ; « anglaise » : C D E. */
export type Notation = 'solfege' | 'anglaise';

export const LA_REFERENCE = 440;

const NUMERO_MIDI_DU_LA = 69;

const NOMS: Record<Notation, readonly string[]> = {
  solfege: ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'],
  anglaise: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
};

export function midiVersFrequence(midi: number, la = LA_REFERENCE): number {
  return la * 2 ** ((midi - NUMERO_MIDI_DU_LA) / 12);
}

/** Numéro MIDI non arrondi correspondant à une fréquence. */
export function frequenceVersMidi(frequence: number, la = LA_REFERENCE): number {
  return NUMERO_MIDI_DU_LA + 12 * Math.log2(frequence / la);
}

export function noteLaPlusProche(frequence: number, la = LA_REFERENCE) {
  const exact = frequenceVersMidi(frequence, la);
  const midi = Math.round(exact);
  return { midi, ecartCents: (exact - midi) * 100 };
}

/** Nom de la note sans son numéro d'octave. */
export function nomSansOctave(midi: number, notation: Notation): string {
  return NOMS[notation][midi % 12];
}

/**
 * Le do central (MIDI 60) se note Do3 en solfège français et C4 en notation
 * anglaise : les deux systèmes ne numérotent pas les octaves de la même façon.
 */
export function nomNote(midi: number, notation: Notation): string {
  const decalage = notation === 'solfege' ? 2 : 1;
  const octave = Math.floor(midi / 12) - decalage;
  return `${nomSansOctave(midi, notation)}${octave}`;
}

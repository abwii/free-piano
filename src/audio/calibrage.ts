/*
 * Le joueur frappe des notes connues : on compare ce que le micro entend à ce
 * qui était attendu pour apprendre les particularités de son clavier.
 */
import { noteLaPlusProche, midiVersFrequence } from '../theorie/notes';
import { amplitude, detecterHauteur, traceGrave } from './detecteurHauteur';
import { PROFIL_NEUTRE, type ProfilSonore } from './profil';

/** Le Do du milieu d'abord : c'est le plus facile à trouver. */
export const NOTES_CALIBRAGE = [60, 64, 67, 72, 55, 48];

/** Mesures concordantes avant de retenir une note. */
const CONFIRMATIONS = 5;
/** En dessous, une trace ne se distingue pas du bruit. */
const TRACE_MINIMALE = 0.02;
const PART_FAIBLE = 0.25;

export interface ReleveNote {
  attendue: number;
  /** Octaves entre ce que le micro entend d'abord et la touche demandée. */
  octaves: number;
  cents: number;
  /** Force du son de base, rapportée aux harmoniques. */
  fondamentale: number;
  /** Trace de la note attendue quand l'octave au-dessus est entendue. */
  trace: number;
}

export type Ecoutee =
  | { type: 'retenue'; releve: ReleveNote }
  /** Une autre note que celle demandée. */
  | { type: 'autre'; midi: number }
  | null;

/** Suit une note demandée jusqu'à en avoir un relevé fiable. */
export class ReleveurNote {
  private confirmations = 0;
  private autre = { midi: -1, fois: 0 };
  /** La note d'avant résonne encore : elle ne compte ni comme juste ni comme fausse. */
  private resonne: boolean;

  constructor(
    private readonly attendue: number,
    private readonly precedente?: number,
  ) {
    this.resonne = precedente !== undefined;
  }

  traiter(fenetre: Float32Array, frequenceEchantillonnage: number, audible: boolean): Ecoutee {
    // La détection brute, sans correction d'octave.
    const hauteur = audible ? detecterHauteur(fenetre, frequenceEchantillonnage, Infinity) : null;
    if (!hauteur) {
      this.confirmations = 0;
      this.resonne = false;
      return null;
    }

    const { midi, ecartCents } = noteLaPlusProche(hauteur.frequence);
    this.resonne &&= (midi - this.precedente!) % 12 === 0;
    if (this.resonne) return null;

    if ((midi - this.attendue) % 12 !== 0) {
      this.confirmations = 0;
      const fois = this.autre.midi === midi ? this.autre.fois + 1 : 1;
      this.autre = { midi, fois };
      if (fois !== CONFIRMATIONS) return null;
      // Pour l'annonce, avec la correction d'octave.
      const corrigee = detecterHauteur(fenetre, frequenceEchantillonnage);
      return {
        type: 'autre',
        midi: corrigee ? noteLaPlusProche(corrigee.frequence).midi : midi,
      };
    }
    // Un seul relevé par note, à l'instant où elle est sûre.
    if (++this.confirmations !== CONFIRMATIONS) return null;

    const octaves = (midi - this.attendue) / 12;
    const base = hauteur.frequence / 2 ** octaves;
    const force = (rang: number) => amplitude(fenetre, rang * base, frequenceEchantillonnage);
    const reference = Math.max(force(1), force(2), force(3), force(4));
    return {
      type: 'retenue',
      releve: {
        attendue: this.attendue,
        octaves,
        cents: ecartCents,
        fondamentale: reference > 0 ? force(1) / reference : 0,
        trace: octaves === 1 ? traceGrave(fenetre, hauteur.frequence, frequenceEchantillonnage) : 0,
      },
    };
  }
}

export interface Bilan {
  profil: ProfilSonore;
  /** Notes que le micro confondra toujours avec l'octave au-dessus. */
  ambigues: number[];
}

export function etablirProfil(releves: ReleveNote[]): Bilan {
  if (releves.length === 0) return { profil: PROFIL_NEUTRE, ambigues: [] };

  const sansTrace = releves.filter((r) => r.octaves === 1 && r.trace < TRACE_MINIMALE);
  // Si presque rien ne trahit la note grave, c'est le clavier qui sonne plus haut.
  const transpose = sansTrace.length * 2 > releves.length;
  const traces = releves.map((r) => r.trace).filter((trace) => trace >= TRACE_MINIMALE);
  const cents = releves.map((r) => r.cents).sort((a, b) => a - b);
  const median = cents[Math.floor(cents.length / 2)];

  return {
    profil: {
      la: midiVersFrequence(69) * 2 ** (median / 1200),
      decalage: transpose ? 12 : 0,
      seuilOctave: Math.max(
        TRACE_MINIMALE,
        Math.min(PROFIL_NEUTRE.seuilOctave, ...traces.map((trace) => trace * 0.6)),
      ),
      fondamentaleFaible: !transpose && releves.some((r) => r.fondamentale < PART_FAIBLE),
    },
    ambigues: transpose ? [] : sansTrace.map((r) => r.attendue),
  };
}

import { LA_REFERENCE, noteLaPlusProche } from '../theorie/notes';
import type { Hauteur } from './detecteurHauteur';

export interface Trame {
  hauteur: Hauteur | null;
  /** Volume efficace (RMS) du dernier bloc reçu. */
  niveau: number;
  /** Volume de la tranche la plus faible du bloc. */
  niveauMin?: number;
  /** Volume de la fin du bloc. */
  niveauFin?: number;
}

export type EvenementNote =
  { type: 'debut'; midi: number; ecartCents: number } | { type: 'fin'; midi: number };

/** Nombre de trames identiques avant d'annoncer une note. */
const TRAMES_CONFIRMATION = 2;
/** Nombre de trames sans note avant d'annoncer sa fin. */
const TRAMES_SILENCE = 3;
/** Une coupure : le volume passe sous cette part du plus fort de la note. */
const PART_DU_SOMMET = 0.6;
/** Une nouvelle frappe : le volume remonte d'autant après la coupure. */
const REMONTEE = 1.7;
/**
 * Après une remontée, le temps que la fenêtre d'analyse ne contienne plus que le
 * nouveau son : sinon l'ancienne note passe pour rejouée quand une autre débute.
 */
const TRAMES_FRAPPE = 2;

/** Transforme une suite de mesures, parfois instables, en notes jouées. */
export class SuiviNotes {
  seuilSilence = 0.01;
  la = LA_REFERENCE;

  private noteActive: number | null = null;
  private candidate: number | null = null;
  private confirmations = 0;
  private silences = 0;
  /** Plus fort volume de la note en cours, et plus faible depuis ce sommet. */
  private sommet = 0;
  private plancher = 0;
  /** Trames restantes avant de confirmer qu'une touche est rejouée. */
  private frappeEnAttente = 0;

  traiter({ hauteur, niveau, niveauMin = niveau, niveauFin = niveau }: Trame): EvenementNote[] {
    this.plancher = Math.min(this.plancher, niveauMin);

    if (hauteur === null || niveau < this.seuilSilence) return this.traiterSilence();
    this.silences = 0;

    const { midi, ecartCents } = noteLaPlusProche(hauteur.frequence, this.la);

    if (midi === this.noteActive) {
      this.candidate = null;
      return this.suivreNoteActive(midi, ecartCents, niveauFin);
    }

    this.frappeEnAttente = 0;
    this.confirmations = midi === this.candidate ? this.confirmations + 1 : 1;
    this.candidate = midi;
    if (this.confirmations < TRAMES_CONFIRMATION) return [];

    const evenements: EvenementNote[] = [];
    if (this.noteActive !== null) evenements.push({ type: 'fin', midi: this.noteActive });
    evenements.push({ type: 'debut', midi, ecartCents });
    this.noteActive = midi;
    this.candidate = null;
    this.sommet = this.plancher = niveauFin;
    return evenements;
  }

  /** La même hauteur continue : note tenue, ou touche rejouée ? */
  private suivreNoteActive(midi: number, ecartCents: number, niveau: number): EvenementNote[] {
    if (this.frappeEnAttente > 0) {
      this.sommet = this.plancher = Math.max(this.sommet, niveau);
      this.frappeEnAttente--;
      if (this.frappeEnAttente > 0) return [];
      return [
        { type: 'fin', midi },
        { type: 'debut', midi, ecartCents },
      ];
    }

    const rejouee =
      this.plancher < this.sommet * PART_DU_SOMMET && niveau > this.plancher * REMONTEE;
    if (rejouee) {
      this.sommet = this.plancher = niveau;
      this.frappeEnAttente = TRAMES_FRAPPE;
    } else if (niveau > this.sommet) {
      // Tant que le son monte, la note est encore en train d'être attaquée.
      this.sommet = this.plancher = niveau;
    }
    return [];
  }

  private traiterSilence(): EvenementNote[] {
    this.candidate = null;
    this.frappeEnAttente = 0;
    this.silences++;
    if (this.noteActive === null || this.silences < TRAMES_SILENCE) return [];

    const midi = this.noteActive;
    this.noteActive = null;
    return [{ type: 'fin', midi }];
  }
}

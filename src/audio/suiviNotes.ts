import { LA_REFERENCE, noteLaPlusProche } from '../theorie/notes';
import type { Hauteur } from './detecteurHauteur';

export interface Trame {
  hauteur: Hauteur | null;
  /** Volume efficace (RMS) du dernier bloc reçu. */
  niveau: number;
}

export type EvenementNote =
  { type: 'debut'; midi: number; ecartCents: number } | { type: 'fin'; midi: number };

/** Nombre de trames identiques avant d'annoncer une note. */
const TRAMES_CONFIRMATION = 2;
/** Nombre de trames sans note avant d'annoncer sa fin. */
const TRAMES_SILENCE = 3;

/** Transforme une suite de mesures, parfois instables, en notes jouées. */
export class SuiviNotes {
  seuilSilence = 0.01;
  la = LA_REFERENCE;

  private noteActive: number | null = null;
  private candidate: number | null = null;
  private confirmations = 0;
  private silences = 0;
  private niveauPlancher = 0;
  private niveauPrecedent = 0;

  traiter({ hauteur, niveau }: Trame): EvenementNote[] {
    const precedent = this.niveauPrecedent;
    this.niveauPrecedent = niveau;

    if (hauteur === null || niveau < this.seuilSilence) return this.traiterSilence();
    this.silences = 0;

    const { midi, ecartCents } = noteLaPlusProche(hauteur.frequence, this.la);

    if (midi === this.noteActive) {
      this.candidate = null;
      // Une remontée brusque du volume signale que la touche a été rejouée.
      const rejouee = niveau > precedent * 1.5 && niveau > this.niveauPlancher * 2;
      if (!rejouee) {
        this.niveauPlancher = Math.min(this.niveauPlancher, niveau);
        return [];
      }
      this.niveauPlancher = niveau;
      return [
        { type: 'fin', midi },
        { type: 'debut', midi, ecartCents },
      ];
    }

    this.confirmations = midi === this.candidate ? this.confirmations + 1 : 1;
    this.candidate = midi;
    if (this.confirmations < TRAMES_CONFIRMATION) return [];

    const evenements: EvenementNote[] = [];
    if (this.noteActive !== null) evenements.push({ type: 'fin', midi: this.noteActive });
    evenements.push({ type: 'debut', midi, ecartCents });
    this.noteActive = midi;
    this.candidate = null;
    this.niveauPlancher = niveau;
    return evenements;
  }

  private traiterSilence(): EvenementNote[] {
    this.candidate = null;
    this.silences++;
    if (this.noteActive === null || this.silences < TRAMES_SILENCE) return [];

    const midi = this.noteActive;
    this.noteActive = null;
    return [{ type: 'fin', midi }];
  }
}

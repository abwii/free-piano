import { Analyseur, seuilDeSilence } from './analyseur';
import { DetecteurAttaque } from './attaque';
import type { Hauteur } from './detecteurHauteur';
import { PROFIL_NEUTRE, type ProfilSonore } from './profil';
import { SuiviNotes, type EvenementNote } from './suiviNotes';

const BLOCS_DE_CALIBRAGE = 24; // environ une seconde

export interface Mesure {
  bloc: Float32Array;
  frequenceEchantillonnage: number;
  niveau: number;
  /** Vrai si le son dépasse le bruit ambiant. */
  audible: boolean;
  hauteur: Hauteur | null;
  evenements: EvenementNote[];
  /** Vrai quand une touche vient d'être frappée. */
  attaque: boolean;
  fenetreAccord: Float32Array;
  /** Fréquence de référence utilisée pour nommer les notes. */
  la: number;
  profil: ProfilSonore;
}

/** Une écoute, de la mesure du bruit ambiant jusqu'aux notes reconnues. */
export class SessionEcoute {
  private readonly analyseur: Analyseur;
  private readonly suivi = new SuiviNotes();
  private readonly attaques = new DetecteurAttaque();
  private readonly niveauxAmbiants: number[] = [];

  constructor(
    private readonly frequenceEchantillonnage: number,
    private readonly profil: ProfilSonore = PROFIL_NEUTRE,
  ) {
    this.analyseur = new Analyseur(frequenceEchantillonnage, profil);
    this.suivi.la = profil.la;
  }

  /** Renvoie null tant que le bruit ambiant est en cours de mesure. */
  traiter(bloc: Float32Array): Mesure | null {
    const trame = this.analyseur.ajouter(bloc);
    const fort = trame.niveau >= this.suivi.seuilSilence;
    const attaque = this.attaques.traiter(this.analyseur.fenetreNote, fort);

    if (this.niveauxAmbiants.length < BLOCS_DE_CALIBRAGE) {
      this.niveauxAmbiants.push(trame.niveau);
      if (this.niveauxAmbiants.length === BLOCS_DE_CALIBRAGE) {
        this.suivi.seuilSilence = seuilDeSilence(this.niveauxAmbiants);
      }
      return null;
    }

    const audible = trame.niveau >= this.suivi.seuilSilence;
    return {
      bloc,
      frequenceEchantillonnage: this.frequenceEchantillonnage,
      niveau: trame.niveau,
      audible,
      hauteur: audible ? trame.hauteur : null,
      evenements: this.suivi.traiter(trame),
      attaque,
      fenetreAccord: this.analyseur.fenetreAccord,
      la: this.suivi.la,
      profil: this.profil,
    };
  }

  /** Décale la référence pour suivre un clavier légèrement désaccordé. */
  accorder(ecartCents: number): void {
    this.suivi.la *= 2 ** (ecartCents / 1200);
  }
}

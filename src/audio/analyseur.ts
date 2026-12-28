import { detecterHauteur, type Hauteur } from './detecteurHauteur';
import { PROFIL_NEUTRE, type ProfilSonore } from './profil';
import type { Trame } from './suiviNotes';

export const TAILLE_BLOC = 2048;
const FENETRE_NOTE = 4096;
const FENETRE_ACCORD = 8192;
/** Assez court pour saisir la brève coupure entre deux frappes. */
const TAILLE_TRANCHE = 1024;

/** Conserve les derniers échantillons reçus et les découpe en fenêtres d'analyse. */
export class Analyseur {
  private readonly tampon = new Float32Array(FENETRE_ACCORD);

  constructor(
    private readonly frequenceEchantillonnage: number,
    private readonly profil: ProfilSonore = PROFIL_NEUTRE,
  ) {}

  ajouter(bloc: Float32Array): Trame {
    this.tampon.copyWithin(0, bloc.length);
    this.tampon.set(bloc, this.tampon.length - bloc.length);

    const tranches: number[] = [];
    for (let debut = 0; debut < bloc.length; debut += TAILLE_TRANCHE) {
      tranches.push(volumeEfficace(bloc.subarray(debut, debut + TAILLE_TRANCHE)));
    }

    return {
      niveau: volumeEfficace(bloc),
      niveauMin: Math.min(...tranches),
      niveauFin: tranches[tranches.length - 1],
      hauteur: this.hauteurJouee(),
    };
  }

  /** La note de la touche, même si le clavier sonne plus haut qu'elle. */
  private hauteurJouee(): Hauteur | null {
    const { seuilOctave, decalage } = this.profil;
    const hauteur = detecterHauteur(this.fenetreNote, this.frequenceEchantillonnage, seuilOctave);
    return hauteur && { ...hauteur, frequence: hauteur.frequence / 2 ** (decalage / 12) };
  }

  /** Fenêtre utilisée pour reconnaître une note, et repérer une frappe. */
  get fenetreNote(): Float32Array {
    return this.tampon.subarray(FENETRE_ACCORD - FENETRE_NOTE);
  }

  /** Fenêtre longue, nécessaire pour séparer les notes d'un accord. */
  get fenetreAccord(): Float32Array {
    return this.tampon;
  }
}

export function volumeEfficace(bloc: Float32Array): number {
  let somme = 0;
  for (const x of bloc) somme += x * x;
  return Math.sqrt(somme / bloc.length);
}

/** Seuil au-dessus duquel un son est pris en compte, d'après le bruit ambiant. */
export function seuilDeSilence(niveauxAmbiants: number[]): number {
  const tries = [...niveauxAmbiants].sort((a, b) => a - b);
  const median = tries[Math.floor(tries.length / 2)] ?? 0;
  return Math.min(Math.max(median * 4, 0.004), 0.05);
}

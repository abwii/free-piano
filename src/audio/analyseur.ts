import { detecterHauteur } from './detecteurHauteur';
import type { Trame } from './suiviNotes';

export const TAILLE_BLOC = 2048;
const FENETRE_NOTE = 4096;
const FENETRE_ACCORD = 8192;

/** Conserve les derniers échantillons reçus et les découpe en fenêtres d'analyse. */
export class Analyseur {
  private readonly tampon = new Float32Array(FENETRE_ACCORD);

  constructor(private readonly frequenceEchantillonnage: number) {}

  ajouter(bloc: Float32Array): Trame {
    this.tampon.copyWithin(0, bloc.length);
    this.tampon.set(bloc, this.tampon.length - bloc.length);

    return {
      niveau: volumeEfficace(bloc),
      hauteur: detecterHauteur(
        this.tampon.subarray(FENETRE_ACCORD - FENETRE_NOTE),
        this.frequenceEchantillonnage,
      ),
    };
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

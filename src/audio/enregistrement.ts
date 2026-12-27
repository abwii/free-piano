import { encoderWav } from './wav';

/** Accumule le signal brut jusqu'à la durée voulue, puis le rend en WAV. */
export class Enregistrement {
  private readonly blocs: Float32Array[] = [];
  private echantillons = 0;

  constructor(private readonly dureeSecondes: number) {}

  /** Renvoie le fichier quand la durée est atteinte, null sinon. */
  ajouter(bloc: Float32Array, frequenceEchantillonnage: number): ArrayBuffer | null {
    this.blocs.push(bloc);
    this.echantillons += bloc.length;
    if (this.echantillons < this.dureeSecondes * frequenceEchantillonnage) return null;

    const signal = new Float32Array(this.echantillons);
    let position = 0;
    for (const morceau of this.blocs) {
      signal.set(morceau, position);
      position += morceau.length;
    }
    return encoderWav(signal, frequenceEchantillonnage);
  }
}

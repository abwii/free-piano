import { fft } from './fft';

/** Part d'énergie nouvelle dans le spectre qui signale une frappe. */
const SEUIL = 0.25;
/** En dessous, le son est de nouveau stable et une autre frappe peut être signalée. */
const REARMEMENT = 0.12;

/**
 * Repère une nouvelle frappe, même quand d'autres notes sonnent encore : des
 * fréquences apparaissent ou se renforcent brusquement.
 */
export class DetecteurAttaque {
  private readonly spectres: Float64Array[] = [];
  private armee = true;

  /** « fenetre » : les derniers échantillons, en nombre égal à une puissance de deux. */
  traiter(fenetre: Float32Array, audible: boolean): boolean {
    const spectre = calculerSpectre(fenetre);
    // Comparer à deux blocs en arrière cumule la montée du son.
    const ancien = this.spectres[0];
    this.spectres.push(spectre);
    if (this.spectres.length > 2) this.spectres.shift();
    if (!ancien) return false;

    let apport = 0;
    let total = 0;
    for (let i = 0; i < spectre.length; i++) {
      apport += Math.max(0, spectre[i] - ancien[i]);
      total += spectre[i];
    }
    const nouveaute = total > 0 ? apport / total : 0;

    if (nouveaute < REARMEMENT) this.armee = true;
    if (!audible || !this.armee || nouveaute < SEUIL) return false;
    this.armee = false;
    return true;
  }
}

function calculerSpectre(signal: Float32Array): Float64Array {
  const taille = signal.length;
  const reel = new Float64Array(taille);
  const imaginaire = new Float64Array(taille);
  for (let i = 0; i < taille; i++) {
    reel[i] = signal[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (taille - 1)));
  }
  fft(reel, imaginaire);

  // Au-delà du quart du spectre, il ne reste que des harmoniques faibles et du souffle.
  const spectre = new Float64Array(taille / 4);
  for (let i = 0; i < spectre.length; i++) spectre[i] = Math.hypot(reel[i], imaginaire[i]);
  return spectre;
}

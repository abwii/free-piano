import { fft } from './fft';
import { PROFIL_NEUTRE } from './profil';

export interface Hauteur {
  frequence: number;
  /** Entre 0 et 1 : à quel point le signal est périodique. */
  clarte: number;
}

const FREQUENCE_MIN = 55;
const FREQUENCE_MAX = 2200;
const CLARTE_MIN = 0.8;
/** Un pic est retenu s'il atteint cette part du meilleur pic. */
const SEUIL_RELATIF = 0.9;

/**
 * Détection d'une note seule par la méthode de McLeod (MPM).
 * Elle retrouve la période même quand la fondamentale est faible, ce qui
 * arrive souvent avec les petits haut-parleurs des claviers d'entrée de gamme.
 */
export function detecterHauteur(
  signal: Float32Array,
  frequenceEchantillonnage: number,
  seuilOctave = PROFIL_NEUTRE.seuilOctave,
): Hauteur | null {
  const decalageMax = Math.min(
    Math.ceil(frequenceEchantillonnage / FREQUENCE_MIN) + 1,
    signal.length - 1,
  );
  const courbe = differenceNormalisee(signal, decalageMax);

  const pics = picsPrincipaux(courbe);
  if (pics.length === 0) return null;

  const meilleur = Math.max(...pics.map((decalage) => courbe[decalage]));
  const choisi = pics.find((decalage) => courbe[decalage] >= SEUIL_RELATIF * meilleur)!;

  const { position, valeur } = interpolerSommet(courbe, choisi);
  let frequence = frequenceEchantillonnage / position;
  const clarte = Math.min(valeur, 1);

  if (clarte < CLARTE_MIN || frequence < FREQUENCE_MIN || frequence > FREQUENCE_MAX) {
    return null;
  }
  if (
    frequence / 2 >= FREQUENCE_MIN &&
    traceGrave(signal, frequence, frequenceEchantillonnage) > seuilOctave
  ) {
    frequence /= 2;
  }
  return { frequence, clarte };
}

/** Force d'une fréquence précise dans le signal. */
export function amplitude(
  signal: Float32Array,
  frequence: number,
  frequenceEchantillonnage: number,
): number {
  const pas = (2 * Math.PI * frequence) / frequenceEchantillonnage;
  let reel = 0;
  let imaginaire = 0;
  for (let i = 0; i < signal.length; i++) {
    // Fenêtre de Hann : une fréquence voisine ne déborde pas sur celle-ci.
    const valeur = signal[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (signal.length - 1)));
    reel += valeur * Math.cos(pas * i);
    imaginaire += valeur * Math.sin(pas * i);
  }
  return Math.hypot(reel, imaginaire);
}

/**
 * Un petit haut-parleur et un micro de téléphone perdent souvent le son de base
 * d'une note : la période entendue est alors celle de l'octave au-dessus. Il en
 * reste des traces que la note du dessus ne peut pas produire, à la moitié, aux
 * trois moitiés et aux cinq moitiés de sa fréquence.
 *
 * Renvoie la force de ces traces rapportée au reste, ou 0 si ce n'est que du bruit.
 */
export function traceGrave(
  signal: Float32Array,
  frequence: number,
  frequenceEchantillonnage: number,
): number {
  const force = (rang: number) => amplitude(signal, rang * frequence, frequenceEchantillonnage);
  const reference = Math.max(force(1), force(2), force(3));
  const trace = Math.max(force(0.5), force(1.5), force(2.5));
  // Le bruit de fond se mesure là où aucune des deux notes n'a d'harmonique.
  const creux = [0.75, 1.25, 1.75, 2.25].map(force).sort((a, b) => a - b);
  const plancher = (creux[1] + creux[2]) / 2;
  return reference > 0 && trace > 5 * plancher ? trace / reference : 0;
}

/** NSDF : autocorrélation normalisée, calculée à l'aide de la FFT. */
function differenceNormalisee(signal: Float32Array, decalageMax: number): Float64Array {
  const longueur = signal.length;
  let taille = 1;
  while (taille < 2 * longueur) taille <<= 1;

  const moyenne = signal.reduce((somme, x) => somme + x, 0) / longueur;
  const centre = new Float64Array(longueur);
  for (let i = 0; i < longueur; i++) centre[i] = signal[i] - moyenne;

  const reel = new Float64Array(taille);
  const imaginaire = new Float64Array(taille);
  reel.set(centre);
  fft(reel, imaginaire);
  for (let i = 0; i < taille; i++) {
    reel[i] = reel[i] ** 2 + imaginaire[i] ** 2;
    imaginaire[i] = 0;
  }
  // Le spectre de puissance est réel et symétrique : une seconde FFT suffit
  // pour obtenir l'autocorrélation, à un facteur « taille » près.
  fft(reel, imaginaire);

  let energie = 0;
  for (const x of centre) energie += 2 * x * x;

  const resultat = new Float64Array(decalageMax + 1);
  for (let decalage = 0; decalage <= decalageMax; decalage++) {
    if (decalage > 0) {
      energie -= centre[decalage - 1] ** 2 + centre[longueur - decalage] ** 2;
    }
    resultat[decalage] = energie > 0 ? (2 * reel[decalage]) / taille / energie : 0;
  }
  return resultat;
}

/** Le maximum de chaque portion positive de la courbe, hors décalage nul. */
function picsPrincipaux(courbe: Float64Array): number[] {
  const pics: number[] = [];
  let i = 1;
  while (i < courbe.length && courbe[i] > 0) i++;

  let sommet = -1;
  for (; i < courbe.length - 1; i++) {
    if (courbe[i] > 0) {
      const estMaximum = courbe[i] >= courbe[i - 1] && courbe[i] >= courbe[i + 1];
      if (estMaximum && (sommet < 0 || courbe[i] > courbe[sommet])) sommet = i;
    } else if (sommet >= 0) {
      pics.push(sommet);
      sommet = -1;
    }
  }
  if (sommet >= 0) pics.push(sommet);
  return pics;
}

/** Ajuste une parabole sur trois points pour affiner la position du sommet. */
function interpolerSommet(courbe: Float64Array, i: number) {
  const gauche = courbe[i - 1];
  const milieu = courbe[i];
  const droite = courbe[i + 1];
  const courbure = gauche - 2 * milieu + droite;
  const decalage = courbure === 0 ? 0 : (0.5 * (gauche - droite)) / courbure;
  return {
    position: i + decalage,
    valeur: milieu - 0.25 * (gauche - droite) * decalage,
  };
}

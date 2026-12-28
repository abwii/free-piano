import { LA_REFERENCE, midiVersFrequence, noteLaPlusProche } from '../theorie/notes';
import { fft } from './fft';
import { PROFIL_NEUTRE, type ProfilSonore } from './profil';

export interface Pic {
  frequence: number;
  amplitude: number;
}

export interface AnalyseAccord {
  presentes: number[];
  manquantes: number[];
  /** Notes entendues que l'accord attendu n'explique pas. */
  enTrop: number[];
  reussi: boolean;
}

/** Sommets du spectre entre 50 Hz et 5 kHz. */
export function extrairePics(signal: Float32Array, frequenceEchantillonnage: number): Pic[] {
  const taille = signal.length;
  const reel = new Float64Array(taille);
  const imaginaire = new Float64Array(taille);
  for (let i = 0; i < taille; i++) {
    // Fenêtre de Hann : limite l'étalement des fréquences.
    reel[i] = signal[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (taille - 1)));
  }
  fft(reel, imaginaire);

  const spectre = new Float64Array(taille / 2);
  for (let i = 0; i < spectre.length; i++) spectre[i] = Math.hypot(reel[i], imaginaire[i]);

  const largeurCase = frequenceEchantillonnage / taille;
  const debut = Math.ceil(50 / largeurCase);
  const fin = Math.min(Math.floor(5000 / largeurCase), spectre.length - 2);

  let maximum = 0;
  for (let i = debut; i <= fin; i++) maximum = Math.max(maximum, spectre[i]);

  const pics: Pic[] = [];
  for (let i = debut; i <= fin; i++) {
    const [gauche, milieu, droite] = [spectre[i - 1], spectre[i], spectre[i + 1]];
    if (milieu < maximum * 0.05 || milieu <= gauche || milieu < droite) continue;

    const courbure = gauche - 2 * milieu + droite;
    const decalage = courbure === 0 ? 0 : (0.5 * (gauche - droite)) / courbure;
    pics.push({ frequence: (i + decalage) * largeurCase, amplitude: milieu });
  }
  return pics;
}

/** Les sommets du spectre, ramenés aux touches jouées. */
export function picsJoues(
  signal: Float32Array,
  frequenceEchantillonnage: number,
  { decalage }: ProfilSonore = PROFIL_NEUTRE,
): Pic[] {
  const facteur = 2 ** (decalage / 12);
  return extrairePics(signal, frequenceEchantillonnage).map((pic) => ({
    ...pic,
    frequence: pic.frequence / facteur,
  }));
}

/**
 * Vérifie qu'un accord connu à l'avance est bien joué. C'est beaucoup plus
 * fiable que de deviner des notes quelconques.
 *
 * Limite : une note située à l'octave au-dessus d'une note attendue se confond
 * avec ses harmoniques et passe inaperçue.
 */
export function analyserAccord(
  pics: Pic[],
  attendues: number[],
  la = LA_REFERENCE,
  /** Notes qui ont le droit de sonner en plus, sans être exigées. */
  tolerees: number[] = [],
  /** Le micro capte mal le son de base : les harmoniques comptent alors. */
  fondamentaleFaible = false,
): AnalyseAccord {
  const admises = [...attendues, ...tolerees];
  const maximum = Math.max(0, ...pics.map((pic) => pic.amplitude));
  const contient = (frequence: number, part = 0.12) =>
    pics.some((p) => p.amplitude >= part * maximum && ecartEnCents(p.frequence, frequence) < 40);

  const presentes = attendues.filter((midi) => {
    const fondamentale = midiVersFrequence(midi, la);
    // Dans le grave, un petit haut-parleur restitue mal la fondamentale.
    if (contient(fondamentale) || (fondamentale < 130 && contient(2 * fondamentale))) return true;
    // Son double doit sonner, et une trace prouver qu'il ne s'agit pas de l'octave au-dessus.
    return (
      fondamentaleFaible &&
      contient(2 * fondamentale) &&
      (contient(fondamentale, 0.05) || contient(3 * fondamentale, 0.05))
    );
  });
  const manquantes = attendues.filter((midi) => !presentes.includes(midi));

  const inexpliques = pics.filter(
    (pic) =>
      pic.amplitude >= 0.25 * maximum &&
      !admises.some((midi) => estHarmonique(pic.frequence, midiVersFrequence(midi, la))),
  );
  const fondamentales = inexpliques.filter(
    (pic, i) =>
      !inexpliques.slice(0, i).some((grave) => estHarmonique(pic.frequence, grave.frequence)),
  );
  const enTrop = [...new Set(fondamentales.map((p) => noteLaPlusProche(p.frequence, la).midi))];

  return {
    presentes,
    manquantes,
    enTrop,
    reussi: pics.length > 0 && manquantes.length === 0 && enTrop.length === 0,
  };
}

function ecartEnCents(a: number, b: number): number {
  return Math.abs(1200 * Math.log2(a / b));
}

function estHarmonique(frequence: number, fondamentale: number): boolean {
  const rang = Math.round(frequence / fondamentale);
  return rang >= 1 && rang <= 10 && ecartEnCents(frequence, rang * fondamentale) < 45;
}

import { analyserAccord, picsJoues } from '../audio/accords';
import type { Mesure } from '../audio/sessionEcoute';
import type { Pas } from '../theorie/partition';

/** Blocs à attendre après la frappe pour que l'analyse porte sur le nouveau son. */
const DELAI = 3;
/** Au-delà, la frappe est jugée. */
const LIMITE = 12;
const REUSSITES = 2;

export type Verdict = { type: 'reussi' } | { type: 'fausse'; notes: number[] } | null;

/**
 * Juge, après chaque frappe, si toutes les notes d'un pas sont bien entendues.
 * À utiliser dès que plusieurs sons se superposent.
 */
export class JugeAccord {
  private age: number | null = null;
  private reussites = 0;

  traiter(mesure: Mesure, pas: Pas): Verdict {
    if (mesure.attaque) {
      this.age = 0;
      this.reussites = 0;
    }
    if (this.age === null) return null;
    this.age++;
    if (this.age < DELAI || !mesure.audible) return null;

    const { fenetreAccord, frequenceEchantillonnage, la, profil } = mesure;
    const pics = picsJoues(fenetreAccord, frequenceEchantillonnage, profil);
    const analyse = analyserAccord(pics, pas.notes, la, pas.tenues, profil.fondamentaleFaible);
    this.reussites = analyse.reussi ? this.reussites + 1 : 0;

    if (this.reussites >= REUSSITES) {
      this.age = null;
      return { type: 'reussi' };
    }
    if (this.age < LIMITE) return null;
    this.age = null;
    // S'il manque seulement des notes, on attend la suite sans compter d'erreur.
    return analyse.enTrop.length > 0 ? { type: 'fausse', notes: analyse.enTrop } : null;
  }
}

import type { Langue } from '../i18n';
import type { Notation } from '../theorie/notes';

export interface Reglages {
  langue: Langue;
  notation: Notation;
}

const CLE = 'freepiano.reglages';

/** Réglages enregistrés, complétés par des valeurs par défaut. */
export function lireReglages(): Reglages {
  const enregistres = lireStockage();
  const langueNavigateur: Langue = navigator.language.startsWith('fr') ? 'fr' : 'en';

  return {
    langue:
      enregistres.langue === 'fr' || enregistres.langue === 'en'
        ? enregistres.langue
        : langueNavigateur,
    notation: enregistres.notation === 'anglaise' ? 'anglaise' : 'solfege',
  };
}

export function enregistrerReglages(reglages: Reglages): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(reglages));
  } catch {
    // Stockage indisponible (navigation privée) : les réglages restent en mémoire.
  }
}

function lireStockage(): Partial<Record<keyof Reglages, unknown>> {
  try {
    const valeur: unknown = JSON.parse(localStorage.getItem(CLE) ?? '{}');
    return typeof valeur === 'object' && valeur !== null ? valeur : {};
  } catch {
    return {};
  }
}

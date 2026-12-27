/** Touches blanches de l'octave du do central. */
export const NOTES_EXERCICE = [60, 62, 64, 65, 67, 69, 71];

const TAILLE_HISTORIQUE = 16;
/** Nombre de notes nécessaires avant de proposer un accordage. */
export const NOTES_POUR_ACCORDER = 5;

export interface EtatExercice {
  cible: number;
  reussies: number;
  jouees: number;
  /** Dernière note fausse, effacée dès qu'une note est juste. */
  erreur: number | null;
  historique: number[];
  /** Écarts de justesse des dernières notes, en cents. */
  ecarts: number[];
}

export type ActionExercice =
  { type: 'note'; midi: number; ecartCents: number; tirage: number } | { type: 'accorde' };

export const etatInitial: EtatExercice = {
  cible: NOTES_EXERCICE[0],
  reussies: 0,
  jouees: 0,
  erreur: null,
  historique: [],
  ecarts: [],
};

export function exerciceNotes(etat: EtatExercice, action: ActionExercice): EtatExercice {
  if (action.type === 'accorde') return { ...etat, ecarts: [] };

  const juste = action.midi === etat.cible;
  return {
    cible: juste ? autreNote(etat.cible, action.tirage) : etat.cible,
    reussies: etat.reussies + (juste ? 1 : 0),
    jouees: etat.jouees + 1,
    erreur: juste ? null : action.midi,
    historique: [...etat.historique, action.midi].slice(-TAILLE_HISTORIQUE),
    ecarts: [...etat.ecarts, action.ecartCents].slice(-TAILLE_HISTORIQUE),
  };
}

export function mediane(valeurs: number[]): number | null {
  if (valeurs.length === 0) return null;
  const tries = [...valeurs].sort((a, b) => a - b);
  return tries[Math.floor(tries.length / 2)];
}

/** « tirage » est un nombre aléatoire entre 0 (inclus) et 1 (exclu). */
function autreNote(actuelle: number, tirage: number): number {
  const choix = NOTES_EXERCICE.filter((midi) => midi !== actuelle);
  return choix[Math.floor(tirage * choix.length)];
}

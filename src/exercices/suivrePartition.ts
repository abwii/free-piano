import type { Pas } from '../theorie/partition';

/** Mode « attente » : on n'avance que lorsque les bonnes notes sont jouées. */
export interface EtatPartition {
  pas: Pas[];
  /** Rang du pas attendu ; égal à leur nombre quand le morceau est fini. */
  position: number;
  /** Dernières notes fausses, effacées dès que le jeu redevient juste. */
  fausses: number[];
  erreurs: number;
}

export type ActionPartition =
  /** Une note isolée a été entendue. */
  | { type: 'note'; midi: number }
  | { type: 'reussi' }
  | { type: 'fausse'; notes: number[] }
  /** Passe un pas que la détection n'arrive pas à valider. */
  | { type: 'passer' }
  | { type: 'recommencer' };

export function debutPartition(pas: Pas[]): EtatPartition {
  return { pas, position: 0, fausses: [], erreurs: 0 };
}

export function suivrePartition(etat: EtatPartition, action: ActionPartition): EtatPartition {
  if (action.type === 'recommencer') return debutPartition(etat.pas);
  if (etat.position >= etat.pas.length) return etat;

  const avancer = { ...etat, position: etat.position + 1, fausses: [] };
  switch (action.type) {
    case 'reussi':
    case 'passer':
      return avancer;
    case 'note':
      return action.midi === etat.pas[etat.position].notes[0]
        ? avancer
        : { ...etat, fausses: [action.midi], erreurs: etat.erreurs + 1 };
    case 'fausse':
      return { ...etat, fausses: action.notes, erreurs: etat.erreurs + 1 };
  }
}

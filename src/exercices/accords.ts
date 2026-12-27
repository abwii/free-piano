export interface Accord {
  qualite: 'majeur' | 'mineur';
  /** La première note est la fondamentale. */
  notes: number[];
}

export const ACCORDS: Accord[] = [
  { qualite: 'majeur', notes: [60, 64, 67] },
  { qualite: 'majeur', notes: [65, 69, 72] },
  { qualite: 'majeur', notes: [67, 71, 74] },
  { qualite: 'mineur', notes: [57, 60, 64] },
  { qualite: 'mineur', notes: [62, 65, 69] },
];

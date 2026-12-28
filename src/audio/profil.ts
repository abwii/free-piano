/** Ce que le calibrage a appris du clavier, du micro et de la pièce. */
export interface ProfilSonore {
  /** Fréquence du La du clavier. */
  la: number;
  /** Demi-tons à retirer quand le clavier sonne plus haut que ses touches. */
  decalage: number;
  /** Part de signal qui suffit à trahir une note une octave plus bas. */
  seuilOctave: number;
  /** Vrai quand le micro capte mal le son de base des notes. */
  fondamentaleFaible: boolean;
}

export const PROFIL_NEUTRE: ProfilSonore = {
  la: 440,
  decalage: 0,
  seuilOctave: 0.1,
  fondamentaleFaible: false,
};

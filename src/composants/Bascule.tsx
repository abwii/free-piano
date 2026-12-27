interface Props<T extends string> {
  valeur: T;
  changer: (valeur: T) => void;
  choix: [T, string][];
}

/** Des boutons dont un seul est enfoncé. */
export function Bascule<T extends string>({ valeur, changer, choix }: Props<T>) {
  return choix.map(([cle, nom]) => (
    <button key={cle} type="button" aria-pressed={valeur === cle} onClick={() => changer(cle)}>
      {nom}
    </button>
  ));
}

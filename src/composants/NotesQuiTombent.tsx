import type { NoteTemps, Statut } from '../exercices/rythme';
import { useNomsNotes } from '../reglages/useNomsNotes';
import { disposerClavier, etendue } from '../theorie/clavier';
import { Clavier } from './Clavier';

interface Props {
  notes: NoteTemps[];
  statuts?: Statut[];
  /** Moment du morceau qui touche le clavier. */
  instant: number;
  pixelsParSeconde: number;
  /** Notes à jouer maintenant, en mode attente. */
  attendues?: number[];
  /** Anime le passage d'une note à la suivante. */
  glisse?: boolean;
}

const HAUTEUR = 220;
const ECART = 4;

/** Des rectangles descendent vers les touches à jouer. */
export function NotesQuiTombent({
  notes,
  statuts,
  instant,
  pixelsParSeconde,
  attendues,
  glisse = false,
}: Props) {
  const { nomSansOctave } = useNomsNotes();
  const { de, a } = etendue(notes.map((note) => note.midi));
  const { touches, largeur } = disposerClavier(de, a);
  const parNote = new Map(touches.map((touche) => [touche.midi, touche]));

  return (
    // La largeur suit la hauteur de l'écran : le clavier reste visible sous les notes.
    <div className="tombantes" style={{ width: `min(100%, ${Math.round(largeur * 0.17)}vh)` }}>
      <svg viewBox={`0 0 ${largeur} ${HAUTEUR}`} aria-hidden="true">
        <g
          className={glisse ? 'glisse' : undefined}
          style={{ transform: `translateY(${instant * pixelsParSeconde}px)` }}
        >
          {notes.map((note, i) => {
            const touche = parNote.get(note.midi)!;
            const haut = HAUTEUR - (note.debut + note.duree) * pixelsParSeconde;
            const hauteur = Math.max(note.duree * pixelsParSeconde - ECART, ECART);
            return (
              <g key={i} className={`chute ${note.main} ${statuts?.[i] ?? 'attendue'}`}>
                <rect
                  x={touche.x + ECART / 2}
                  y={haut}
                  width={touche.largeur - ECART}
                  height={hauteur}
                  rx={5}
                />
                <text x={touche.x + touche.largeur / 2} y={haut + hauteur - 8}>
                  {nomSansOctave(note.midi)}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <Clavier de={de} a={a} attendues={attendues} />
    </div>
  );
}

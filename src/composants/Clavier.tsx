import { useTranslation } from 'react-i18next';
import { useNomsNotes } from '../reglages/useNomsNotes';
import { disposerClavier, type Touche } from '../theorie/clavier';

interface Props {
  de: number;
  a: number;
  /** Touches à jouer maintenant. */
  attendues?: number[];
  marquees?: number[];
  doigts?: Record<number, number>;
}

const HAUTEUR = 150;
const HAUTEUR_NOIRE = 92;

/** Dessin d'un clavier, avec les touches à repérer. */
export function Clavier({ de, a, attendues = [], marquees = [], doigts = {} }: Props) {
  const { t } = useTranslation();
  const { nom, nomSansOctave } = useNomsNotes();
  const { touches, largeur } = disposerClavier(de, a);

  const signalee = (midi: number) =>
    attendues.includes(midi) || marquees.includes(midi) || midi in doigts;
  const noms = touches.filter(({ midi }) => signalee(midi)).map(({ midi }) => nom(midi));

  const dessiner = ({ midi, x, largeur: l, noire }: Touche) => {
    const classes = ['touche', noire ? 'noire' : 'blanche'];
    if (marquees.includes(midi)) classes.push('marquee');
    if (attendues.includes(midi)) classes.push('attendue');
    const centre = x + l / 2;

    return (
      <g key={midi} className={classes.join(' ')}>
        <rect x={x} y={0} width={l} height={noire ? HAUTEUR_NOIRE : HAUTEUR} rx={3} />
        {midi in doigts && (
          <text x={centre} y={HAUTEUR - 34} className="doigt">
            {doigts[midi]}
          </text>
        )}
        {signalee(midi) && !noire && (
          <text x={centre} y={HAUTEUR - 10}>
            {nomSansOctave(midi)}
          </text>
        )}
      </g>
    );
  };

  return (
    <svg
      className="clavier"
      viewBox={`0 0 ${largeur} ${HAUTEUR}`}
      role="img"
      aria-label={t('clavier.description', {
        notes: noms.join(', ') || t('clavier.aucune'),
      })}
    >
      {touches.filter((touche) => !touche.noire).map(dessiner)}
      {touches.filter((touche) => touche.noire).map(dessiner)}
    </svg>
  );
}

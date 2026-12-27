import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Ecoute } from '../ecoute/useEcoute';
import { JugeAccord } from '../exercices/jugeAccord';
import { debutPartition, suivrePartition } from '../exercices/suivrePartition';
import { useNomsNotes } from '../reglages/useNomsNotes';
import { estPolyphonique, type Pas } from '../theorie/partition';
import { CommandeMicro } from './CommandeMicro';

const PAUSE_BOUCLE = 1500;

export interface VueAttente {
  position: number;
  /** Instant du pas attendu, ou celui qui suit le dernier. */
  instant: number;
  attendues: number[];
  termine: boolean;
}

interface Props {
  ecoute: Ecoute;
  pas: Pas[];
  surReussite?: () => void;
  /** Ignore le micro, par exemple pendant que l'appareil joue le morceau. */
  suspendu?: boolean;
  nomVisible?: boolean;
  /** Reprend au début peu après la fin. */
  boucle?: boolean;
  /** Ce qui montre les notes à jouer : partition, clavier ou notes qui tombent. */
  children: (vue: VueAttente) => ReactNode;
}

/** Exercice où l'on n'avance que lorsque les bonnes notes sont jouées. */
export function ModeAttente({
  ecoute,
  pas,
  surReussite,
  suspendu = false,
  nomVisible = true,
  boucle = false,
  children,
}: Props) {
  const { t } = useTranslation();
  const { nom } = useNomsNotes();
  const [etat, envoyer] = useReducer(suivrePartition, pas, debutPartition);
  const [avecNom, setAvecNom] = useState(nomVisible);
  const polyphonique = useMemo(() => estPolyphonique(pas), [pas]);
  const juge = useRef(new JugeAccord());
  // Le pas jugé suit l'état sans attendre le prochain rendu.
  const position = useRef(0);
  const { abonner } = ecoute;

  useEffect(() => {
    position.current = etat.position;
  }, [etat.position]);

  useEffect(() => {
    if (suspendu) return;
    return abonner((mesure) => {
      if (!polyphonique) {
        for (const evenement of mesure.evenements) {
          if (evenement.type === 'debut') envoyer({ type: 'note', midi: evenement.midi });
        }
        return;
      }
      const attendu = pas[position.current];
      if (!attendu) return;
      const verdict = juge.current.traiter(mesure, attendu);
      if (!verdict) return;
      if (verdict.type === 'reussi') position.current++;
      envoyer(verdict);
    });
  }, [abonner, pas, polyphonique, suspendu]);

  const attendu = etat.pas[etat.position];
  const termine = !attendu;
  const attendues = attendu?.notes ?? [];
  const total = etat.pas.length;

  useEffect(() => {
    if (termine) surReussite?.();
  }, [termine, surReussite]);

  useEffect(() => {
    if (!boucle || !termine) return;
    // Laisse le temps de lire le résultat.
    const reprise = window.setTimeout(() => envoyer({ type: 'recommencer' }), PAUSE_BOUCLE);
    return () => window.clearTimeout(reprise);
  }, [boucle, termine]);

  const noms = (notes: number[]) => notes.map(nom).join(' + ');
  let retour = '';
  if (termine) {
    retour = t('attente.termine', { count: etat.erreurs });
  } else if (etat.fausses.length > 0) {
    const autreOctave =
      etat.fausses.length === 1 &&
      attendues.length === 1 &&
      etat.fausses[0] % 12 === attendues[0] % 12;
    retour = t(autreOctave ? 'attente.autreOctave' : 'attente.fausse', {
      note: noms(etat.fausses),
    });
  }

  return (
    <>
      <CommandeMicro ecoute={ecoute} />

      {/* Au-dessus de l'exercice, pour rester visible sur un pupitre. */}
      <div className="consigne">
        {avecNom && !termine && <span className="cible">{noms(attendues)}</span>}
        <span className={termine ? 'reussite' : undefined} aria-live="polite">
          {retour}
        </span>
      </div>

      {children({
        position: etat.position,
        instant: attendu?.instant ?? (pas.at(-1)?.instant ?? 0) + 1,
        attendues,
        termine,
      })}

      <progress max={total} value={etat.position} aria-label={t('attente.avancement')} />
      <p className="discret">{t('attente.compte', { jouees: etat.position, total })}</p>

      <div className="barre">
        <button type="button" onClick={() => envoyer({ type: 'recommencer' })}>
          {t('attente.recommencer')}
        </button>
        <button type="button" disabled={termine} onClick={() => envoyer({ type: 'passer' })}>
          {t('attente.passer')}
        </button>
        <label>
          <input type="checkbox" checked={avecNom} onChange={(e) => setAvecNom(e.target.checked)} />{' '}
          {t('attente.afficherNom')}
        </label>
      </div>
    </>
  );
}

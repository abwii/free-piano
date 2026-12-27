import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Ecoute } from '../ecoute/useEcoute';
import { expirer, juger, planifier, type Statut } from '../exercices/rythme';
import type { NotePartition } from '../theorie/partition';
import { CommandeMicro } from './CommandeMicro';
import { NotesQuiTombent } from './NotesQuiTombent';

const VITESSES = [0.5, 0.75, 1];
/** Temps laissé avant la première note, en secondes. */
const DECOMPTE = 3;
const PIXELS_PAR_TEMPS = 70;

interface Props {
  ecoute: Ecoute;
  notes: NotePartition[];
  tempo: number;
}

/** Les notes tombent au tempo : à jouer quand elles touchent le clavier. */
export function VueRythme({ ecoute, notes, tempo }: Props) {
  const { t } = useTranslation();
  const [vitesse, setVitesse] = useState(0.75);
  const [enCours, setEnCours] = useState(false);
  const [instant, setInstant] = useState(-DECOMPTE);
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const depart = useRef(0);
  const jeu = useRef<HTMLDivElement>(null);
  const { abonner, etat } = ecoute;

  const allure = tempo * vitesse;
  const plan = planifier(notes, allure);
  const derniere = plan[plan.length - 1];
  const fin = derniere.debut + derniere.duree;
  const pret = etat === 'pret';

  const maintenant = () => (performance.now() - depart.current) / 1000 - DECOMPTE;

  useEffect(() => {
    if (!enCours) return;
    const plan = planifier(notes, allure);
    let image = 0;

    const avancer = () => {
      const t = maintenant();
      setInstant(t);
      setStatuts((actuels) => expirer(plan, actuels, t));
      if (t > fin + 1) setEnCours(false);
      else image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);

    const desabonner = abonner((mesure) => {
      for (const evenement of mesure.evenements) {
        if (evenement.type !== 'debut') continue;
        const t = maintenant();
        setStatuts((actuels) => juger(plan, actuels, evenement.midi, t));
      }
    });

    return () => {
      cancelAnimationFrame(image);
      desabonner();
    };
  }, [enCours, abonner, notes, allure, fin]);

  const reinitialiser = () => {
    setEnCours(false);
    setInstant(-DECOMPTE);
    setStatuts([]);
  };

  const demarrer = () => {
    depart.current = performance.now();
    setInstant(-DECOMPTE);
    setStatuts(plan.map(() => 'attendue'));
    setEnCours(true);
    // Amène les notes et le clavier à l'écran.
    jeu.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  };

  // Sans micro, plus rien ne peut être jugé.
  if (enCours && !pret) reinitialiser();

  const reussies = statuts.filter((statut) => statut === 'reussie').length;

  return (
    <>
      <CommandeMicro ecoute={ecoute} />
      <p>{t('rythme.consigne')}</p>

      <div className="barre">
        <label>
          {t('rythme.vitesse')}{' '}
          <select
            value={vitesse}
            onChange={(e) => {
              reinitialiser();
              setVitesse(Number(e.target.value));
            }}
          >
            {VITESSES.map((v) => (
              <option key={v} value={v}>
                {Math.round(v * 100)} %
              </option>
            ))}
          </select>
        </label>
        <button type="button" disabled={!pret} onClick={enCours ? reinitialiser : demarrer}>
          {t(enCours ? 'rythme.arreter' : 'rythme.demarrer')}
        </button>
      </div>
      {!pret && <p className="discret">{t('rythme.micro')}</p>}

      <div ref={jeu}>
        <NotesQuiTombent
          notes={plan}
          statuts={statuts}
          instant={instant}
          pixelsParSeconde={(PIXELS_PAR_TEMPS * allure) / 60}
        />
      </div>

      {!enCours && statuts.length > 0 && (
        <p className="reussite" aria-live="polite">
          {t('rythme.resultat', { reussies, total: plan.length })}
        </p>
      )}
    </>
  );
}

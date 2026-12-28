import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { analyserAccord, picsJoues } from '../audio/accords';
import type { Ecoute } from '../ecoute/useEcoute';
import { ACCORDS } from '../exercices/accords';
import { useNomsNotes } from '../reglages/useNomsNotes';

/** Nombre d'analyses réussies d'affilée avant de valider. */
const ANALYSES_POUR_VALIDER = 3;

interface Resultat {
  presentes: number[];
  enTrop: number[];
  reussitesDaffilee: number;
}

const AUCUN_RESULTAT: Resultat = { presentes: [], enTrop: [], reussitesDaffilee: 0 };

export function VueAccords({ ecoute, active }: { ecoute: Ecoute; active: boolean }) {
  const { t } = useTranslation();
  const { nom, nomSansOctave } = useNomsNotes();
  const [choix, setChoix] = useState(0);
  const [resultat, setResultat] = useState(AUCUN_RESULTAT);
  const accord = ACCORDS[choix];
  const { abonner } = ecoute;

  useEffect(() => {
    if (!active) return;
    return abonner((mesure) => {
      if (!mesure.audible) return;
      const { fenetreAccord, frequenceEchantillonnage, la, profil } = mesure;
      const pics = picsJoues(fenetreAccord, frequenceEchantillonnage, profil);
      const analyse = analyserAccord(pics, accord.notes, la, [], profil.fondamentaleFaible);
      setResultat((precedent) => ({
        presentes: analyse.presentes,
        enTrop: analyse.enTrop,
        reussitesDaffilee: analyse.reussi ? precedent.reussitesDaffilee + 1 : 0,
      }));
    });
  }, [abonner, active, accord]);

  const reussi = resultat.reussitesDaffilee >= ANALYSES_POUR_VALIDER;
  let verdict = t('accords.consigne');
  if (reussi) {
    verdict = t('accords.reussi');
  } else if (resultat.enTrop.length > 0) {
    const notes = resultat.enTrop.map(nom).join(', ');
    verdict = t('accords.enTrop', { notes });
  }

  return (
    <section hidden={!active}>
      <label>
        {t('accords.choisir')}{' '}
        <select
          value={choix}
          onChange={(e) => {
            setChoix(Number(e.target.value));
            setResultat(AUCUN_RESULTAT);
          }}
        >
          {ACCORDS.map(({ qualite, notes }, i) => (
            <option key={notes.join('-')} value={i}>
              {t(`accords.${qualite}`, { note: nomSansOctave(notes[0]) })}
            </option>
          ))}
        </select>
      </label>
      <ul className="notes-accord">
        {accord.notes.map((midi) => {
          const entendue = resultat.presentes.includes(midi);
          return (
            <li key={midi} className={entendue ? 'entendue' : undefined}>
              {nom(midi)}
              {entendue && ' ✓'}
            </li>
          );
        })}
      </ul>
      <p className={reussi ? 'reussite' : 'discret'}>{verdict}</p>
    </section>
  );
}

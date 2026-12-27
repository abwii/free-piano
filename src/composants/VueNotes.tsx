import { useEffect, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Hauteur } from '../audio/detecteurHauteur';
import type { Ecoute } from '../ecoute/useEcoute';
import {
  etatInitial,
  exerciceNotes,
  mediane,
  NOTES_POUR_ACCORDER,
} from '../exercices/exerciceNotes';
import { useReglages } from '../reglages/contexte';
import { useNomsNotes } from '../reglages/useNomsNotes';
import { LA_REFERENCE, noteLaPlusProche } from '../theorie/notes';

export function VueNotes({ ecoute, active }: { ecoute: Ecoute; active: boolean }) {
  const { t } = useTranslation();
  const { langue } = useReglages();
  const { nom } = useNomsNotes();
  const [exercice, envoyer] = useReducer(exerciceNotes, etatInitial);
  const [entendue, setEntendue] = useState<{ hauteur: Hauteur; la: number } | null>(null);
  const [la, setLa] = useState(LA_REFERENCE);
  const { abonner } = ecoute;

  useEffect(() => {
    if (!active) return;
    return abonner((mesure) => {
      setLa(mesure.la);
      if (mesure.hauteur) setEntendue({ hauteur: mesure.hauteur, la: mesure.la });
      for (const evenement of mesure.evenements) {
        if (evenement.type !== 'debut') continue;
        const { midi, ecartCents } = evenement;
        envoyer({ type: 'note', midi, ecartCents, tirage: Math.random() });
      }
    });
  }, [abonner, active]);

  const decimal = new Intl.NumberFormat(langue, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const cents = new Intl.NumberFormat(langue, {
    maximumFractionDigits: 0,
    signDisplay: 'exceptZero',
  });

  const note = entendue && noteLaPlusProche(entendue.hauteur.frequence, entendue.la);
  const ecartHabituel = mediane(exercice.ecarts);

  function accorder() {
    if (ecartHabituel === null) return;
    ecoute.accorder(ecartHabituel);
    envoyer({ type: 'accorde' });
  }

  return (
    <section hidden={!active}>
      <p className="grande-note">{note ? nom(note.midi) : '…'}</p>
      <p className="discret centre">
        {entendue && note
          ? t('notes.details', {
              frequence: decimal.format(entendue.hauteur.frequence),
              ecart: cents.format(note.ecartCents),
              clarte: Math.round(entendue.hauteur.clarte * 100),
            })
          : t('notes.invite')}
      </p>

      <h2>{t('notes.exercice')}</h2>
      <p className="cible">{nom(exercice.cible)}</p>
      <p className="discret">
        {t('notes.score', { count: exercice.jouees, reussies: exercice.reussies })}
        {exercice.erreur !== null && ` ${t('notes.entendu', { note: nom(exercice.erreur) })}`}
      </p>

      <h2>{t('notes.historique')}</h2>
      <p className="historique">{exercice.historique.map(nom).join('  ')}</p>

      <h2>{t('notes.justesse')}</h2>
      <p className="discret">
        {ecartHabituel === null
          ? t('notes.justesseVide')
          : t('notes.ecartHabituel', {
              ecart: cents.format(ecartHabituel),
              la: decimal.format(la),
            })}
      </p>
      <button
        type="button"
        onClick={accorder}
        disabled={exercice.ecarts.length < NOTES_POUR_ACCORDER}
      >
        {t('notes.accorder')}
      </button>
    </section>
  );
}

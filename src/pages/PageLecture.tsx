import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ModeAttente } from '../composants/ModeAttente';
import { Partition } from '../composants/Partition';
import { useEcoute } from '../ecoute/useEcoute';
import { ecrireSerie, SERIES, tirer, type Serie } from '../exercices/lecture';
import { decouper, lireNotes } from '../theorie/partition';

export default function PageLecture() {
  const { t } = useTranslation();
  const ecoute = useEcoute();
  const [serie, setSerie] = useState<Serie>(SERIES[0]);
  const [tirage, setTirage] = useState(() => tirer(SERIES[0].notes));

  const musicXml = useMemo(() => ecrireSerie(tirage, serie.cle), [tirage, serie]);
  const pas = useMemo(() => decouper(lireNotes(musicXml)), [musicXml]);

  const changer = (suivante: Serie) => {
    setSerie(suivante);
    setTirage(tirer(suivante.notes));
  };

  return (
    <>
      <h2>{t('lecture.titre')}</h2>
      <p>{t('lecture.consigne')}</p>

      <div className="barre">
        <label>
          {t('lecture.serie')}{' '}
          <select
            value={serie.id}
            onChange={(e) => changer(SERIES.find(({ id }) => id === e.target.value)!)}
          >
            {SERIES.map(({ id }) => (
              <option key={id} value={id}>
                {t(`lecture.series.${id}`)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => changer(serie)}>
          {t('lecture.nouvelle')}
        </button>
      </div>

      <ModeAttente key={musicXml} ecoute={ecoute} pas={pas} nomVisible={false}>
        {({ instant, termine }) => (
          <Partition musicXml={musicXml} instant={instant} termine={termine} />
        )}
      </ModeAttente>
    </>
  );
}

import { useTranslation } from 'react-i18next';
import { LANGUES, type Langue } from '../i18n';
import { useReglages } from '../reglages/contexte';
import type { Notation } from '../theorie/notes';

export function BarreReglages() {
  const { t } = useTranslation();
  const { langue, notation, modifier } = useReglages();

  return (
    <div className="barre">
      <label>
        {t('reglages.langue')}{' '}
        <select value={langue} onChange={(e) => modifier({ langue: e.target.value as Langue })}>
          {LANGUES.map(({ code, nom }) => (
            <option key={code} value={code}>
              {nom}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('reglages.notation')}{' '}
        <select
          value={notation}
          onChange={(e) => modifier({ notation: e.target.value as Notation })}
        >
          <option value="solfege">{t('reglages.solfege')}</option>
          <option value="anglaise">{t('reglages.anglaise')}</option>
        </select>
      </label>
    </div>
  );
}

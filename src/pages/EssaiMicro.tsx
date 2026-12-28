import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { CommandeMicro, estEnEcoute } from '../composants/CommandeMicro';
import { Enregistreur } from '../composants/Enregistreur';
import { VueAccords } from '../composants/VueAccords';
import { VueNotes } from '../composants/VueNotes';
import { useEcoute } from '../ecoute/useEcoute';

const MODES = ['notes', 'accords'] as const;

export function EssaiMicro() {
  const { t } = useTranslation();
  const ecoute = useEcoute();
  const [mode, setMode] = useState<(typeof MODES)[number]>('notes');

  const enEcoute = estEnEcoute(ecoute);

  return (
    <>
      <h2>{t('micro.titre')}</h2>
      <p>
        <Link className="bouton" to="/calibrage">
          {t('micro.calibrer')}
        </Link>
      </p>
      <CommandeMicro ecoute={ecoute} />

      {/* Masqué plutôt que retiré : l'exercice en cours survit à une coupure du micro. */}
      <div hidden={!enEcoute}>
        <nav className="barre">
          {MODES.map((choix) => (
            <button
              key={choix}
              type="button"
              aria-pressed={mode === choix}
              onClick={() => setMode(choix)}
            >
              {t(`modes.${choix}`)}
            </button>
          ))}
        </nav>
        <VueNotes ecoute={ecoute} active={mode === 'notes'} />
        <VueAccords ecoute={ecoute} active={mode === 'accords'} />
        {enEcoute && <Enregistreur ecoute={ecoute} />}
      </div>
    </>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Enregistreur } from '../composants/Enregistreur';
import { VueAccords } from '../composants/VueAccords';
import { VueNotes } from '../composants/VueNotes';
import { useEcoute } from '../ecoute/useEcoute';

const MODES = ['notes', 'accords'] as const;

export function EssaiMicro() {
  const { t } = useTranslation();
  const ecoute = useEcoute();
  const [mode, setMode] = useState<(typeof MODES)[number]>('notes');

  const { etat } = ecoute;
  const enEcoute = etat === 'calibrage' || etat === 'pret';

  return (
    <>
      <h2>{t('micro.titre')}</h2>
      <div className="barre">
        <button
          type="button"
          disabled={etat === 'ouverture'}
          onClick={() => (enEcoute ? ecoute.arreter() : void ecoute.demarrer())}
        >
          {t(enEcoute ? 'micro.couper' : 'micro.activer')}
        </button>
        <meter min={0} max={0.2} value={ecoute.niveau} aria-label={t('micro.volume')} />
      </div>
      <p role="status">{t(etat === 'arrete' ? 'micro.confidentialite' : `micro.${etat}`)}</p>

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

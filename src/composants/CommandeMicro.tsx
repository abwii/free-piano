import { useTranslation } from 'react-i18next';
import type { Ecoute } from '../ecoute/useEcoute';

export function estEnEcoute({ etat }: Ecoute): boolean {
  return etat === 'calibrage' || etat === 'pret';
}

/** Bouton du micro, volume capté et état de l'écoute. */
export function CommandeMicro({ ecoute }: { ecoute: Ecoute }) {
  const { t } = useTranslation();
  const { etat } = ecoute;
  const enEcoute = estEnEcoute(ecoute);

  return (
    <>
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
    </>
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Enregistrement } from '../audio/enregistrement';
import type { Ecoute } from '../ecoute/useEcoute';

const DUREE_SECONDES = 10;

export function Enregistreur({ ecoute }: { ecoute: Ecoute }) {
  const { t } = useTranslation();
  const [enCours, setEnCours] = useState<Enregistrement | null>(null);
  const [adresse, setAdresse] = useState<string | null>(null);
  const { abonner } = ecoute;

  useEffect(() => {
    if (!enCours) return;
    return abonner((mesure) => {
      const fichier = enCours.ajouter(mesure.bloc, mesure.frequenceEchantillonnage);
      if (!fichier) return;
      setAdresse(URL.createObjectURL(new Blob([fichier], { type: 'audio/wav' })));
      setEnCours(null);
    });
  }, [abonner, enCours]);

  // Libère le fichier précédent.
  useEffect(() => {
    if (!adresse) return;
    return () => URL.revokeObjectURL(adresse);
  }, [adresse]);

  return (
    <section>
      <h2>{t('enregistrement.titre')}</h2>
      <p className="discret">{t('enregistrement.description')}</p>
      <button
        type="button"
        disabled={enCours !== null}
        onClick={() => setEnCours(new Enregistrement(DUREE_SECONDES))}
      >
        {t(enCours ? 'enregistrement.enCours' : 'enregistrement.lancer')}
      </button>{' '}
      {adresse && (
        <a href={adresse} download="freepiano-clavier.wav">
          {t('enregistrement.telecharger')}
        </a>
      )}
    </section>
  );
}

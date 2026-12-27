import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function Accueil() {
  const { t } = useTranslation();

  return (
    <section>
      <p>{t('accueil.accroche')}</p>
      <p className="discret">{t('accueil.etat')}</p>
      <Link className="bouton" to="/micro">
        {t('accueil.essayer')}
      </Link>
    </section>
  );
}

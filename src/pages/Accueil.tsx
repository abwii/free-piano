import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export function Accueil() {
  const { t } = useTranslation();

  return (
    <section>
      <p>{t('accueil.accroche')}</p>
      <p className="discret">{t('accueil.etat')}</p>
      <div className="barre">
        <Link className="bouton" to="/lecons">
          {t('accueil.lecons')}
        </Link>
        <Link to="/morceaux">{t('accueil.morceaux')}</Link>
        <Link to="/lecture">{t('accueil.lecture')}</Link>
        <Link to="/micro">{t('accueil.essayer')}</Link>
      </div>
    </section>
  );
}

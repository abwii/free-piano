import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { exercicesDe, LECONS } from '../contenu/lecons';
import { useProgres } from '../progres/useProgres';
import { useTexteMusical } from '../reglages/useTexteMusical';

const NIVEAUX = [1, 2, 3] as const;

export default function PageLecons() {
  const { t } = useTranslation();
  const texte = useTexteMusical();
  const { reussis } = useProgres();

  return (
    <>
      <h2>{t('lecons.titre')}</h2>
      {NIVEAUX.map((niveau) => (
        <section key={niveau}>
          <h3>{t('morceaux.niveau', { numero: niveau })}</h3>
          <ul className="liste">
            {LECONS.filter((lecon) => lecon.niveau === niveau).map((lecon) => {
              const exercices = exercicesDe(lecon);
              const faits = exercices.filter((id) => reussis.includes(id)).length;
              return (
                <li key={lecon.id}>
                  <Link to={`/lecons/${lecon.id}`}>{texte(lecon.titre)}</Link>
                  <span className={faits === exercices.length ? 'reussite' : 'discret'}>
                    {faits === exercices.length
                      ? `✓ ${t('lecons.reussie')}`
                      : t('lecons.avancement', { faits, total: exercices.length })}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}

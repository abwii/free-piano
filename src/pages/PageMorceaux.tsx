import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { MORCEAUX, type Morceau } from '../contenu/morceaux';
import { useImports } from '../progres/useImports';
import { useProgres } from '../progres/useProgres';
import { useLangue } from '../reglages/useLangue';

const NIVEAUX = [1, 2, 3, 4, 5] as const;

export default function PageMorceaux() {
  const { t } = useTranslation();
  const { imports, supprimer } = useImports();

  return (
    <>
      <h2>{t('morceaux.titre')}</h2>

      {NIVEAUX.map((niveau) => (
        <section key={niveau}>
          <h3>{t('morceaux.niveau', { numero: niveau })}</h3>
          <Liste morceaux={MORCEAUX.filter((morceau) => morceau.niveau === niveau)} />
        </section>
      ))}

      <section>
        <h3>{t('morceaux.importes')}</h3>
        <Liste morceaux={imports} supprimer={supprimer} />
        <p>
          <Link className="bouton" to="/importer">
            {t('morceaux.ajouter')}
          </Link>
        </p>
        <p className="discret">{t('morceaux.aide')}</p>
      </section>
    </>
  );
}

interface PropsListe {
  morceaux: Morceau[];
  supprimer?: (id: string) => void;
}

function Liste({ morceaux, supprimer }: PropsListe) {
  const { t } = useTranslation();
  const langue = useLangue();
  const { reussis } = useProgres();

  return (
    <ul className="liste">
      {morceaux.map((morceau) => (
        <li key={morceau.id}>
          <Link to={`/morceaux/${morceau.id}`}>{morceau.titre[langue]}</Link>
          <span className="discret">
            {morceau.compositeur ??
              (morceau.original ? t('morceaux.original') : t('morceaux.traditionnel'))}
          </span>
          {reussis.includes(`morceau-${morceau.id}`) && (
            <span className="reussite"> ✓ {t('morceaux.reussi')}</span>
          )}
          {supprimer && (
            <button type="button" onClick={() => supprimer(morceau.id)}>
              {t('morceaux.supprimer')}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

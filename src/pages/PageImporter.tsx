import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Telechargements } from '../composants/Telechargements';
import { useImports, type Ajout } from '../progres/useImports';
import { useLangue } from '../reglages/useLangue';

const FORMATS = '.musicxml,.xml,.mxl,.zip,.mid,.midi,.kar,.pdf';
const SOURCES = ['musescore', 'midi', 'pdf', 'autres'] as const;
/** Au-delà, la liste des mesures douteuses n'aide plus personne. */
const MESURES_CITEES = 12;

export default function PageImporter() {
  const { t } = useTranslation();
  const langue = useLangue();
  const { ajouter } = useImports();
  const [ajout, setAjout] = useState<Ajout | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [survol, setSurvol] = useState(false);

  const traiter = async (fichier: File | undefined) => {
    if (!fichier || enCours) return;
    setEnCours(true);
    setAjout(null);
    setAjout(await ajouter(fichier));
    setEnCours(false);
  };

  return (
    <>
      <h2>{t('importer.titre')}</h2>
      <p>{t('importer.accroche')}</p>

      <div
        className={survol ? 'depot survole' : 'depot'}
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          void traiter(e.dataTransfer.files[0]);
        }}
      >
        <label className="fichier">
          {t('importer.choisir')}
          <input
            type="file"
            accept={FORMATS}
            disabled={enCours}
            onChange={(e) => {
              const champ = e.target;
              // Permet de choisir de nouveau le même fichier.
              void traiter(champ.files?.[0]).then(() => (champ.value = ''));
            }}
          />
        </label>
        <p className="discret">{t('importer.formats')}</p>
      </div>

      <div role="status">
        {enCours && <p>{t('importer.enCours')}</p>}
        {ajout && 'erreur' in ajout && <p>{t(`importer.erreur.${ajout.erreur}`)}</p>}
        {ajout && 'morceau' in ajout && (
          <>
            <p className="reussite">
              ✓ {t('importer.ajoute', { titre: ajout.morceau.titre[langue] })}
            </p>
            {ajout.aVerifier.length > 0 && (
              <p>
                {t('importer.aVerifier', {
                  count: ajout.aVerifier.length,
                  mesures: ajout.aVerifier.slice(0, MESURES_CITEES).join(', '),
                })}
              </p>
            )}
            {ajout.source !== 'musicxml' && <p>{t(`importer.limites.${ajout.source}`)}</p>}
            <p>
              <Link className="bouton" to={`/morceaux/${ajout.morceau.id}`}>
                {t('importer.ouvrir')}
              </Link>
            </p>
            <Telechargements morceau={ajout.morceau} />
          </>
        )}
      </div>

      <section>
        <h3>{t('importer.tuto.titre')}</h3>
        <p>{t('importer.tuto.intro')}</p>
        {SOURCES.map((source) => (
          <details key={source}>
            <summary>{t(`importer.tuto.${source}.titre`)}</summary>
            <p>{t(`importer.tuto.${source}.texte`)}</p>
          </details>
        ))}
        <p className="discret">{t('importer.tuto.droits')}</p>
      </section>
    </>
  );
}

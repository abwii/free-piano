import { useTranslation } from 'react-i18next';
import type { Morceau } from '../contenu/morceaux';
import { musicXmlVersMidi } from '../conversion/midi';
import { telecharger } from '../conversion/telecharger';
import { useLangue } from '../reglages/useLangue';

/** La partition, dans les formats que d'autres logiciels savent ouvrir. */
export function Telechargements({ morceau }: { morceau: Morceau }) {
  const { t } = useTranslation();
  const nom = morceau.titre[useLangue()];

  return (
    <p className="barre">
      <span>{t('importer.telecharger')}</span>
      <button
        type="button"
        onClick={() =>
          telecharger(`${nom}.musicxml`, morceau.musicXml, 'application/vnd.recordare.musicxml+xml')
        }
      >
        MusicXML
      </button>
      <button
        type="button"
        onClick={() =>
          telecharger(`${nom}.mid`, musicXmlVersMidi(morceau.musicXml, morceau.tempo), 'audio/midi')
        }
      >
        MIDI
      </button>
    </p>
  );
}

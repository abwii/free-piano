import { OpenSheetMusicDisplay } from 'opensheetmusicdisplay';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const DELAI_REDIMENSIONNEMENT = 200;
/** En dessous de cette largeur, la partition est réduite pour tenir à l'écran. */
const PETIT_ECRAN = 500;
const REDUCTION = 0.7;

interface Props {
  musicXml: string;
  /** Instant à désigner, en noires depuis le début. */
  instant: number;
  termine: boolean;
}

/** Affiche une partition MusicXML et place le curseur sur la note attendue. */
export function Partition({ musicXml, instant, termine }: Props) {
  const { t } = useTranslation();
  const zone = useRef<HTMLDivElement>(null);
  const [affichage, setAffichage] = useState<OpenSheetMusicDisplay | null>(null);
  const [erreur, setErreur] = useState(false);
  // Change après un redimensionnement, pour replacer le curseur.
  const [mise, setMise] = useState(0);

  useEffect(() => {
    const conteneur = zone.current!;
    const partition = new OpenSheetMusicDisplay(conteneur, {
      autoResize: false,
      backend: 'svg',
      drawTitle: false,
      drawComposer: false,
      drawPartNames: false,
      drawMeasureNumbers: false,
      drawFingerings: true,
      followCursor: true,
    });
    let annule = false;
    let attente: number | undefined;
    const dessiner = () => {
      partition.zoom = conteneur.clientWidth < PETIT_ECRAN ? REDUCTION : 1;
      partition.render();
    };

    const redessiner = () => {
      window.clearTimeout(attente);
      attente = window.setTimeout(() => {
        dessiner();
        setMise((n) => n + 1);
      }, DELAI_REDIMENSIONNEMENT);
    };

    partition
      .load(musicXml)
      .then(() => {
        if (annule) return;
        dessiner();
        window.addEventListener('resize', redessiner);
        setAffichage(partition);
      })
      .catch((cause: unknown) => {
        console.error(cause);
        if (!annule) setErreur(true);
      });

    return () => {
      annule = true;
      window.clearTimeout(attente);
      window.removeEventListener('resize', redessiner);
      conteneur.replaceChildren();
      setAffichage(null);
    };
  }, [musicXml]);

  useEffect(() => {
    if (!affichage) return;
    const { cursor } = affichage;
    if (termine) {
      cursor.hide();
      return;
    }
    cursor.show();
    // Les temps de la bibliothèque sont comptés en rondes.
    const position = () => cursor.iterator.currentTimeStamp.RealValue * 4;
    // Repartir du début seulement pour revenir en arrière : chaque pas fait défiler la page.
    if (cursor.iterator.EndReached || position() > instant + 0.001) cursor.reset();
    while (!cursor.iterator.EndReached && position() < instant - 0.001) {
      cursor.next();
    }
  }, [affichage, instant, termine, mise]);

  return (
    <>
      {erreur && <p role="alert">{t('partition.illisible')}</p>}
      <div className="partition" ref={zone} />
    </>
  );
}

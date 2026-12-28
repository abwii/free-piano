import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { etablirProfil, NOTES_CALIBRAGE, ReleveurNote, type ReleveNote } from '../audio/calibrage';
import { Clavier } from '../composants/Clavier';
import { CommandeMicro } from '../composants/CommandeMicro';
import { useEcoute } from '../ecoute/useEcoute';
import { enregistrerProfil } from '../reglages/calibrage';
import { useNomsNotes } from '../reglages/useNomsNotes';

/** Le calibrage, proposé avant tout le reste et refaisable à volonté. */
export default function PageCalibrage({ surFin }: { surFin: () => void }) {
  const { t } = useTranslation();
  const { nom } = useNomsNotes();
  const ecoute = useEcoute();
  const [rang, setRang] = useState(0);
  const [releves, setReleves] = useState<ReleveNote[]>([]);
  const [autre, setAutre] = useState<number | null>(null);
  const { abonner } = ecoute;
  const attendue = NOTES_CALIBRAGE[rang];
  const fini = attendue === undefined;

  useEffect(() => {
    if (attendue === undefined) return;
    const releveur = new ReleveurNote(attendue, NOTES_CALIBRAGE[rang - 1]);
    let termine = false;
    return abonner((mesure) => {
      if (termine) return;
      const ecoutee = releveur.traiter(
        // La même fenêtre que celle qui reconnaît les notes.
        mesure.fenetreAccord.subarray(mesure.fenetreAccord.length / 2),
        mesure.frequenceEchantillonnage,
        mesure.audible,
      );
      if (ecoutee?.type === 'autre') setAutre(ecoutee.midi);
      if (ecoutee?.type !== 'retenue') return;
      termine = true;
      setAutre(null);
      setReleves((precedents) => [...precedents, ecoutee.releve]);
      setRang((n) => n + 1);
    });
  }, [abonner, attendue, rang]);

  const bilan = fini && releves.length > 0 ? etablirProfil(releves) : null;

  const terminer = () => {
    ecoute.arreter();
    enregistrerProfil(bilan?.profil);
    surFin();
  };

  const recommencer = () => {
    setRang(0);
    setReleves([]);
    setAutre(null);
  };

  return (
    <>
      <h2>{t('calibrage.titre')}</h2>
      <p>{t('calibrage.accroche')}</p>

      {!fini && (
        <>
          <CommandeMicro ecoute={ecoute} />
          {ecoute.etat === 'pret' && (
            <>
              <p className="discret">
                {t('calibrage.avancement', { numero: rang + 1, total: NOTES_CALIBRAGE.length })}
              </p>
              <p aria-live="polite">{t('calibrage.joue', { note: nom(attendue) })}</p>
              <p className="cible">{nom(attendue)}</p>
              <Clavier de={48} a={72} attendues={[attendue]} />
              <p className="discret">{t('calibrage.milieu', { note: nom(60) })}</p>
              <p aria-live="polite">
                {autre !== null && t('calibrage.autre', { note: nom(autre) })}
              </p>
              <button type="button" onClick={() => setRang((n) => n + 1)}>
                {t('calibrage.passer')}
              </button>
            </>
          )}
        </>
      )}

      {fini && (
        <div role="status">
          {bilan ? (
            <>
              <p className="reussite">✓ {t('calibrage.reussi')}</p>
              <p>{t('calibrage.la', { la: Math.round(bilan.profil.la) })}</p>
              {bilan.profil.fondamentaleFaible && <p>{t('calibrage.faible')}</p>}
              {bilan.profil.decalage !== 0 && <p>{t('calibrage.transpose')}</p>}
              {bilan.ambigues.length > 0 && (
                <p>{t('calibrage.ambigues', { notes: bilan.ambigues.map(nom).join(', ') })}</p>
              )}
            </>
          ) : (
            <p>{t('calibrage.rien')}</p>
          )}
        </div>
      )}

      <p className="barre">
        {fini && (
          <button type="button" onClick={recommencer}>
            {t('calibrage.recommencer')}
          </button>
        )}
        <button type="button" onClick={terminer}>
          {t(bilan ? 'calibrage.continuer' : 'calibrage.plusTard')}
        </button>
      </p>
    </>
  );
}

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { Bascule } from '../composants/Bascule';
import { ModeAttente, type VueAttente } from '../composants/ModeAttente';
import { NotesQuiTombent } from '../composants/NotesQuiTombent';
import { Partition } from '../composants/Partition';
import { VueRythme } from '../composants/VueRythme';
import { MORCEAUX, type Morceau } from '../contenu/morceaux';
import { useEcoute } from '../ecoute/useEcoute';
import { useLecteur } from '../ecoute/useLecteur';
import { planifier, type NoteTemps } from '../exercices/rythme';
import { useImports } from '../progres/useImports';
import { useProgres } from '../progres/useProgres';
import { useLangue } from '../reglages/useLangue';
import {
  choisirMains,
  decouper,
  deuxMains,
  estPolyphonique,
  lireNotes,
  type Mains,
} from '../theorie/partition';

const PIXELS_PAR_TEMPS = 70;

export default function PageMorceau() {
  const { id } = useParams();
  const { imports } = useImports();
  const morceau = [...MORCEAUX, ...imports].find((candidat) => candidat.id === id);

  if (!morceau) return <Navigate to="/morceaux" replace />;
  return <Jeu key={morceau.id} morceau={morceau} />;
}

function Jeu({ morceau }: { morceau: Morceau }) {
  const { t } = useTranslation();
  const langue = useLangue();
  const ecoute = useEcoute();
  const { enLecture, lire, arreter } = useLecteur();
  const { marquer } = useProgres();
  const [vue, setVue] = useState<'partition' | 'tombantes'>('partition');
  const [allure, setAllure] = useState<'attente' | 'rythme'>('attente');
  const [mains, setMains] = useState<Mains>('deux');

  const toutes = useMemo(() => lireNotes(morceau.musicXml), [morceau]);
  const notes = useMemo(() => choisirMains(toutes, mains), [toutes, mains]);
  const pas = useMemo(() => decouper(notes), [notes]);
  // À 60 noires par minute, une seconde vaut une noire.
  const enTemps = useMemo(() => planifier(notes, 60), [notes]);

  // Le morceau n'est réussi qu'en entier, avec toutes ses mains.
  const reussir = useCallback(() => {
    if (mains === 'deux') marquer(`morceau-${morceau.id}`);
  }, [mains, marquer, morceau.id]);

  return (
    <>
      <p>
        <Link to="/morceaux">{t('morceaux.retour')}</Link>
      </p>
      <h2>{morceau.titre[langue]}</h2>
      {morceau.compositeur && <p className="discret">{morceau.compositeur}</p>}

      <div className="barre">
        {deuxMains(toutes) && (
          <label>
            {t('morceaux.mains')}{' '}
            <select
              value={mains}
              onChange={(e) => {
                arreter();
                setMains(e.target.value as Mains);
              }}
            >
              <option value="deux">{t('morceaux.deux')}</option>
              <option value="droite">{t('morceaux.droite')}</option>
              <option value="gauche">{t('morceaux.gauche')}</option>
            </select>
          </label>
        )}
        <Bascule
          valeur={vue}
          changer={setVue}
          choix={[
            ['partition', t('morceaux.vuePartition')],
            ['tombantes', t('morceaux.vueTombantes')],
          ]}
        />
        <button
          type="button"
          onClick={() => (enLecture ? arreter() : lire(planifier(notes, morceau.tempo)))}
        >
          {t(enLecture ? 'morceaux.arreter' : 'morceaux.ecouter')}
        </button>
      </div>
      {vue === 'tombantes' && (
        <div className="barre">
          <Bascule
            valeur={allure}
            changer={setAllure}
            choix={[
              ['attente', t('rythme.aMonRythme')],
              ['rythme', t('rythme.enRythme')],
            ]}
          />
        </div>
      )}

      {vue === 'tombantes' && allure === 'rythme' ? (
        // Au tempo, on ne sait juger qu'un son à la fois.
        estPolyphonique(pas) ? (
          <p>{t('rythme.uneMain')}</p>
        ) : (
          <VueRythme key={mains} ecoute={ecoute} notes={notes} tempo={morceau.tempo} />
        )
      ) : (
        <>
          <p>{t(estPolyphonique(pas) ? 'morceaux.consigneEnsemble' : 'morceaux.consigne')}</p>
          {/* La clé remet l'exercice à zéro quand on change de main. */}
          <ModeAttente
            key={mains}
            ecoute={ecoute}
            pas={pas}
            suspendu={enLecture}
            surReussite={reussir}
          >
            {(attente) =>
              vue === 'partition' ? (
                <Partition
                  musicXml={morceau.musicXml}
                  instant={attente.instant}
                  termine={attente.termine}
                />
              ) : (
                <Chute notes={enTemps} attente={attente} />
              )
            }
          </ModeAttente>
        </>
      )}
    </>
  );
}

/** Les notes qui tombent, au pas où l'on en est. */
function Chute({ notes, attente }: { notes: NoteTemps[]; attente: VueAttente }) {
  return (
    <NotesQuiTombent
      notes={notes}
      statuts={notes.map((note) => (note.debut < attente.instant ? 'reussie' : 'attendue'))}
      instant={attente.instant}
      pixelsParSeconde={PIXELS_PAR_TEMPS}
      attendues={attente.attendues}
      glisse
    />
  );
}

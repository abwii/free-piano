import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { Bascule } from '../composants/Bascule';
import { ModeAttente, type VueAttente } from '../composants/ModeAttente';
import { NotesQuiTombent } from '../composants/NotesQuiTombent';
import { Partition } from '../composants/Partition';
import { Telechargements } from '../composants/Telechargements';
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
  choisirPassage,
  depuisLeDebut,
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
  const premiere = useMemo(() => Math.min(...toutes.map((n) => n.mesure)), [toutes]);
  const derniere = useMemo(() => Math.max(...toutes.map((n) => n.mesure)), [toutes]);
  const mesures = Array.from({ length: derniere - premiere + 1 }, (_, i) => premiere + i);
  const [de, setDe] = useState(premiere);
  const [a, setA] = useState(derniere);
  const [boucle, setBoucle] = useState(false);
  const notes = useMemo(
    () => choisirPassage(choisirMains(toutes, mains), de, a),
    [toutes, mains, de, a],
  );
  const pas = useMemo(() => decouper(notes), [notes]);
  const recalees = useMemo(() => depuisLeDebut(notes), [notes]);
  // À 60 noires par minute, une seconde vaut une noire.
  const enTemps = useMemo(() => planifier(notes, 60), [notes]);

  // Le morceau n'est réussi qu'en entier, avec toutes ses mains.
  const entier = mains === 'deux' && de === premiere && a === derniere;
  const reussir = useCallback(() => {
    if (entier) marquer(`morceau-${morceau.id}`);
  }, [entier, marquer, morceau.id]);

  // La clé remet l'exercice à zéro quand on change ce qu'on travaille.
  const passage = `${mains}-${de}-${a}`;

  const bornes = (nouveauDe: number, nouveauA: number) => {
    arreter();
    setDe(nouveauDe);
    setA(nouveauA);
  };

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
          disabled={notes.length === 0}
          onClick={() => (enLecture ? arreter() : lire(planifier(recalees, morceau.tempo)))}
        >
          {t(enLecture ? 'morceaux.arreter' : 'morceaux.ecouter')}
        </button>
      </div>
      {mesures.length > 1 && (
        <div className="barre">
          <label>
            {t('morceaux.de')}{' '}
            <select
              value={de}
              onChange={(e) => bornes(Number(e.target.value), Math.max(a, Number(e.target.value)))}
            >
              {mesures.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            {t('morceaux.a')}{' '}
            <select
              value={a}
              onChange={(e) => bornes(Math.min(de, Number(e.target.value)), Number(e.target.value))}
            >
              {mesures.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            <input type="checkbox" checked={boucle} onChange={(e) => setBoucle(e.target.checked)} />{' '}
            {t('morceaux.boucle')}
          </label>
        </div>
      )}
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

      {notes.length === 0 ? (
        <p>{t('morceaux.vide')}</p>
      ) : vue === 'tombantes' && allure === 'rythme' ? (
        // Au tempo, on ne sait juger qu'un son à la fois.
        estPolyphonique(pas) ? (
          // Choisir une main n'aide que si le passage en a deux.
          <p>{t(mains === 'deux' && deuxMains(toutes) ? 'rythme.uneMain' : 'rythme.accords')}</p>
        ) : (
          <VueRythme key={passage} ecoute={ecoute} notes={recalees} tempo={morceau.tempo} />
        )
      ) : (
        <>
          <p>{t(estPolyphonique(pas) ? 'morceaux.consigneEnsemble' : 'morceaux.consigne')}</p>
          <ModeAttente
            key={passage}
            boucle={boucle}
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
      <Telechargements morceau={morceau} />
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

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { Clavier } from '../composants/Clavier';
import { ModeAttente } from '../composants/ModeAttente';
import { Partition } from '../composants/Partition';
import { LECONS, type Etape, type Lecon } from '../contenu/lecons';
import { useEcoute, type Ecoute } from '../ecoute/useEcoute';
import { useProgres } from '../progres/useProgres';
import { useTexteMusical } from '../reglages/useTexteMusical';
import { decouper, lireNotes } from '../theorie/partition';

export default function PageLecon() {
  const { id } = useParams();
  // Le micro appartient à la page : il reste ouvert d'une étape à l'autre.
  const ecoute = useEcoute();
  const lecon = LECONS.find((candidate) => candidate.id === id);

  if (!lecon) return <Navigate to="/lecons" replace />;
  return <Deroule key={lecon.id} lecon={lecon} ecoute={ecoute} />;
}

function Deroule({ lecon, ecoute }: { lecon: Lecon; ecoute: Ecoute }) {
  const { t } = useTranslation();
  const texte = useTexteMusical();
  const { marquer } = useProgres();
  const [indice, setIndice] = useState(0);
  const etape = lecon.etapes[indice];
  const derniere = indice === lecon.etapes.length - 1;
  const suivante = LECONS[LECONS.indexOf(lecon) + 1];

  return (
    <>
      <h2>{texte(lecon.titre)}</h2>
      <p className="discret">
        {t('lecons.etape', { numero: indice + 1, total: lecon.etapes.length })}
      </p>
      <p>{texte(etape.texte)}</p>

      {etape.type === 'texte' ? (
        etape.clavier && <Clavier {...etape.clavier} />
      ) : (
        <Exercice key={etape.id} etape={etape} ecoute={ecoute} marquer={marquer} />
      )}

      <nav className="barre etapes">
        <button type="button" disabled={indice === 0} onClick={() => setIndice(indice - 1)}>
          {t('lecons.precedent')}
        </button>
        {!derniere && (
          <button type="button" onClick={() => setIndice(indice + 1)}>
            {t('lecons.suivant')}
          </button>
        )}
        {derniere && suivante && (
          <Link className="bouton" to={`/lecons/${suivante.id}`}>
            {t('lecons.suivante')}
          </Link>
        )}
        <Link to="/lecons">{t('lecons.toutes')}</Link>
      </nav>
    </>
  );
}

interface PropsExercice {
  etape: Exclude<Etape, { type: 'texte' }>;
  ecoute: Ecoute;
  marquer: (id: string) => void;
}

function Exercice({ etape, ecoute, marquer }: PropsExercice) {
  const pas = useMemo(
    () =>
      etape.type === 'partition'
        ? decouper(lireNotes(etape.musicXml))
        : etape.notes.map((notes, instant) => ({ instant, notes: [notes].flat(), tenues: [] })),
    [etape],
  );
  const reussir = useCallback(() => marquer(etape.id), [marquer, etape.id]);

  return (
    <ModeAttente ecoute={ecoute} pas={pas} surReussite={reussir}>
      {({ instant, attendues, termine }) =>
        etape.type === 'touches' ? (
          <Clavier {...etape.clavier} attendues={attendues} />
        ) : (
          <Partition musicXml={etape.musicXml} instant={instant} termine={termine} />
        )
      }
    </ModeAttente>
  );
}

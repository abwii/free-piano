// @vitest-environment jsdom
/** Chaque partition est jouée par un synthétiseur simulé, puis reconnue. */
import { describe, expect, it } from 'vitest';
import { TAILLE_BLOC } from '../src/audio/analyseur';
import { PROFIL_NEUTRE } from '../src/audio/profil';
import { SessionEcoute } from '../src/audio/sessionEcoute';
import { LECONS } from '../src/contenu/lecons';
import { MORCEAUX } from '../src/contenu/morceaux';
import { JugeAccord } from '../src/exercices/jugeAccord';
import { debutPartition, suivrePartition } from '../src/exercices/suivrePartition';
import { midiVersFrequence } from '../src/theorie/notes';
import { decouper, estPolyphonique, lireNotes, type NotePartition } from '../src/theorie/partition';
import { FREQUENCE_TEST, TIMBRE_SYNTHE } from './signaux';

/** Silence laissé quand une touche est relâchée avant d'être rejouée. */
const RELACHE = 0.07;

/** Synthétise les notes, à la vitesse donnée en secondes par noire. */
function synthetiser(
  notes: NotePartition[],
  secondes: number,
  timbre = TIMBRE_SYNTHE,
): Float32Array {
  const fin = Math.max(...notes.map((n) => n.debut + n.duree)) * secondes + 1;
  const signal = new Float32Array(Math.ceil(fin * FREQUENCE_TEST));

  for (const { midi, debut, duree } of notes) {
    const premier = Math.round(debut * secondes * FREQUENCE_TEST);
    const longueur = Math.round((duree * secondes - RELACHE) * FREQUENCE_TEST);
    const fondamentale = midiVersFrequence(midi);
    for (let i = 0; i < longueur; i++) {
      // Attaque franche, puis le son décroît doucement.
      const enveloppe =
        Math.min(1, i / 240, (longueur - i) / 480) * (0.5 + 0.5 * Math.exp(-i / FREQUENCE_TEST));
      let valeur = 0;
      for (let rang = 0; rang < timbre.length; rang++) {
        const phase = (2 * Math.PI * fondamentale * (rang + 1) * i) / FREQUENCE_TEST;
        valeur += timbre[rang] * Math.sin(phase);
      }
      signal[premier + i] += 0.08 * enveloppe * valeur;
    }
  }
  return signal;
}

/** Un débutant joue lentement : au moins une demi-seconde par frappe. */
const vitesse = (notes: NotePartition[]) =>
  Math.max(0.8, 0.45 / Math.min(...notes.map((n) => n.duree)));

/** Suit l'exercice tiré de « attendu » pendant qu'on entend « joue ». */
function travailler(
  attendu: NotePartition[],
  secondes: number,
  joue = attendu,
  timbre = TIMBRE_SYNTHE,
  profil = PROFIL_NEUTRE,
) {
  const pas = decouper(attendu);
  const polyphonique = estPolyphonique(pas);
  const session = new SessionEcoute(FREQUENCE_TEST, profil);
  const juge = new JugeAccord();
  let etat = debutPartition(pas);

  const silence = new Float32Array(TAILLE_BLOC);
  for (let i = 0; i < 30; i++) session.traiter(silence);

  const signal = synthetiser(joue, secondes, timbre);
  /** Retard de chaque validation sur le début du pas, en secondes. */
  const retards: number[] = [];
  for (let i = 0; i + TAILLE_BLOC <= signal.length; i += TAILLE_BLOC) {
    const mesure = session.traiter(signal.slice(i, i + TAILLE_BLOC));
    if (!mesure || etat.position >= pas.length) continue;
    const avant = etat.position;

    if (polyphonique) {
      const verdict = juge.traiter(mesure, pas[etat.position]);
      if (verdict) etat = suivrePartition(etat, verdict);
    } else {
      for (const evenement of mesure.evenements) {
        if (evenement.type === 'debut') {
          etat = suivrePartition(etat, { type: 'note', midi: evenement.midi });
        }
      }
    }
    if (etat.position > avant) {
      retards.push((i + TAILLE_BLOC) / FREQUENCE_TEST - pas[avant].instant * secondes);
    }
  }
  return { position: etat.position, total: pas.length, erreurs: etat.erreurs, retards };
}

const partitions = new Map<string, string>();
for (const morceau of MORCEAUX) partitions.set(morceau.id, morceau.musicXml);
for (const etape of LECONS.flatMap((lecon) => lecon.etapes)) {
  if (etape.type === 'partition') partitions.set(etape.id, etape.musicXml);
}

/** Les exercices au clavier, mis sous la même forme que les partitions. */
const auClavier = LECONS.flatMap((lecon) => lecon.etapes).flatMap((etape) => {
  if (etape.type !== 'touches') return [];
  const notes: NotePartition[] = etape.notes.flatMap((accord, debut) =>
    [accord].flat().map((midi) => ({ midi, debut, duree: 1, main: 'droite' as const, mesure: 1 })),
  );
  return [[etape.id, notes] as const];
});

describe('reconnaissance de chaque partition', () => {
  it.each([...partitions])(
    '%s est suivie sans erreur',
    (_, xml) => {
      const notes = lireNotes(xml);
      const secondes = vitesse(notes);
      const { position, total, erreurs, retards } = travailler(notes, secondes);
      expect({ position, erreurs }).toEqual({ position: total, erreurs: 0 });
      // Ni avant la frappe, ni si tard qu'on croirait que rien n'a été entendu.
      expect(Math.min(...retards)).toBeGreaterThan(0);
      expect(Math.max(...retards)).toBeLessThan(0.7);
    },
    30000,
  );
});

describe('reconnaissance des exercices au clavier', () => {
  it.each(auClavier)('%s est suivi sans erreur', (_, notes) => {
    const { position, total, erreurs } = travailler(notes, 0.8);
    expect({ position, erreurs }).toEqual({ position: total, erreurs: 0 });
  });
});

describe('les deux mains', () => {
  const morceau = (id: string) => lireNotes(MORCEAUX.find((m) => m.id === id)!.musicXml);

  it.each(['au-clair-deux-mains', 'menuet-en-sol', 'veillee'])(
    "%s n'avance pas jusqu'au bout avec la main droite seule",
    (id) => {
      const notes = morceau(id);
      const droite = notes.filter((n) => n.main === 'droite');
      const { position, total } = travailler(notes, 0.8, droite);
      expect(position).toBeLessThan(total);
    },
  );

  it('signale une fausse note à la main droite', () => {
    const notes = morceau('au-clair-deux-mains');
    // Les deux premières frappes, avec un Fa dièse à la place du Do de la main droite.
    const fausse = notes
      .filter((n) => n.debut < 2)
      .map((n) => (n.main === 'droite' ? { ...n, midi: 66 } : n));
    const { position, erreurs } = travailler(notes, 0.8, fausse);
    expect(position).toBe(0);
    expect(erreurs).toBeGreaterThan(0);
  });

  it("n'avance pas tant que les notes tenues sonnent sans nouvelle frappe", () => {
    const notes = morceau('au-clair-deux-mains');
    const premier = notes.filter((n) => n.debut === 0).map((n) => ({ ...n, duree: 8 }));
    expect(travailler(notes, 0.8, premier).position).toBe(1);
  });
});

describe('reconnaissance à travers un micro de téléphone', () => {
  // Le son de base de chaque note est presque perdu.
  const telephone = [0.12, 1, 0.15, 0.4, 0.1];
  const profil = { ...PROFIL_NEUTRE, fondamentaleFaible: true };

  it.each([...partitions])('suit « %s » sans erreur', (_, musicXml) => {
    const notes = lireNotes(musicXml);
    const bilan = travailler(notes, vitesse(notes), notes, telephone, profil);

    expect(bilan).toMatchObject({ position: bilan.total, erreurs: 0 });
  });
});

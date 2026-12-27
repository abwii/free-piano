import ahVousDeuxMains from './partitions/ah-vous-deux-mains.musicxml?raw';
import ahVous from './partitions/ah-vous-dirai-je.musicxml?raw';
import auClairDeuxMains from './partitions/au-clair-deux-mains.musicxml?raw';
import auClair from './partitions/au-clair-de-la-lune.musicxml?raw';
import frereJacques from './partitions/frere-jacques.musicxml?raw';
import lanterne from './partitions/lanterne.musicxml?raw';
import lettreAElise from './partitions/lettre-a-elise.musicxml?raw';
import menuet from './partitions/menuet-en-sol.musicxml?raw';
import odeALaJoie from './partitions/ode-a-la-joie.musicxml?raw';
import odeDeuxMains from './partitions/ode-deux-mains.musicxml?raw';
import prelude from './partitions/prelude-en-do.musicxml?raw';
import veillee from './partitions/veillee.musicxml?raw';

export type Niveau = 1 | 2 | 3 | 4 | 5;

export interface Morceau {
  id: string;
  titre: { fr: string; en: string };
  /** Null pour un air traditionnel. */
  compositeur: string | null;
  /** Composé pour l'application. */
  original?: boolean;
  /** Null pour une partition importée. */
  niveau: Niveau | null;
  /** Tempo de référence, en noires par minute. */
  tempo: number;
  musicXml: string;
}

const titre = (fr: string, en = fr) => ({ fr, en });

/** Classés du plus facile au plus difficile. */
export const MORCEAUX: Morceau[] = [
  {
    id: 'au-clair-de-la-lune',
    titre: titre('Au clair de la lune'),
    compositeur: null,
    niveau: 1,
    tempo: 80,
    musicXml: auClair,
  },
  {
    id: 'ode-a-la-joie',
    titre: titre('Ode à la joie', 'Ode to Joy'),
    compositeur: 'Ludwig van Beethoven',
    niveau: 1,
    tempo: 80,
    musicXml: odeALaJoie,
  },
  {
    id: 'frere-jacques',
    titre: titre('Frère Jacques'),
    compositeur: null,
    niveau: 2,
    tempo: 90,
    musicXml: frereJacques,
  },
  {
    id: 'ah-vous-dirai-je',
    titre: titre('Ah ! vous dirai-je, maman', 'Twinkle, Twinkle, Little Star'),
    compositeur: null,
    niveau: 2,
    tempo: 90,
    musicXml: ahVous,
  },
  {
    id: 'au-clair-deux-mains',
    titre: titre('Au clair de la lune, à deux mains', 'Au clair de la lune, both hands'),
    compositeur: null,
    niveau: 3,
    tempo: 70,
    musicXml: auClairDeuxMains,
  },
  {
    id: 'ah-vous-deux-mains',
    titre: titre('Ah ! vous dirai-je, à deux mains', 'Twinkle, both hands'),
    compositeur: null,
    niveau: 3,
    tempo: 70,
    musicXml: ahVousDeuxMains,
  },
  {
    id: 'ode-deux-mains',
    titre: titre('Ode à la joie, à deux mains', 'Ode to Joy, both hands'),
    compositeur: 'Ludwig van Beethoven',
    niveau: 3,
    tempo: 70,
    musicXml: odeDeuxMains,
  },
  {
    id: 'lanterne',
    titre: titre('La lanterne', 'The lantern'),
    compositeur: null,
    original: true,
    niveau: 4,
    tempo: 80,
    musicXml: lanterne,
  },
  {
    id: 'veillee',
    titre: titre('La veillée', 'By the fire'),
    compositeur: null,
    original: true,
    niveau: 4,
    tempo: 90,
    musicXml: veillee,
  },
  {
    id: 'menuet-en-sol',
    titre: titre('Menuet en Sol (début)', 'Minuet in G (opening)'),
    compositeur: 'Christian Petzold',
    niveau: 5,
    tempo: 100,
    musicXml: menuet,
  },
  {
    id: 'lettre-a-elise',
    titre: titre('La Lettre à Élise (début)', 'Für Elise (opening)'),
    compositeur: 'Ludwig van Beethoven',
    niveau: 5,
    tempo: 60,
    musicXml: lettreAElise,
  },
  {
    id: 'prelude-en-do',
    titre: titre('Prélude en Do (début simplifié)', 'Prelude in C (simplified opening)'),
    compositeur: 'Johann Sebastian Bach',
    niveau: 5,
    tempo: 60,
    musicXml: prelude,
  },
];

/**
 * Écrit les partitions de l'application au format MusicXML.
 *
 * Une note se note « hauteur durée [.] [-doigt] », par exemple « F#4q.-2 ».
 * Hauteurs en notation anglaise (C4 : do central), accords avec « + », silence
 * « R ». Durées : w ronde, h blanche, q noire, e croche, s double croche.
 * Les mesures sont séparées par « | ».
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIVISIONS = 4;
const DUREES = { w: 16, h: 8, q: 4, e: 2, s: 1 };
const TYPES = { w: 'whole', h: 'half', q: 'quarter', e: 'eighth', s: '16th' };
const CLEFS = { sol: '<sign>G</sign><line>2</line>', fa: '<sign>F</sign><line>4</line>' };

const auClair = 'C4q-1 C4q-1 C4q-1 D4q-2 | E4h-3 D4h-2 | C4q-1 E4q-3 D4q-2 D4q-2 | C4w-1';
const ode = [
  'E4q-3 E4q-3 F4q-4 G4q-5 | G4q-5 F4q-4 E4q-3 D4q-2 | C4q-1 C4q-1 D4q-2 E4q-3',
  'E4q.-3 D4e-2 D4h-2',
  'E4q-3 E4q-3 F4q-4 G4q-5 | G4q-5 F4q-4 E4q-3 D4q-2 | C4q-1 C4q-1 D4q-2 E4q-3',
  'D4q.-2 C4e-1 C4h-1',
].join(' | ');
const ahVous = [
  'C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h',
  'G4q G4q F4q F4q | E4q E4q D4h | G4q G4q F4q F4q | E4q E4q D4h',
  'C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h',
].join(' | ');
const cinqNotes = 'C4q-1 D4q-2 E4q-3 F4q-4 | G4h-5 G4h-5 | G4q-5 F4q-4 E4q-3 D4q-2 | C4w-1';

/** Demi-mesure du prélude : deux notes à la main gauche, six à la droite. */
const prelude = (mesures) => ({
  droite: mesures
    .map(([, haut]) => {
      const demi = `Re ${[...haut, ...haut].map((n) => `${n}s`).join(' ')}`;
      return `${demi} ${demi}`;
    })
    .join(' | '),
  gauche: mesures
    .map(([bas]) => {
      const demi = `${bas[0]}s ${bas[1]}s Rq.`;
      return `${demi} ${demi}`;
    })
    .join(' | '),
});

const PARTITIONS = {
  // Exercices des leçons
  'do-re-mi': {
    droite: 'C4q-1 D4q-2 E4h-3 | E4q-3 D4q-2 C4h-1 | C4q-1 C4q-1 D4q-2 D4q-2 | E4q-3 D4q-2 C4h-1',
  },
  'cinq-notes': { droite: cinqNotes },
  'cinq-notes-gauche': {
    gauche: 'C3q-5 D3q-4 E3q-3 F3q-2 | G3h-1 G3h-1 | G3q-1 F3q-2 E3q-3 D3q-4 | C3w-5',
  },
  'au-clair-de-la-lune-gauche': {
    gauche: 'C3q-5 C3q-5 C3q-5 D3q-4 | E3h-3 D3h-4 | C3q-5 E3q-3 D3q-4 D3q-4 | C3w-5',
  },
  'deux-mains-tenue': {
    droite: 'E4q F4q G4q E4q | D4q E4q F4q D4q | E4w',
    gauche: 'C3w | G3w | C3w',
  },
  'sol-majeur': {
    armure: 1,
    droite: 'G4q F#4q G4q A4q | B4h D4h | E4q F#4q G4q F#4q | G4w',
  },
  gamme: {
    droite:
      'C4q-1 D4q-2 E4q-3 F4q-1 | G4q-2 A4q-3 B4q-4 C5q-5 | C5q-5 B4q-4 A4q-3 G4q-2 | F4q-1 E4q-3 D4q-2 C4q-1',
  },

  // Morceaux
  'au-clair-de-la-lune': { droite: auClair },
  'ode-a-la-joie': { droite: ode },
  'frere-jacques': {
    droite: [
      'C4q D4q E4q C4q | C4q D4q E4q C4q | E4q F4q G4h | E4q F4q G4h',
      'G4e A4e G4e F4e E4q C4q | G4e A4e G4e F4e E4q C4q | C4q G3q C4h | C4q G3q C4h',
    ].join(' | '),
  },
  'ah-vous-dirai-je': { droite: ahVous },
  'au-clair-deux-mains': { droite: auClair, gauche: 'C3w | C3h G3h | C3h G3h | C3w' },
  'ode-deux-mains': { droite: ode, gauche: 'C3w | G3w | C3w | G3w | C3w | G3w | C3w | G3h C3h' },
  'ah-vous-deux-mains': {
    droite: 'C4q C4q G4q G4q | A4q A4q G4h | F4q F4q E4q E4q | D4q D4q C4h',
    gauche: 'C3w | F3h C3h | D3h C3h | G3h C3h',
  },
  lanterne: {
    droite: [
      'E4q A4q C5h | A4q C5q F5h | E5q C5q G4h | B4q D5q G4h',
      'E4q A4q C5h | F5q E5q C5q A4q | B4h G4h | A4w',
    ].join(' | '),
    gauche: 'A3w | F3w | C3w | G3w | A3w | F3w | G3w | A3w',
  },
  veillee: {
    mesure: [3, 4],
    droite: [
      'D4q F4e G4e A4q | A4q G4q F4q | G4q E4e F4e G4q | F4h D4q',
      'A4q C5e B4e A4q | G4q F4q E4q | F4q E4q C4q | D4h.',
    ].join(' | '),
    gauche: 'D3h. | D3h. | C3h. | D3h. | F3h. | C3h. | A2h. | D3h.',
  },
  'prelude-en-do': prelude([
    [
      ['C4', 'E4'],
      ['G4', 'C5', 'E5'],
    ],
    [
      ['C4', 'D4'],
      ['A4', 'D5', 'F5'],
    ],
    [
      ['B3', 'D4'],
      ['G4', 'D5', 'F5'],
    ],
    [
      ['C4', 'E4'],
      ['G4', 'C5', 'E5'],
    ],
  ]),
  'menuet-en-sol': {
    mesure: [3, 4],
    armure: 1,
    droite: [
      'D5q G4e A4e B4e C5e | D5q G4q G4q | E5q C5e D5e E5e F#5e | G5q G4q G4q',
      'C5q D5e C5e B4e A4e | B4q C5e B4e A4e G4e | F#4q G4e A4e B4e G4e | A4h.',
    ].join(' | '),
    gauche: 'G3h. | B3h. | C4h. | B3h. | A3h. | G3h. | D3h. | D3h.',
  },
  'lettre-a-elise': {
    mesure: [3, 8],
    levee: true,
    droite: [
      'E5s D#5s',
      'E5s D#5s E5s B4s D5s C5s | A4e Rs C4s E4s A4s | B4e Rs E4s G#4s B4s | C5e Rs E4s E5s D#5s',
      'E5s D#5s E5s B4s D5s C5s | A4e Rs C4s E4s A4s | B4e Rs E4s C5s B4s | A4q Re',
    ].join(' | '),
    gauche: [
      'Re',
      'Rq. | A2s E3s A3s Re. | E2s E3s G#3s Re. | A2s E3s A3s Re.',
      'Rq. | A2s E3s A3s Re. | E2s E3s G#3s Re. | A2s E3s A3s Re.',
    ].join(' | '),
  },
};

function lireJeton(jeton) {
  const trouve = /^([^whqes]+)([whqes])(\.?)(?:-([1-5]))?$/.exec(jeton);
  if (!trouve) throw new Error(`note illisible : ${jeton}`);
  const [, hauteurs, lettre, point, doigt] = trouve;
  return {
    hauteurs: hauteurs === 'R' ? [] : hauteurs.split('+'),
    duree: DUREES[lettre] * (point ? 1.5 : 1),
    type: TYPES[lettre],
    point: Boolean(point),
    doigt,
  };
}

/** Relie les croches et doubles croches qui se suivent dans un même temps. */
function relier(notes, temps) {
  const groupes = [];
  let instant = 0;
  for (const note of notes) {
    const case_ = Math.floor(instant / temps);
    const liable = note.duree < DIVISIONS && note.hauteurs.length > 0;
    const dernier = groupes.at(-1);
    if (liable && dernier?.case_ === case_ && dernier.fin === instant) {
      dernier.notes.push(note);
      dernier.fin += note.duree;
    } else if (liable) {
      groupes.push({ case_, notes: [note], fin: instant + note.duree });
    }
    instant += note.duree;
  }
  for (const { notes: groupe } of groupes.filter((g) => g.notes.length > 1)) {
    groupe.forEach((note, i) => {
      const place = i === 0 ? 'begin' : i === groupe.length - 1 ? 'end' : 'continue';
      const niveaux = note.type === '16th' && groupe.every((n) => n.type === '16th') ? 2 : 1;
      note.barres = Array.from(
        { length: niveaux },
        (_, n) => `<beam number="${n + 1}">${place}</beam>`,
      ).join('');
    });
  }
}

function ecrireNote({ hauteurs, duree, type, point, doigt, barres = '' }, portee, voix) {
  const commun = `<duration>${duree}</duration><voice>${voix}</voice><type>${type}</type>${
    point ? '<dot/>' : ''
  }${portee ? `<staff>${portee}</staff>` : ''}`;
  // Dans un accord, seule la première note porte la barre.
  if (hauteurs.length === 0) return `      <note><rest/>${commun}</note>`;

  return hauteurs
    .map((hauteur, i) => {
      const [, pas, alteration, octave] = /^([A-G])([#b]?)(\d)$/.exec(hauteur);
      const alter = alteration ? `<alter>${alteration === '#' ? 1 : -1}</alter>` : '';
      const doigte =
        doigt && hauteurs.length === 1
          ? `<notations><technical><fingering>${doigt}</fingering></technical></notations>`
          : '';
      return `      <note>${i > 0 ? '<chord/>' : ''}<pitch><step>${pas}</step>${alter}<octave>${octave}</octave></pitch>${commun}${i === 0 ? barres : ''}${doigte}</note>`;
    })
    .join('\n');
}

function ecrire(nom, { droite, gauche, mesure = [4, 4], armure = 0, levee = false }) {
  const [temps, unite] = mesure;
  const longueur = (temps * 4 * DIVISIONS) / unite;
  const mains = [droite, gauche]
    .filter(Boolean)
    .map((texte) => texte.split('|').map((m) => m.trim().split(/\s+/).map(lireJeton)));
  const deux = mains.length === 2;
  if (deux && mains[0].length !== mains[1].length) {
    throw new Error(`${nom} : les deux mains n'ont pas le même nombre de mesures`);
  }
  const clefs = deux
    ? `<staves>2</staves><clef number="1">${CLEFS.sol}</clef><clef number="2">${CLEFS.fa}</clef>`
    : `<clef>${droite ? CLEFS.sol : CLEFS.fa}</clef>`;

  // En 3/8 la mesure entière forme un groupe, ailleurs chaque temps.
  const groupe = unite === 8 ? longueur : DIVISIONS;
  for (const main of mains) for (const notes of main) relier(notes, groupe);

  const mesures = mains[0].map((_, i) => {
    const durees = mains.map((main) => main[i].reduce((somme, n) => somme + n.duree, 0));
    const attendue = levee && i === 0 ? durees[0] : longueur;
    if (durees.some((duree) => duree !== attendue)) {
      throw new Error(`${nom} : mesure ${i + 1} incomplète (${durees} pour ${attendue})`);
    }
    const contenu = mains.map((main, m) =>
      main[i].map((n) => ecrireNote(n, deux ? m + 1 : 0, m === 0 ? 1 : 5)).join('\n'),
    );
    const entete =
      i === 0
        ? `\n      <attributes><divisions>${DIVISIONS}</divisions><key><fifths>${armure}</fifths></key><time><beats>${temps}</beats><beat-type>${unite}</beat-type></time>${clefs}</attributes>`
        : '';
    const fin =
      i === mains[0].length - 1
        ? '\n      <barline location="right"><bar-style>light-heavy</bar-style></barline>'
        : '';
    const numero = levee ? i : i + 1;
    const implicite = levee && i === 0 ? ' implicit="yes"' : '';
    return `    <measure number="${numero}"${implicite}>${entete}
${contenu.join(`\n      <backup><duration>${attendue}</duration></backup>\n`)}${fin}
    </measure>`;
  });

  writeFileSync(
    join(import.meta.dirname, '..', 'src', 'contenu', 'partitions', `${nom}.musicxml`),
    `<?xml version="1.0" encoding="UTF-8"?>
<!-- Fichier produit par outils/partitions.mjs. -->
<score-partwise version="4.0">
  <part-list>
    <score-part id="P1"><part-name>Piano</part-name></score-part>
  </part-list>
  <part id="P1">
${mesures.join('\n')}
  </part>
</score-partwise>
`,
  );
}

for (const [nom, partition] of Object.entries(PARTITIONS)) ecrire(nom, partition);

/** Description d'une partition, commune aux convertisseurs. */
export interface Hauteur {
  /** Lettre de la note, de A à G. */
  pas: string;
  alter: number;
  octave: number;
}

export interface NoteEcrite extends Hauteur {
  lieeAvant?: boolean;
  lieeApres?: boolean;
}

export interface Evenement {
  /** Durée en doubles croches. */
  duree: number;
  /** Aucune note pour un silence. */
  notes: NoteEcrite[];
  /** Petites notes d'ornement jouées juste avant. */
  petites?: Hauteur[];
}

export interface Portee {
  cle: 'sol' | 'fa';
  mesures: Evenement[][];
}

export interface Partition {
  titre: string;
  compositeur: string | null;
  /** Nombre de dièses, ou de bémols s'il est négatif. */
  armure: number;
  mesure: [number, number];
  tempo: number;
  portees: Portee[];
}

export const DIVISIONS = 4;

/** Valeurs qui s'écrivent avec une seule figure, pointée ou non. */
export const VALEURS: Record<number, [type: string, point: boolean]> = {
  24: ['whole', true],
  16: ['whole', false],
  12: ['half', true],
  8: ['half', false],
  6: ['quarter', true],
  4: ['quarter', false],
  3: ['eighth', true],
  2: ['eighth', false],
  1: ['16th', false],
};

const CLEFS = { sol: '<sign>G</sign><line>2</line>', fa: '<sign>F</sign><line>4</line>' };

export function longueurMesure([temps, unite]: [number, number]): number {
  return (temps * 4 * DIVISIONS) / unite;
}

const echapper = (texte: string) =>
  texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const hauteur = ({ pas, alter, octave }: Hauteur) =>
  `<pitch><step>${pas}</step>${alter ? `<alter>${alter}</alter>` : ''}<octave>${octave}</octave></pitch>`;

/** Ligatures : les valeurs brèves qui se suivent dans un même temps. */
function ligatures(evenements: Evenement[], groupe: number): string[] {
  const barres = evenements.map(() => '');
  const groupes: number[][] = [];
  let instant = 0;
  let finPrecedente = -1;
  let casePrecedente = -1;

  evenements.forEach(({ duree, notes }, i) => {
    const liable = duree < DIVISIONS && notes.length > 0;
    const case_ = Math.floor(instant / groupe);
    if (liable) {
      if (finPrecedente === instant && casePrecedente === case_) groupes.at(-1)!.push(i);
      else groupes.push([i]);
      finPrecedente = instant + duree;
      casePrecedente = case_;
    }
    instant += duree;
  });

  for (const indices of groupes.filter((g) => g.length > 1)) {
    indices.forEach((i, rang) => {
      const place = rang === 0 ? 'begin' : rang === indices.length - 1 ? 'end' : 'continue';
      barres[i] = `<beam number="1">${place}</beam>`;
    });
  }
  return barres;
}

function ecrireEvenement(
  { duree, notes, petites = [] }: Evenement,
  portee: number,
  barres: string,
): string {
  const valeur = VALEURS[duree];
  if (!valeur) throw new Error(`Durée impossible à écrire : ${duree}`);
  const [type, point] = valeur;
  const staff = portee ? `<staff>${portee}</staff>` : '';
  const voix = portee === 2 ? 5 : 1;
  const fin = `<type>${type}</type>${point ? '<dot/>' : ''}${staff}`;

  const ornements = petites.map(
    (note) =>
      `<note><grace slash="yes"/>${hauteur(note)}<voice>${voix}</voice><type>eighth</type>${staff}</note>`,
  );
  if (notes.length === 0) {
    return `<note><rest/><duration>${duree}</duration><voice>${voix}</voice>${fin}</note>`;
  }
  const corps = notes.map((note, i) => {
    const liens = [note.lieeAvant && 'stop', note.lieeApres && 'start'].filter(Boolean);
    const tie = liens.map((l) => `<tie type="${l}"/>`).join('');
    const arcs = liens.map((l) => `<tied type="${l}"/>`).join('');
    return `<note>${i ? '<chord/>' : ''}${hauteur(note)}<duration>${duree}</duration>${tie}<voice>${voix}</voice>${fin}${i ? '' : barres}${arcs ? `<notations>${arcs}</notations>` : ''}</note>`;
  });
  return [...ornements, ...corps].join('');
}

/** Écrit la partition au format MusicXML, sur une ou deux portées. */
export function ecrireMusicXml(partition: Partition): string {
  const { titre, compositeur, armure, mesure, tempo, portees } = partition;
  const longueur = longueurMesure(mesure);
  const groupe = mesure[1] === 8 ? DIVISIONS * 1.5 : DIVISIONS;
  const deux = portees.length === 2;
  const clefs = deux
    ? `<staves>2</staves>${portees.map((p, i) => `<clef number="${i + 1}">${CLEFS[p.cle]}</clef>`).join('')}`
    : `<clef>${CLEFS[portees[0].cle]}</clef>`;

  const nombre = Math.max(...portees.map((p) => p.mesures.length));
  const durees = (i: number) =>
    portees.map((p) => (p.mesures[i] ?? []).reduce((somme, e) => somme + e.duree, 0));
  const levee = durees(0).every((d) => d > 0 && d < longueur);

  const mesures = Array.from({ length: nombre }, (_, i) => {
    const contenu = portees.map((portee, rang) => {
      const evenements = portee.mesures[i] ?? [];
      const barres = ligatures(evenements, groupe);
      return evenements.map((e, k) => ecrireEvenement(e, deux ? rang + 1 : 0, barres[k])).join('');
    });
    const entete =
      i === 0
        ? `<attributes><divisions>${DIVISIONS}</divisions><key><fifths>${armure}</fifths></key><time><beats>${mesure[0]}</beats><beat-type>${mesure[1]}</beat-type></time>${clefs}</attributes><sound tempo="${tempo}"/>`
        : '';
    const retour = `<backup><duration>${durees(i)[0]}</duration></backup>`;
    const barre =
      i === nombre - 1
        ? '<barline location="right"><bar-style>light-heavy</bar-style></barline>'
        : '';
    const numero = levee ? i : i + 1;
    const implicite = levee && i === 0 ? ' implicit="yes"' : '';
    return `<measure number="${numero}"${implicite}>${entete}${contenu.join(deux ? retour : '')}${barre}</measure>`;
  });

  const auteur = compositeur
    ? `<identification><creator type="composer">${echapper(compositeur)}</creator></identification>`
    : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
<work><work-title>${echapper(titre)}</work-title></work>${auteur}
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1">
${mesures.join('\n')}
</part>
</score-partwise>
`;
}

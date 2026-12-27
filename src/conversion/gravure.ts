/*
 * Relit une partition gravée à partir de ses symboles et de ses traits, tels
 * que MuseScore les dessine dans un PDF (police musicale au standard SMuFL).
 * Les ordonnées montent, comme dans un PDF.
 */
import {
  ecrireMusicXml,
  longueurMesure,
  VALEURS,
  type Evenement,
  type NoteEcrite,
  type Portee,
} from './ecrireMusicXml';

export type Point = [x: number, y: number];

export interface Glyphe {
  code: number;
  x: number;
  y: number;
  taille: number;
}

/** Segment tracé : ligne de portée, hampe, barre de mesure... */
export interface Trait {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** Surface pleine : ligature si ses bords sont droits, liaison s'ils sont courbes. */
export interface Forme {
  points: Point[];
  courbe: boolean;
}

export interface Texte {
  texte: string;
  x: number;
  y: number;
  taille: number;
}

export interface PageGravee {
  largeur: number;
  glyphes: Glyphe[];
  traits: Trait[];
  formes: Forme[];
  textes: Texte[];
}

export interface Lecture {
  musicXml: string;
  titre: string;
  /** Numéros des mesures dont les durées ne tombent pas juste. */
  aVerifier: number[];
}

interface Lignes {
  bas: number;
  haut: number;
  interligne: number;
  gauche: number;
  droite: number;
}

const TETES = new Set([0xe0a0, 0xe0a2, 0xe0a3, 0xe0a4]);
const SILENCES: Record<number, number> = {
  0xe4e4: 8,
  0xe4e5: 4,
  0xe4e6: 2,
  0xe4e7: 1,
  0xe4e8: 1,
};
const PAUSE = 0xe4e3;
const CROCHETS: Record<number, number> = {
  0xe240: 1,
  0xe241: 1,
  0xe242: 2,
  0xe243: 2,
  0xe244: 3,
  0xe245: 3,
};
const ALTERATIONS: Record<number, number> = {
  0xe260: -1,
  0xe261: 0,
  0xe262: 1,
  0xe263: 2,
  0xe264: -2,
};
/** Degré (octave × 7 + rang de la note) posé sur la ligne du bas, selon la clé. */
const CLES: Record<number, { degre: number; cle: 'sol' | 'fa' }> = {
  0xe050: { degre: 30, cle: 'sol' },
  0xe052: { degre: 23, cle: 'sol' },
  0xe053: { degre: 37, cle: 'sol' },
  0xe07a: { degre: 30, cle: 'sol' },
  0xe062: { degre: 18, cle: 'fa' },
  0xe064: { degre: 11, cle: 'fa' },
  0xe065: { degre: 25, cle: 'fa' },
  0xe07c: { degre: 18, cle: 'fa' },
};
const LETTRES = 'CDEFGAB';
const ORDRE_DIESES = 'FCGDAEB';
const ORDRE_BEMOLS = 'BEADGCF';
const lettre = (degre: number) => LETTRES[((degre % 7) + 7) % 7];

/* MuseScore 2 numérote sa police autrement : voici la correspondance avec SMuFL. */
const ANCIENS_CODES: Record<number, number> = {
  0xe12a: 0xe0a0,
  0xe12b: 0xe0a2,
  0xe12c: 0xe0a3,
  0xe12d: 0xe0a4,
  0xe127: 0xe1e7,
  0xe106: 0xe4e2,
  0xe100: 0xe4e3,
  0xe101: 0xe4e4,
  0xe107: 0xe4e5,
  0xe109: 0xe4e6,
  0xe10a: 0xe4e7,
  0xe10b: 0xe4e8,
  0xe190: 0xe240,
  0xe194: 0xe241,
  0xe191: 0xe242,
  0xe197: 0xe243,
  0xe192: 0xe244,
  0xe198: 0xe245,
  0xe113: 0xe261,
  0xe10e: 0xe262,
  0xe114: 0xe260,
  0xe11c: 0xe263,
  0xe11a: 0xe264,
  0xe19e: 0xe050,
  0xe1d8: 0xe053,
  0xe1d7: 0xe052,
  0xe19c: 0xe062,
  0xe1dc: 0xe065,
  0xe1db: 0xe064,
  0xe19a: 0xe05c,
  0xe09a: 0xe08a,
  0xe09b: 0xe08b,
};

/** Ramène les symboles d'un PDF de MuseScore 2 à leur numérotation actuelle. */
function moderniser(pages: PageGravee[]): PageGravee[] {
  const codes = new Set(pages.flatMap((p) => p.glyphes.map((g) => g.code)));
  const actuel = [...TETES].some((code) => codes.has(code));
  if (actuel || ![0xe12b, 0xe12c, 0xe12d].some((code) => codes.has(code))) return pages;

  const taille = pages.flatMap((p) => p.glyphes).find((g) => g.code === 0xe12d)?.taille ?? 0;
  return pages.map((page) => {
    // Les chiffres de la mesure sont écrits comme du texte, à la taille de la musique.
    const chiffres = page.textes.filter(
      (t) => /^\d+$/.test(t.texte) && Math.abs(t.taille - taille) < taille * 0.05,
    );
    return {
      ...page,
      textes: page.textes.filter((t) => !chiffres.includes(t)),
      glyphes: [
        ...page.glyphes.map((g) => ({ ...g, code: ANCIENS_CODES[g.code] ?? g.code })),
        ...chiffres.flatMap(({ texte, x, y }) =>
          [...texte].map((c, i) => ({
            code: 0xe080 + Number(c),
            x: x + (i * taille) / 3,
            y,
            taille,
          })),
        ),
      ],
    };
  });
}

/** Cinq traits horizontaux également espacés forment une portée. */
function trouverPortees({ traits, largeur }: PageGravee): Lignes[] {
  const rangees = new Map<number, { y: number; longueur: number; g: number; d: number }>();
  for (const { x1, y1, x2, y2 } of traits) {
    if (Math.abs(y1 - y2) > 0.01 || Math.abs(x2 - x1) < largeur * 0.03) continue;
    const cle = Math.round(y1 * 4);
    const rangee = rangees.get(cle) ?? { y: y1, longueur: 0, g: Infinity, d: -Infinity };
    rangee.longueur += Math.abs(x2 - x1);
    rangee.g = Math.min(rangee.g, x1, x2);
    rangee.d = Math.max(rangee.d, x1, x2);
    rangees.set(cle, rangee);
  }

  const lignes = [...rangees.values()]
    .filter((r) => r.longueur >= largeur * 0.12)
    .sort((a, b) => b.y - a.y);
  const portees: Lignes[] = [];
  for (let i = 0; i + 4 < lignes.length;) {
    const cinq = lignes.slice(i, i + 5);
    const interligne = (cinq[0].y - cinq[4].y) / 4;
    const reguliere =
      interligne < largeur * 0.03 &&
      cinq.slice(1).every((l, k) => Math.abs(cinq[k].y - l.y - interligne) < interligne * 0.15);
    if (!reguliere) {
      i++;
      continue;
    }
    portees.push({
      haut: cinq[0].y,
      bas: cinq[4].y,
      interligne,
      gauche: Math.min(...cinq.map((l) => l.g)),
      droite: Math.max(...cinq.map((l) => l.d)),
    });
    i += 5;
  }
  return portees;
}

interface Systeme {
  portees: Lignes[];
  barres: number[];
}

/** La hampe touche un des deux côtés de sa tête de note. */
function porte(hampe: Trait, tete: Glyphe, interligne: number, largeur: number): boolean {
  return (
    (Math.abs(hampe.x1 - tete.x) < interligne * 0.25 ||
      Math.abs(hampe.x1 - tete.x - largeur) < interligne * 0.25) &&
    Math.min(hampe.y1, hampe.y2) - interligne * 0.4 <= tete.y &&
    Math.max(hampe.y1, hampe.y2) + interligne * 0.4 >= tete.y
  );
}

const largeurTete = (tete: Glyphe, interligne: number, tailleNormale: number) =>
  (1.19 * interligne * tete.taille) / tailleNormale;

/** Les barres de mesure vont d'un bord de portée à l'autre ; elles réunissent les systèmes. */
function trouverSystemes(page: PageGravee, portees: Lignes[], tailleNormale: number) {
  const tetes = page.glyphes.filter((g) => TETES.has(g.code));
  const barres: { x: number; premiere: number; derniere: number }[] = [];
  const hampes: Trait[] = [];
  for (const trait of page.traits) {
    if (Math.abs(trait.x1 - trait.x2) > 0.01) continue;
    const haut = Math.max(trait.y1, trait.y2);
    const bas = Math.min(trait.y1, trait.y2);
    const premiere = portees.findIndex((p) => Math.abs(haut - p.haut) < p.interligne * 0.3);
    const derniere = portees.findIndex((p) => Math.abs(bas - p.bas) < p.interligne * 0.3);
    // Une hampe peut avoir la hauteur d'une portée : sa tête de note la trahit.
    const estBarre =
      premiere >= 0 &&
      derniere >= premiere &&
      !tetes.some((tete) => {
        const { interligne } = portees[premiere];
        return porte(trait, tete, interligne, largeurTete(tete, interligne, tailleNormale));
      });
    if (estBarre) barres.push({ x: trait.x1, premiere, derniere });
    else hampes.push(trait);
  }

  const systemes: Systeme[] = [];
  for (let i = 0; i < portees.length;) {
    let fin = i;
    for (let k = i; k <= fin; k++) {
      for (const b of barres)
        if (b.premiere <= k && b.derniere >= k) fin = Math.max(fin, b.derniere);
    }
    const siennes = portees.slice(i, fin + 1);
    const { interligne, gauche } = siennes[0];
    const xs = barres
      .filter((b) => b.premiere >= i && b.derniere <= fin && b.x > gauche + 2 * interligne)
      .map((b) => b.x)
      .sort((a, b) => a - b);
    // Les barres doubles, ou finales, ne ferment qu'une mesure.
    systemes.push({
      portees: siennes,
      barres: xs.filter((x, k) => k === xs.length - 1 || xs[k + 1] - x > 2 * interligne),
    });
    i = fin + 1;
  }
  return { systemes, hampes };
}

/** La portée d'un symbole : la plus proche, sauf si des lignes supplémentaires disent autre chose. */
function porteeDe(portees: Lignes[], traits: Trait[], x: number, y: number): number {
  const ecart = (p: Lignes) => (y > p.haut ? y - p.haut : y < p.bas ? p.bas - y : 0);
  const rangs = portees.map((_, i) => i).sort((a, b) => ecart(portees[a]) - ecart(portees[b]));
  const [proche, autre] = rangs;
  if (autre === undefined || ecart(portees[proche]) < portees[proche].interligne * 1.2)
    return proche;

  const reliee = rangs.slice(0, 2).find((i) => {
    const p = portees[i];
    const ligne = y > p.haut ? p.haut + p.interligne : p.bas - p.interligne;
    return traits.some(
      (t) =>
        Math.abs(t.y1 - ligne) < p.interligne * 0.2 &&
        Math.abs(t.y2 - ligne) < p.interligne * 0.2 &&
        Math.abs(t.x2 - t.x1) < p.interligne * 4 &&
        Math.min(t.x1, t.x2) < x + p.interligne &&
        Math.max(t.x1, t.x2) > x,
    );
  });
  return reliee ?? proche;
}

interface Tete {
  x: number;
  y: number;
  code: number;
  petite: boolean;
  largeur: number;
  hampe: Trait | null;
  degre: number;
  alter: number;
  explicite?: boolean;
  lieeAvant?: Tete;
  lieeApres?: boolean;
}

interface Pose {
  x: number;
  duree: number;
  tetes: Tete[];
  petites: Tete[];
  pause?: boolean;
}

/** Une portée d'un système, avec ce qui est posé dessus. */
interface Ligne {
  lignes: Lignes;
  glyphes: Glyphe[];
  cles: { x: number; degre: number; cle: 'sol' | 'fa' }[];
  armure: { x: number; lettre: string; alter: number }[];
  poses: Pose[];
  barres: number[];
}

const mesureDe = (barres: number[], x: number) =>
  Math.min(barres.filter((b) => b < x - 1).length, Math.max(barres.length - 1, 0));

function lireLigne(ligne: Ligne, page: PageGravee, hampes: Trait[], tailleNormale: number): void {
  const { lignes, glyphes, barres } = ligne;
  const { interligne, bas } = lignes;
  const pas = interligne / 2;
  const position = (y: number) => Math.round((y - bas) / pas);

  ligne.cles = glyphes
    .filter((g) => CLES[g.code])
    .map((g) => ({ x: g.x, ...CLES[g.code] }))
    .sort((a, b) => a.x - b.x);
  const degreBas = (x: number) =>
    (ligne.cles.filter((c) => c.x < x).at(-1) ?? ligne.cles[0])?.degre ?? 30;

  const tetes: Tete[] = glyphes
    .filter((g) => TETES.has(g.code))
    .map((g) => {
      const petite = g.taille < tailleNormale * 0.8;
      const largeur = largeurTete(g, interligne, tailleNormale);
      const hampe = hampes.find((t) => porte(t, g, interligne, largeur)) ?? null;
      return { x: g.x, y: g.y, code: g.code, petite, largeur, hampe, degre: 0, alter: 0 };
    });
  for (const tete of tetes) tete.degre = degreBas(tete.x) + position(tete.y);
  tetes.sort((a, b) => a.x - b.x);

  // Altérations : celles de l'armure suivent la clé dans l'ordre des quintes.
  const alterations = glyphes.filter((g) => g.code in ALTERATIONS).sort((a, b) => a.x - b.x);
  const cible = (g: Glyphe) =>
    tetes.find((t) => t.x > g.x && t.x - g.x < interligne * 3.5 && position(t.y) === position(g.y));
  const dansArmure = new Set<Glyphe>();
  const debut = ligne.cles[0]?.x ?? lignes.gauche;
  let precedente = debut + interligne * 3.9;
  for (const g of alterations) {
    const ordre = ALTERATIONS[g.code] === 1 ? ORDRE_DIESES : ORDRE_BEMOLS;
    const note = cible(g);
    if (
      Math.abs(ALTERATIONS[g.code]) !== 1 ||
      g.x - precedente > interligne * 1.6 ||
      lettre(degreBas(g.x) + position(g.y)) !== ordre[dansArmure.size] ||
      (note && note.x - g.x < interligne * 2)
    )
      continue;
    dansArmure.add(g);
    precedente = g.x;
  }
  ligne.armure = [];
  for (const g of alterations) {
    const note = dansArmure.has(g) ? undefined : cible(g);
    if (note) {
      note.alter = ALTERATIONS[g.code];
      note.explicite = true;
    } else {
      const nom = lettre(degreBas(g.x) + position(g.y));
      ligne.armure.push({ x: g.x, lettre: nom, alter: ALTERATIONS[g.code] });
    }
  }
  for (const tete of tetes) {
    if (tete.explicite) continue;
    const memeMesure = [...tetes]
      .reverse()
      .find(
        (t) =>
          t.explicite &&
          t.degre === tete.degre &&
          t.petite === tete.petite &&
          t.x < tete.x &&
          mesureDe(barres, t.x) === mesureDe(barres, tete.x),
      );
    const armure = ligne.armure.filter((a) => a.x < tete.x && a.lettre === lettre(tete.degre));
    tete.alter = memeMesure?.alter ?? armure.at(-1)?.alter ?? 0;
  }

  // Ligatures et crochets donnent la valeur des notes noires.
  const ligatures = page.formes.filter((f) => !f.courbe);
  const barresLiant = (hampe: Trait, bout: number) => {
    const bas_ = Math.min(hampe.y1, hampe.y2) - interligne * 0.6;
    const haut = Math.max(hampe.y1, hampe.y2) + interligne * 0.6;
    const hauteurs: number[] = [];
    for (const { points } of ligatures) {
      const xs = points.map((p) => p[0]);
      const gauche = Math.min(...xs);
      const droite = Math.max(...xs);
      if (droite - gauche < interligne * 0.8) continue;
      if (hampe.x1 < gauche - 0.6 || hampe.x1 > droite + 0.6) continue;
      const milieu = (x: number) => {
        const ys = points.filter((p) => Math.abs(p[0] - x) < 0.1).map((p) => p[1]);
        return (Math.min(...ys) + Math.max(...ys)) / 2;
      };
      const part = (hampe.x1 - gauche) / (droite - gauche);
      const y = milieu(gauche) + (milieu(droite) - milieu(gauche)) * part;
      if (y < bas_ || y > haut || Math.abs(y - bout) > interligne * 2) continue;
      if (hauteurs.every((h) => Math.abs(h - y) > interligne * 0.4)) hauteurs.push(y);
    }
    return hauteurs.length;
  };

  const points = glyphes.filter((g) => g.code === 0xe1e7);
  const pointee = (x: number, y: number) =>
    points.some(
      (p) => p.x > x && p.x - x < interligne * 2.8 && Math.abs(p.y - y) <= pas + interligne * 0.1,
    );

  const poses: Pose[] = [];
  for (const tete of tetes.filter((t) => !t.petite)) {
    const accord = poses.find((p) =>
      tete.hampe ? p.tetes[0]?.hampe === tete.hampe : Math.abs(p.x - tete.x) < interligne * 0.6,
    );
    if (accord) {
      accord.tetes.push(tete);
      continue;
    }
    let duree = tete.code === 0xe0a0 ? 32 : tete.code === 0xe0a2 ? 16 : 8;
    if (tete.code === 0xe0a4) {
      let crochets = 0;
      const { hampe } = tete;
      if (hampe) {
        const [a, b] = [hampe.y1, hampe.y2].sort((m, n) => m - n);
        const bout = b - tete.y > tete.y - a ? b : a;
        const crochet = glyphes.find(
          (g) =>
            CROCHETS[g.code] &&
            Math.abs(g.x - hampe.x1) < interligne * 0.3 &&
            Math.abs(g.y - bout) < interligne * 1.8,
        );
        crochets = barresLiant(hampe, bout) || (crochet ? CROCHETS[crochet.code] : 0);
      }
      duree = 4 / 2 ** crochets;
    }
    if (pointee(tete.x, tete.y)) duree *= 1.5;
    poses.push({ x: tete.x, duree: Math.max(1, Math.round(duree)), tetes: [tete], petites: [] });
  }

  for (const g of glyphes) {
    if (g.code === PAUSE) poses.push({ x: g.x, duree: 0, tetes: [], petites: [], pause: true });
    const base = SILENCES[g.code];
    if (!base) continue;
    const duree = Math.max(1, Math.round(base * (pointee(g.x, g.y) ? 1.5 : 1)));
    poses.push({ x: g.x, duree, tetes: [], petites: [] });
  }
  poses.sort((a, b) => a.x - b.x);

  for (const petite of tetes.filter((t) => t.petite)) {
    poses.find((p) => p.x > petite.x && p.tetes.length > 0)?.petites.push(petite);
  }
  ligne.poses = poses;
}

/** Relie les notes de même hauteur qu'un arc rattache : ce sont des liaisons de durée. */
function lier(systemes: Ligne[][], page: PageGravee): void {
  const arcs = page.formes.filter((f) => f.courbe && f.points.length >= 2);
  for (const { points } of arcs) {
    const [gauche, droite] = [points[0], points[1]].sort((a, b) => a[0] - b[0]);
    const y = (gauche[1] + droite[1]) / 2;
    let meilleur: { s: number; rang: number; ecart: number } | null = null;
    for (const [s, lignes] of systemes.entries()) {
      for (const [rang, { lignes: l }] of lignes.entries()) {
        const ecart = Math.abs(y - (l.haut + l.bas) / 2);
        if (ecart < l.interligne * 9 && (!meilleur || ecart < meilleur.ecart))
          meilleur = { s, rang, ecart };
      }
    }
    if (!meilleur) continue;
    const { s, rang } = meilleur;
    const ligne = systemes[s][rang];
    const { interligne } = ligne.lignes;
    const jouees = ligne.poses.filter((p) => p.tetes.length > 0);
    const pres = ([x, hauteur]: Point) =>
      jouees.flatMap((pose, i) =>
        pose.tetes
          .filter(
            (t) =>
              Math.abs(t.x + t.largeur / 2 - x) < interligne * 1.3 &&
              Math.abs(t.y - hauteur) < interligne * 1.5,
          )
          .map((tete) => ({ tete, i, ecart: Math.abs(tete.y - hauteur) })),
      );

    const debuts = pres(gauche).sort((a, b) => a.ecart - b.ecart);
    const fins = pres(droite);
    const paire = debuts
      .flatMap((a) => fins.map((b) => ({ a, b })))
      .find(({ a, b }) => b.i === a.i + 1 && a.tete.degre === b.tete.degre);
    if (paire) {
      paire.a.tete.lieeApres = true;
      paire.b.tete.lieeAvant = paire.a.tete;
    } else if (debuts[0] && fins.length === 0) {
      // L'arc sort de la ligne : la note d'arrivée ouvre le système suivant.
      const derniere = ligne.barres.at(-1) ?? ligne.lignes.droite;
      const depart = debuts[0];
      if (droite[0] < derniere - interligne * 3 || depart.i !== jouees.length - 1) continue;
      const suite = systemes[s + 1]?.[rang]?.poses.find((p) => p.tetes.length > 0);
      const arrivee = suite?.tetes.find((t) => t.degre === depart.tete.degre);
      if (!arrivee) continue;
      depart.tete.lieeApres = true;
      arrivee.lieeAvant = depart.tete;
    }
  }
}

function chiffrage(glyphes: Glyphe[], { haut, bas }: Lignes): [number, number] | null {
  if (glyphes.some((g) => g.code === 0xe08a)) return [4, 4];
  if (glyphes.some((g) => g.code === 0xe08b)) return [2, 2];
  const chiffres = glyphes
    .filter((g) => g.code >= 0xe080 && g.code <= 0xe089)
    .sort((a, b) => a.x - b.x);
  const nombre = (dessus: boolean) =>
    Number(
      chiffres
        .filter((g) => g.y > (haut + bas) / 2 === dessus)
        .map((g) => g.code - 0xe080)
        .join(''),
    );
  const [temps, unite] = [nombre(true), nombre(false)];
  return temps > 0 && unite > 0 ? [temps, unite] : null;
}

/** Le texte le plus grand au-dessus de la première portée, tempo mis à part. */
function titreDe(page: PageGravee): string {
  const sommet = Math.max(...trouverPortees(page).map((p) => p.haut));
  const textes = page.textes.filter(
    (t) => t.y > sommet && /\p{L}/u.test(t.texte) && !t.texte.includes('='),
  );
  const grand = Math.max(0, ...textes.map((t) => t.taille));
  return textes
    .filter((t) => t.taille > grand - 0.1)
    .sort((a, b) => b.y - a.y || a.x - b.x)
    .map((t) => t.texte.trim())
    .join(' ')
    .trim();
}

function tempoDe(textes: Texte[]): number {
  const lignes = new Map<number, Texte[]>();
  for (const texte of textes) {
    const cle = Math.round(texte.y / 4);
    lignes.set(cle, [...(lignes.get(cle) ?? []), texte]);
  }
  for (const ligne of lignes.values()) {
    const contenu = ligne
      .sort((a, b) => a.x - b.x)
      .map((t) => t.texte)
      .join(' ')
      // Les chiffres d'un nombre sont parfois dessinés un par un.
      .replace(/(?<=\d) (?=\d)/g, '');
    const tempo = Number(/=\s*(\d{2,3})/.exec(contenu)?.[1]);
    if (tempo) return tempo;
  }
  return 100;
}

export function lireGravure(gravees: PageGravee[], nomParDefaut: string): Lecture {
  const pages = moderniser(gravees);
  const tailles = pages.flatMap((p) => p.glyphes.filter((g) => TETES.has(g.code)));
  if (tailles.length === 0) throw new Error('Aucun symbole musical reconnu');
  const triees = tailles.map((g) => g.taille).sort((a, b) => a - b);
  const tailleNormale = triees[Math.floor(triees.length / 2)];

  const systemes: Ligne[][] = [];
  for (const page of pages) {
    const portees = trouverPortees(page);
    if (portees.length === 0) continue;
    const trouves = trouverSystemes(page, portees, tailleNormale);
    const lignes = portees.map((l): Ligne => {
      const barres = trouves.systemes.find((s) => s.portees.includes(l))!.barres;
      return { lignes: l, glyphes: [], cles: [], armure: [], poses: [], barres };
    });
    for (const g of page.glyphes) lignes[porteeDe(portees, page.traits, g.x, g.y)].glyphes.push(g);
    for (const ligne of lignes) lireLigne(ligne, page, trouves.hampes, tailleNormale);

    const groupes = trouves.systemes.map((s) => s.portees.map((p) => lignes[portees.indexOf(p)]));
    lier(groupes, page);
    systemes.push(...groupes);
  }
  if (systemes.length === 0) throw new Error('Aucune portée reconnue');

  const nombrePortees = Math.max(...systemes.map((s) => s.length));
  if (nombrePortees > 2) throw new Error('Seules les partitions pour piano sont lues');

  const premiere = systemes[0];
  const mesure = chiffrage(premiere[0].glyphes, premiere[0].lignes) ?? [4, 4];
  const portees: Portee[] = Array.from({ length: nombrePortees }, (_, rang) => ({
    cle: premiere[rang]?.cles[0]?.cle ?? (rang ? 'fa' : 'sol'),
    mesures: [],
  }));

  // Une liaison garde l'altération de la note de départ.
  const ecrite = (t: Tete): NoteEcrite => {
    const origine = t.lieeAvant && !t.explicite ? ecrite(t.lieeAvant).alter : t.alter;
    return {
      pas: lettre(t.degre),
      alter: origine,
      octave: Math.floor(t.degre / 7),
      lieeAvant: Boolean(t.lieeAvant),
      lieeApres: Boolean(t.lieeApres),
    };
  };

  const aVerifier: number[] = [];
  const sommes: number[] = [];
  let longueur = longueurMesure(mesure);
  let numero = 0;
  for (const systeme of systemes) {
    const nombre = Math.max(1, systeme[0].barres.length);
    for (let m = 0; m < nombre; m++, numero++) {
      let juste = true;
      let somme = 0;
      for (let rang = 0; rang < nombrePortees; rang++) {
        const ligne = systeme[rang];
        const poses = ligne?.poses.filter((p) => mesureDe(ligne.barres, p.x) === m) ?? [];
        if (ligne) {
          const ici = ligne.glyphes.filter((g) => mesureDe(ligne.barres, g.x) === m);
          const nouveau = chiffrage(ici, ligne.lignes);
          if (nouveau) longueur = longueurMesure(nouveau);
          // Les triolets ne sont pas encore lus.
          if (ici.some((g) => g.code >= 0xe880 && g.code <= 0xe889)) juste = false;
        }
        const evenements: Evenement[] = poses.map((pose) => ({
          duree: pose.pause ? longueur : pose.duree,
          notes: pose.tetes.sort((a, b) => a.degre - b.degre).map(ecrite),
          petites: pose.petites.map(ecrite),
        }));
        if (evenements.length === 0) evenements.push({ duree: longueur, notes: [] });
        const total = evenements.reduce((s, e) => s + e.duree, 0);
        if (total !== longueur || evenements.some((e) => !VALEURS[e.duree])) juste = false;
        somme = Math.max(somme, total);
        portees[rang].mesures.push(
          evenements.map((e) => (VALEURS[e.duree] ? e : { ...e, duree: 4 })),
        );
      }
      sommes.push(somme);
      if (!juste) aVerifier.push(numero + 1);
    }
  }

  // Une levée, et la dernière mesure qui la complète, sont normales.
  const levee = sommes[0] < longueurMesure(mesure);
  const normales = levee ? [1, ...(sommes[0] + sommes.at(-1)! === longueur ? [numero] : [])] : [];

  const armure = premiere[0].armure.reduce((n, a) => n + Math.sign(a.alter), 0);
  const titre = titreDe(pages[0]) || nomParDefaut;
  const musicXml = ecrireMusicXml({
    titre,
    compositeur: null,
    armure: Math.max(-7, Math.min(7, armure)),
    mesure,
    tempo: tempoDe(pages[0].textes),
    portees,
  });
  return {
    musicXml,
    titre,
    aVerifier: aVerifier.filter((n) => !normales.includes(n)).map((n) => (levee ? n - 1 : n)),
  };
}

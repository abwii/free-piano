/* Sort d'un PDF les symboles, traits et textes de chaque page, avec leur position. */
import type * as PdfJs from 'pdfjs-dist';
import type { Forme, PageGravee, Point } from './gravure';

type Matrice = [number, number, number, number, number, number];

const IDENTITE: Matrice = [1, 0, 0, 1, 0, 0];
const PAGES_MAXIMUM = 30;

/** Applique `a` puis `b`. */
function composer(a: ArrayLike<number>, b: Matrice): Matrice {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4],
    a[4] * b[1] + a[5] * b[3] + b[5],
  ];
}

const appliquer = (m: Matrice, x: number, y: number): Point => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5],
];

interface Lettre {
  unicode: string;
  width: number;
  isSpace: boolean;
}

/** Découpe un chemin en morceaux, avec leurs sommets et leur nature. */
function morceauxDe(donnees: ArrayLike<number>, matrice: Matrice): Forme[] {
  const morceaux: Forme[] = [];
  let i = 0;
  const point = (): Point => appliquer(matrice, donnees[i++], donnees[i++]);
  while (i < donnees.length) {
    const code = donnees[i++];
    if (code === 0) morceaux.push({ points: [point()], courbe: false });
    else if (code === 1) morceaux.at(-1)?.points.push(point());
    else if (code === 2 || code === 3) {
      // Seule l'arrivée d'une courbe nous intéresse.
      i += code === 2 ? 4 : 2;
      const dernier = morceaux.at(-1);
      dernier?.points.push(point());
      if (dernier) dernier.courbe = true;
    }
  }
  return morceaux;
}

function lirePage(
  pdfjs: typeof PdfJs,
  liste: { fnArray: number[]; argsArray: unknown[] },
  largeur: number,
): PageGravee {
  const { OPS } = pdfjs;
  const page: PageGravee = { largeur, glyphes: [], traits: [], formes: [], textes: [] };
  const pile: Matrice[] = [];
  let matrice = IDENTITE;
  let texte = IDENTITE;
  let ligne = IDENTITE;
  let taille = 0;
  let espacement = 0;
  let espaceMots = 0;
  const traces = new Set<number>([OPS.stroke, OPS.closeStroke]);
  const remplis = new Set<number>([OPS.fill, OPS.eoFill, OPS.fillStroke, OPS.eoFillStroke]);

  liste.fnArray.forEach((operation, i) => {
    const args = liste.argsArray[i] as never[];
    if (operation === OPS.save) pile.push(matrice);
    else if (operation === OPS.restore) matrice = pile.pop() ?? IDENTITE;
    else if (operation === OPS.transform) matrice = composer(args, matrice);
    else if (operation === OPS.paintFormXObjectBegin) {
      pile.push(matrice);
      if (args[0]) matrice = composer(args[0], matrice);
    } else if (operation === OPS.paintFormXObjectEnd) matrice = pile.pop() ?? IDENTITE;
    else if (operation === OPS.beginText) texte = ligne = IDENTITE;
    else if (operation === OPS.setTextMatrix) {
      const valeurs = (args.length === 6 ? args : args[0]) as ArrayLike<number>;
      texte = ligne = composer(valeurs, IDENTITE);
    } else if (operation === OPS.moveText || operation === OPS.setLeadingMoveText) {
      texte = ligne = composer([1, 0, 0, 1, args[0], args[1]], ligne);
    } else if (operation === OPS.setFont) taille = args[1];
    else if (operation === OPS.setCharSpacing) espacement = args[0];
    else if (operation === OPS.setWordSpacing) espaceMots = args[0];
    else if (operation === OPS.showText) {
      const complete = composer(texte, matrice);
      const grandeur = Math.hypot(complete[0], complete[1]) * Math.abs(taille);
      let avance = 0;
      let contenu = '';
      for (const lettre of args[0] as (Lettre | number)[]) {
        if (typeof lettre === 'number') {
          avance -= (lettre * taille) / 1000;
          if (lettre < -200) contenu += ' ';
          continue;
        }
        const code = lettre.unicode.codePointAt(0) ?? 0;
        const [x, y] = appliquer(complete, avance, 0);
        // La police musicale occupe la zone à usage privé d'Unicode.
        if (code >= 0xe000 && code <= 0xf8ff) page.glyphes.push({ code, x, y, taille: grandeur });
        else contenu += lettre.unicode;
        avance += (lettre.width * taille) / 1000 + espacement + (lettre.isSpace ? espaceMots : 0);
      }
      if (contenu.trim()) {
        const [x, y] = appliquer(complete, 0, 0);
        page.textes.push({ texte: contenu, x, y, taille: grandeur });
      }
      texte = composer([1, 0, 0, 1, avance, 0], texte);
    } else if (operation === OPS.constructPath) {
      const [peinture, [donnees]] = args as unknown as [number, [ArrayLike<number> | null]];
      if (!donnees) return;
      for (const morceau of morceauxDe(donnees, matrice)) {
        const [a, b] = morceau.points;
        if (traces.has(peinture) && !morceau.courbe && morceau.points.length === 2) {
          page.traits.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
        } else if (remplis.has(peinture)) page.formes.push(morceau);
      }
    }
  });
  return page;
}

export async function extrairePages(
  pdfjs: typeof PdfJs,
  octets: Uint8Array,
): Promise<PageGravee[]> {
  // pdf.js s'approprie le tableau reçu : on lui en donne une copie.
  const document = await pdfjs.getDocument({ data: octets.slice() }).promise;
  try {
    const pages: PageGravee[] = [];
    for (let numero = 1; numero <= Math.min(document.numPages, PAGES_MAXIMUM); numero++) {
      const page = await document.getPage(numero);
      const [gauche, , droite] = page.view;
      pages.push(lirePage(pdfjs, await page.getOperatorList(), droite - gauche));
    }
    return pages;
  } finally {
    await document.loadingTask.destroy();
  }
}

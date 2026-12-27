import JSZip from 'jszip';
import { midiVersMusicXml } from '../conversion/midi';
import { lireNotes } from '../theorie/partition';
import type { Morceau } from './morceaux';

const TAILLE_MAXIMALE = 2_000_000;
const TAILLE_MAXIMALE_FICHIER = 20_000_000;

export type Source = 'musicxml' | 'midi' | 'pdf';

export interface Import {
  morceau: Morceau;
  source: Source;
  /** Mesures dont la conversion est douteuse. */
  aVerifier: number[];
}

/** Ce qui empêche de lire un fichier, pour l'expliquer à l'utilisateur. */
export type RaisonRefus = 'illisible' | 'pdf' | 'midi';

export class ImportRefuse extends Error {
  constructor(
    readonly raison: RaisonRefus,
    cause: unknown,
  ) {
    super(`Import impossible : ${raison}`, { cause });
  }
}

/** Fait un morceau d'un fichier MusicXML (compressé ou non), MIDI ou PDF. */
export async function importerPartition(fichier: File): Promise<Import> {
  if (fichier.size > TAILLE_MAXIMALE_FICHIER) throw new ImportRefuse('illisible', 'Trop gros');
  const octets = new Uint8Array(await fichier.arrayBuffer());
  const nom = fichier.name.replace(/\.[^.]+$/, '');
  const source = sourceDe(octets);
  try {
    const { xml, aVerifier } = await convertir(octets, source, nom);
    return { morceau: versMorceau(xml, nom), source, aVerifier };
  } catch (cause) {
    throw new ImportRefuse(source === 'musicxml' ? 'illisible' : source, cause);
  }
}

/** Le contenu dit le format plus sûrement que l'extension. */
function sourceDe(octets: Uint8Array): Source {
  const debut = String.fromCharCode(...octets.subarray(0, 4));
  if (debut === '%PDF') return 'pdf';
  if (debut === 'MThd') return 'midi';
  return 'musicxml';
}

async function convertir(octets: Uint8Array, source: Source, nom: string) {
  if (source === 'midi') return { xml: midiVersMusicXml(octets, nom), aVerifier: [] };
  if (source === 'pdf') {
    const { lirePdf } = await import('../conversion/chargerPdf');
    const { musicXml, aVerifier } = await lirePdf(octets, nom);
    return { xml: musicXml, aVerifier };
  }
  return { xml: await extraireXml(octets), aVerifier: [] };
}

function versMorceau(xml: string, nomFichier: string): Morceau {
  if (xml.length > TAILLE_MAXIMALE) throw new Error('Partition trop volumineuse');
  lireNotes(xml); // Rejette tout de suite ce qu'on ne saurait pas jouer.

  const document = new DOMParser().parseFromString(xml, 'application/xml');
  const nom =
    document.querySelector('work-title')?.textContent?.trim() ||
    document.querySelector('movement-title')?.textContent?.trim() ||
    nomFichier;
  const tempo = Number(document.querySelector('sound[tempo]')?.getAttribute('tempo'));

  return {
    id: `import-${Date.now()}`,
    titre: { fr: nom, en: nom },
    compositeur: document.querySelector('creator[type="composer"]')?.textContent?.trim() || null,
    niveau: null,
    tempo: tempo > 0 ? tempo : 80,
    musicXml: xml,
  };
}

async function extraireXml(octets: Uint8Array): Promise<string> {
  // Un fichier .mxl est une archive, qui commence par « PK ».
  if (octets[0] !== 0x50 || octets[1] !== 0x4b) return decoder(octets);

  const archive = await JSZip.loadAsync(octets);
  const sommaire = await archive.file('META-INF/container.xml')?.async('string');
  const chemin = sommaire && /full-path="([^"]+)"/.exec(sommaire)?.[1];
  // Sans sommaire, comme dans un .zip ordinaire, on prend la première partition.
  const principal = chemin
    ? archive.file(chemin)
    : archive.file(/^(?!META-INF).*\.(musicxml|xml)$/i)[0];
  if (!principal) throw new Error('Archive sans partition');
  return decoder(await principal.async('uint8array'));
}

/** Certains logiciels enregistrent en UTF-16, reconnaissable à ses premiers octets. */
function decoder(octets: Uint8Array): string {
  let codage = 'utf-8';
  if (octets[0] === 0xff && octets[1] === 0xfe) codage = 'utf-16le';
  if (octets[0] === 0xfe && octets[1] === 0xff) codage = 'utf-16be';
  return new TextDecoder(codage).decode(octets);
}

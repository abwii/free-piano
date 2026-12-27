import JSZip from 'jszip';
import { lireNotes } from '../theorie/partition';
import type { Morceau } from './morceaux';

const TAILLE_MAXIMALE = 2_000_000;

/** Fait un morceau d'un fichier MusicXML, compressé (.mxl) ou non. */
export async function importerPartition(fichier: File): Promise<Morceau> {
  const xml = await extraireXml(fichier);
  if (xml.length > TAILLE_MAXIMALE) throw new Error('Partition trop volumineuse');
  lireNotes(xml); // Rejette tout de suite ce qu'on ne saurait pas jouer.

  const document = new DOMParser().parseFromString(xml, 'application/xml');
  const nom =
    document.querySelector('work-title')?.textContent?.trim() ||
    document.querySelector('movement-title')?.textContent?.trim() ||
    fichier.name.replace(/\.[^.]+$/, '');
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

async function extraireXml(fichier: File): Promise<string> {
  const octets = new Uint8Array(await fichier.arrayBuffer());
  // Un fichier .mxl est une archive, qui commence par « PK ».
  if (octets[0] !== 0x50 || octets[1] !== 0x4b) return decoder(octets);

  const archive = await JSZip.loadAsync(octets);
  const sommaire = await archive.file('META-INF/container.xml')?.async('string');
  const chemin = sommaire && /full-path="([^"]+)"/.exec(sommaire)?.[1];
  const principal = chemin ? archive.file(chemin) : null;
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

/** Dessine les icônes de l'application : quelques touches de piano. */
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';

const FOND = [22, 23, 26];
const BLANC = [236, 236, 238];
const NOIR = [22, 23, 26];
const ACCENT = [127, 164, 255];

/** Couleur d'un point, en coordonnées allant de 0 à 1. */
function couleur(x, y) {
  // Le dessin reste au centre : Android peut rogner les bords de l'icône.
  const gauche = 0.2;
  const largeur = 0.6;
  if (x < gauche || x >= gauche + largeur || y < 0.24 || y >= 0.76) return FOND;

  const touche = (x - gauche) / (largeur / 5);
  const rang = Math.floor(touche);
  // Les touches noires sont à cheval sur deux blanches, sauf entre Mi et Fa.
  const frontiere = Math.round(touche);
  if (y < 0.55 && [1, 2, 4].includes(frontiere) && Math.abs(touche - frontiere) < 0.3) return NOIR;
  if (touche - rang < 0.04 && rang > 0) return NOIR;
  return rang === 2 && y >= 0.55 ? ACCENT : BLANC;
}

function bloc(type, donnees) {
  const contenu = Buffer.concat([Buffer.from(type), donnees]);
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const controle = Buffer.alloc(4);
  controle.writeUInt32BE(crc32(contenu));
  return Buffer.concat([longueur, contenu, controle]);
}

function dessiner(taille) {
  // Chaque ligne commence par un octet de filtre, ici nul.
  const lignes = Buffer.alloc(taille * (taille * 3 + 1));
  for (let y = 0; y < taille; y++) {
    for (let x = 0; x < taille; x++) {
      const point = couleur((x + 0.5) / taille, (y + 0.5) / taille);
      lignes.set(point, y * (taille * 3 + 1) + 1 + x * 3);
    }
  }
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(taille, 0);
  entete.writeUInt32BE(taille, 4);
  entete.set([8, 2], 8); // 8 bits par couleur, sans transparence

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc('IHDR', entete),
    bloc('IDAT', deflateSync(lignes)),
    bloc('IEND', Buffer.alloc(0)),
  ]);
}

for (const taille of [192, 512]) {
  writeFileSync(join(import.meta.dirname, '..', 'public', `icone-${taille}.png`), dessiner(taille));
}

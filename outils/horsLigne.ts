import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

/** Écrit le service worker une fois le site construit. */
export function horsLigne(): Plugin {
  let sortie = '';

  return {
    name: 'hors-ligne',
    apply: 'build',
    configResolved(config) {
      sortie = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const fichiers = readdirSync(sortie, { recursive: true, withFileTypes: true })
        .filter((entree) => entree.isFile() && entree.name !== 'sw.js')
        .map((entree) => relative(sortie, join(entree.parentPath, entree.name)))
        .sort();

      // La version change dès qu'un fichier change.
      const empreinte = createHash('sha256');
      for (const fichier of fichiers) {
        empreinte.update(fichier).update(readFileSync(join(sortie, fichier)));
      }

      const adresses = fichiers.map((fichier) => `./${fichier.split(sep).join('/')}`);
      const modele = readFileSync(join(import.meta.dirname, 'service-worker.js'), 'utf8');
      writeFileSync(
        join(sortie, 'sw.js'),
        modele
          .replace('__VERSION__', empreinte.digest('hex').slice(0, 12))
          .replace('__FICHIERS__', JSON.stringify(adresses)),
      );
    },
  };
}

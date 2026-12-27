# FreePiano

Application libre et gratuite pour apprendre le piano et lire des partitions,
en écoutant l'instrument au micro. Interface en français et en anglais.

Le projet démarre : les leçons ne sont pas encore là. La page « Essai du micro »
sert à vérifier que les notes et les accords d'un clavier sont bien reconnus.

## Démarrer

Il faut Node.js 22.12 ou plus récent.

```sh
npm install
npm run dev
```

Ouvre ensuite l'adresse affichée. Le son est analysé sur l'appareil et n'est
envoyé nulle part. Les navigateurs n'autorisent le micro que sur `localhost` ou
en HTTPS.

## Commandes

| Commande           | Effet                                           |
| ------------------ | ----------------------------------------------- |
| `npm test`         | Lance les tests                                 |
| `npm run lint`     | Cherche les erreurs courantes                   |
| `npm run format`   | Met le code en forme                            |
| `npm run verifier` | Règles, mise en forme, types, tests et build    |
| `npm run build`    | Vérifie les types et construit le site (`dist`) |

## Organisation

| Dossier           | Contenu                                   |
| ----------------- | ----------------------------------------- |
| `src/theorie/`    | Notes, fréquences, notations              |
| `src/audio/`      | Micro, détection des notes et des accords |
| `src/exercices/`  | Règles des exercices                      |
| `src/ecoute/`     | Lien entre le micro et React              |
| `src/reglages/`   | Langue et notation                        |
| `src/i18n/`       | Traductions                               |
| `src/composants/` | Éléments d'interface                      |
| `src/pages/`      | Écrans                                    |
| `tests/`          | Tests, sur des sons synthétisés           |

La théorie, l'audio et les exercices ne dépendent pas de React.

## Ajouter un texte

Ajoute la clé dans `src/i18n/fr.ts` puis dans `src/i18n/en.ts` : la compilation
échoue si les deux ne concordent pas.

## Limites connues

- La vérification d'un accord suppose qu'on sait lequel est attendu.
- Une note à l'octave au-dessus d'une note attendue n'est pas repérée.
- Les accords sous le Do2 (notation française) sont peu fiables.

## Licence

FreePiano est un logiciel libre, distribué sous la licence publique générale GNU,
version 3 ou ultérieure. Le texte complet est dans le fichier [LICENSE](LICENSE).

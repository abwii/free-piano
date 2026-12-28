# FreePiano

Application libre et gratuite pour apprendre le piano et lire des partitions,
en écoutant l'instrument au micro. Interface en français et en anglais.

Ce que l'application propose :

- des leçons sur trois niveaux : le clavier, les doigts, la lecture en clés de
  sol et de fa, la gamme, les dièses, les deux mains et les accords ;
- des morceaux classés en cinq niveaux, à une ou deux mains, à suivre sur la
  partition ou avec des notes qui tombent, à son rythme ou au tempo ;
- l'écoute de chaque morceau, et le travail d'une main à la fois ou d'un
  passage en boucle ;
- l'import de sa musique en MusicXML, MIDI ou PDF exporté par MuseScore,
  convertie et gardée sur l'appareil, et son export en MusicXML ou MIDI ;
- un exercice de lecture à vue sur des notes tirées au hasard ;
- un calibrage à la première visite : quelques notes jouées apprennent à
  l'application le son du clavier à travers le micro de l'appareil ;
- une page d'essai pour vérifier que les notes et les accords sont bien reconnus.

## Essayer en ligne

<https://abwii.github.io/free-piano/>

La version en ligne suit la branche `main` : elle est mise à jour à chaque envoi,
une fois les vérifications passées.

## Installer sur un téléphone ou une tablette

Ouvre la version en ligne dans Chrome, puis choisis « Ajouter à l'écran
d'accueil » ou « Installer l'application » dans le menu. Après une première
visite, elle fonctionne aussi sans connexion. Une mise à jour s'applique quand
l'application est refermée puis rouverte.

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
| `src/contenu/`    | Leçons et morceaux (MusicXML)             |
| `src/conversion/` | Lecture des MIDI et des PDF               |
| `src/progres/`    | Exercices réussis                         |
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

## Ajouter un morceau

Les partitions fournies sont écrites en quelques lignes dans
`outils/partitions.mjs`, qui vérifie la durée de chaque mesure. Après une
modification :

```sh
node outils/partitions.mjs
```

Déclare ensuite le morceau dans `src/contenu/morceaux.ts`. Le test
`tests/reconnaissance.test.ts` le joue sur un synthétiseur simulé et vérifie
qu'il est reconnu. N'ajoute que des œuvres du domaine public ou des compositions
originales.

## Limites connues

- L'écran reste allumé pendant l'écoute, sauf si le navigateur le refuse
  (économie d'énergie, par exemple).
- Avec deux mains ou des accords, relâche les touches entre deux frappes : une
  note qui traîne est prise pour une fausse note. Le bouton « Passer » permet
  d'avancer quand une note n'est pas reconnue.
- Le mode en rythme ne juge qu'un son à la fois, donc une seule main.
- La vérification d'un accord suppose qu'on sait lequel est attendu.
- Une note à l'octave au-dessus d'une note attendue n'est pas repérée.
- Les accords sous le Do2 (notation française) sont peu fiables.
- Dans une partition importée, les reprises ne sont pas rejouées et les notes
  d'ornement sont ignorées.
- Seuls les PDF exportés par MuseScore sont lus, pas les scans. Les triolets,
  les doubles voix et les triples croches sont signalés comme mesures à vérifier.
- Un MIDI ne contient pas de partition : le rythme est arrondi à la double
  croche et la répartition entre les mains est devinée.

## Licence

FreePiano est un logiciel libre, distribué sous la licence publique générale GNU,
version 3 ou ultérieure. Le texte complet est dans le fichier [LICENSE](LICENSE).

import type { fr } from './fr';

/** Le type impose les mêmes clés qu'en français. */
export const en: typeof fr = {
  titrePage: 'FreePiano: learn the piano',
  navigation: {
    accueil: 'Home',
    micro: 'Microphone test',
  },
  reglages: {
    langue: 'Language',
    notation: 'Note names',
    solfege: 'Do Re Mi',
    anglaise: 'C D E',
  },
  accueil: {
    accroche: 'Learn the piano and read sheet music, with your own keyboard.',
    etat: 'Lessons are on the way. First, check that the app can hear your keyboard.',
    essayer: 'Try the microphone',
  },
  micro: {
    titre: 'Microphone test',
    activer: 'Turn on the microphone',
    couper: 'Turn off the microphone',
    volume: 'Input level',
    confidentialite: 'Sound stays on your device: nothing is sent anywhere.',
    ouverture: 'Opening the microphone…',
    calibrage: 'Stay quiet for a second: measuring background noise…',
    pret: 'Microphone ready. Play your keyboard.',
    refuse: 'Microphone access was denied. Allow it in your browser settings.',
    indisponible: 'No usable microphone. Check the connection and that the page uses HTTPS.',
  },
  modes: {
    notes: 'Single notes',
    accords: 'Chords',
  },
  notes: {
    invite: 'Play a note.',
    details: '{{frequence}} Hz, {{ecart}} cents, clarity {{clarte}}%',
    exercice: 'Exercise: play the note shown',
    score_one: 'Correct: {{reussies}} out of {{count}} note heard.',
    score_other: 'Correct: {{reussies}} out of {{count}} notes heard.',
    entendu: 'Heard: {{note}}.',
    historique: 'Latest notes heard',
    justesse: 'Tuning',
    justesseVide: 'Play a few notes to measure the tuning.',
    ecartHabituel: 'Typical offset: {{ecart}} cents (A = {{la}} Hz).',
    accorder: 'Tune to my keyboard',
  },
  accords: {
    choisir: 'Chord to play',
    majeur: '{{note}} major',
    mineur: '{{note}} minor',
    consigne: 'Play the three notes together.',
    reussi: 'Chord correct!',
    enTrop: 'Extra notes: {{notes}}',
  },
  enregistrement: {
    titre: 'Recording',
    description: 'Ten seconds of your keyboard, to improve note detection.',
    lancer: 'Record 10 seconds',
    enCours: 'Recording…',
    telecharger: 'Download the file',
  },
};

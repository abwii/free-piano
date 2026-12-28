import type { fr } from './fr';

/** Le type impose les mêmes clés qu'en français. */
export const en: typeof fr = {
  titrePage: 'FreePiano: learn the piano',
  chargement: 'Loading…',
  navigation: {
    importer: 'Import',
    lecture: 'Sight reading',
    accueil: 'Home',
    lecons: 'Lessons',
    morceaux: 'Pieces',
    micro: 'Microphone test',
  },
  reglages: {
    langue: 'Language',
    notation: 'Note names',
    solfege: 'Do Re Mi',
    anglaise: 'C D E',
  },
  accueil: {
    lecture: 'Practise reading',
    accroche: 'Learn the piano and read sheet music, with your own keyboard.',
    etat: 'Start with the lessons: the keyboard, the fingers, then reading your first notes.',
    lecons: 'Start the lessons',
    morceaux: 'Play a piece',
    essayer: 'Try the microphone',
  },
  micro: {
    calibrer: 'Calibrate my keyboard',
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
  calibrage: {
    titre: 'Calibrate your keyboard',
    accroche:
      'Play a few notes so the app learns how your keyboard sounds through this device’s microphone. It takes less than a minute.',
    avancement: 'Note {{numero}} of {{total}}',
    joue: 'Play {{note}} and hold the key.',
    milieu: '{{note}} is the C closest to the middle of the keyboard.',
    autre: 'Heard: {{note}}. That is not the note asked for.',
    passer: 'Skip this note',
    plusTard: 'Later',
    continuer: 'Continue',
    recommencer: 'Start again',
    reussi: 'Keyboard calibrated.',
    la: 'Your keyboard’s A: {{la}} Hz.',
    faible: 'Your microphone barely picks up the base tone of some notes: the app allows for it.',
    transpose: 'Your keyboard sounds an octave above its keys: the app allows for it.',
    ambigues:
      'Still uncertain: {{notes}}. Move the device closer to the keyboard speaker, then start again.',
    rien: 'No note was recognised. Turn the keyboard up and move the device closer.',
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
  attente: {
    passer: 'Skip',
    avancement: 'Progress',
    compte: '{{jouees}} of {{total}} notes',
    fausse: 'Heard: {{note}}. That is not the expected note.',
    autreOctave: 'Heard: {{note}}. Right note, but in another octave.',
    termine_one: 'Well done, finished with {{count}} mistake.',
    termine_other: 'Well done, finished with {{count}} mistakes.',
    recommencer: 'Start again',
    afficherNom: 'Show the note name',
  },
  partition: {
    illisible: 'The score could not be displayed.',
  },
  morceaux: {
    titre: 'Pieces',
    niveau: 'Level {{numero}}',
    retour: 'All pieces',
    traditionnel: 'Traditional tune',
    original: 'Written for FreePiano',
    reussi: 'Completed',
    mains: 'Hands',
    deux: 'Both hands',
    droite: 'Right hand',
    gauche: 'Left hand',
    de: 'From bar',
    a: 'to bar',
    boucle: 'Loop',
    vide: 'Nothing to play in this passage for this hand.',
    ecouter: 'Listen',
    arreter: 'Stop listening',
    consigne:
      'The app waits for the right note before moving on. Numbers show which finger to use, the thumb being 1.',
    consigneEnsemble:
      'Strike the notes shown together, hold the long ones, then let go: the app waits until everything is right.',
    vuePartition: 'Score',
    vueTombantes: 'Falling notes',
    importes: 'My scores',
    ajouter: 'Add my music',
    aide: 'MusicXML, MIDI or MuseScore PDF. Scores stay on this device.',
    supprimer: 'Delete',
  },
  importer: {
    titre: 'Add my music',
    accroche:
      'Drop a file: it becomes a score you can play here, and download again as MusicXML or MIDI. Conversion happens on your device, nothing is sent.',
    choisir: 'Drop a file here, or pick one:',
    formats:
      'MusicXML (.musicxml, .xml, .mxl or .zip), MIDI (.mid, .midi) or a PDF exported by MuseScore.',
    enCours: 'Converting…',
    ajoute: '“{{titre}}” is in your scores.',
    ouvrir: 'Play this piece',
    telecharger: 'Download:',
    aVerifier_one: 'Check this bar, its rhythm is doubtful: {{mesures}}.',
    aVerifier_other: 'Check {{count}} bars, their rhythm is doubtful: {{mesures}}.',
    limites: {
      midi: 'A MIDI file holds no score: rhythm is rounded to sixteenth notes, and hands are guessed.',
      pdf: 'Compare with your PDF: fingerings, dynamics, repeats and staccato dots are not kept.',
    },
    erreur: {
      illisible: 'This file could not be read as a score.',
      pdf: 'This PDF could not be read. Only PDFs exported by MuseScore can: scans, photos and other software will not work.',
      midi: 'This MIDI file could not be read.',
      plein: 'Not enough space on this device: delete a score.',
    },
    tuto: {
      titre: 'Where to get the right file?',
      intro: 'From most to least accurate: MusicXML, then a MuseScore PDF, then MIDI.',
      musescore: {
        titre: 'From MuseScore (most accurate)',
        texte:
          'MuseScore Studio is free and open source. Open your score, choose File, then Export, and the MusicXML format. It also opens .mscz files.',
      },
      midi: {
        titre: 'I have a MIDI file',
        texte:
          'Drop it as it is. If the resulting score is hard to read, open the MIDI file in MuseScore, fix the rhythm or the hands, then export to MusicXML.',
      },
      pdf: {
        titre: 'I have a PDF',
        texte:
          'Try dropping it: a PDF made with MuseScore is read directly. If it is a scan or a photo, run it through Audiveris first (free and open source), which produces a MusicXML file to fix in MuseScore.',
      },
      autres: {
        titre: 'I only have a video or a recording',
        texte:
          'The app does not transcribe sound or video. Look for the MIDI file or the score of the piece, often offered by whoever arranged it.',
      },
      droits:
        'Import files you are allowed to use. They stay on this device: import them again on another one.',
    },
  },
  rythme: {
    accords: 'In time mode cannot judge chords yet: play at your own pace.',
    uneMain: 'In time, practise one hand at a time: pick the right or the left hand.',
    aMonRythme: 'At my pace',
    enRythme: 'In time',
    vitesse: 'Speed',
    demarrer: 'Start',
    arreter: 'Stop',
    micro: 'Turn on the microphone to start.',
    consigne: 'Play each note as it reaches the keyboard.',
    resultat: '{{reussies}} of {{total}} notes on time.',
  },
  lecture: {
    titre: 'Sight reading',
    consigne: 'Random notes: read them on the staff and play them.',
    serie: 'Notes to read',
    nouvelle: 'New set',
    series: {
      'droite-cinq': 'Treble clef, five notes',
      'droite-octave': 'Treble clef, wider range',
      'gauche-cinq': 'Bass clef, five notes',
      'gauche-octave': 'Bass clef, wider range',
    },
  },
  clavier: {
    description: 'Piano keyboard. Highlighted keys: {{notes}}',
    aucune: 'none',
  },
  lecons: {
    titre: 'Lessons',
    reussie: 'Completed',
    avancement: '{{faits}} of {{total}} exercises',
    etape: 'Step {{numero}} of {{total}}',
    precedent: 'Back',
    suivant: 'Next',
    suivante: 'Next lesson',
    toutes: 'All lessons',
    clavier: {
      titre: 'Meet the keyboard',
      touches:
        'Black keys come in groups of two and three. The white key just left of each group of two is always a {{do}}.',
      doCentral:
        'The {{do}} closest to the middle of the keyboard is called middle {{do}}, written {{doCentral}}. Play it three times. If the app hears another {{do}}, try the next one.',
      septNotes:
        'White keys follow this order: {{do}}, {{re}}, {{mi}}, {{fa}}, {{sol}}, {{la}}, {{si}}, then {{do}} again. Play them one by one.',
    },
    doigts: {
      titre: 'Fingers and posture',
      position:
        'Sit facing the middle of the keyboard, forearms roughly level and shoulders relaxed. Keep your fingers curved, as if holding a small ball, and play with the fingertips. The app hears notes but cannot see your hands: keep an eye on them yourself.',
      numeros:
        'Fingers are numbered from the thumb (1) to the little finger (5), on both hands. Put your right thumb on middle {{do}}: each finger has its own key, up to {{sol}}.',
      monter: 'Go up then back down, one finger per key, without moving your hand.',
      sauter: 'Same position, skipping keys. Leave the unused fingers resting.',
    },
    doReMi: {
      titre: 'Reading {{do}}, {{re}} and {{mi}}',
      portee:
        'Music is written on five lines: the staff. The treble clef at the start is usually for the right hand. Middle {{do}} sits below the staff on its own short line; {{re}} just under the first line; {{mi}} on the first line, counting from the bottom.',
      durees:
        'The shape of a note shows how long it lasts. A quarter note (filled, with a stem) is one beat, a half note (hollow, with a stem) two beats, a whole note (hollow, no stem) four beats. Here the app checks the notes, not their length.',
      exercice: 'Read the staff and play each note under the cursor.',
      auClair: 'Your first tune: Au clair de la lune, with just these three notes.',
    },
    faSol: {
      titre: 'Reading {{fa}} and {{sol}}',
      portee:
        '{{fa}} sits in the first space, between the first and second lines. {{sol}} is on the second line: the treble clef curls around it.',
      exercice: 'The five right-hand notes.',
      ode: 'You now know every note of Ode to Joy.',
    },
    mainGauche: {
      titre: 'The left hand',
      position:
        'The left hand plays lower. Put your little finger (5) on the {{do}} left of middle {{do}}, written {{doGrave}}: your thumb falls on {{sol}}.',
      monter: 'Go up then back down with your left hand.',
      cleDeFa:
        'The left hand is mostly read in the bass clef, also called the {{fa}} clef after the line its two dots point to: {{fa}}, the fourth line from the bottom. {{doGrave}} is in the second space, {{re}} on the third line, {{mi}} in the third space and {{sol}} in the fourth.',
      exercice: 'The five left-hand notes, in the bass clef.',
      auClair: 'Au clair de la lune, this time with the left hand.',
    },
    gamme: {
      titre: 'The scale and the thumb crossing',
      pouce:
        'A hand has five fingers, the scale eight notes. Going up with the right hand, play {{do}}, {{re}}, {{mi}} with fingers 1, 2, 3, then slide your thumb under the hand to take {{fa}}. Coming down, pass the third finger over the thumb to get back to {{mi}}.',
      exercice: 'The {{do}} scale, up then down. Follow the fingerings.',
    },
    alterations: {
      titre: 'Sharps and flats',
      noires:
        'A sharp (♯) means the key immediately to the right, a flat (♭) the one immediately to the left. Most are black keys: the same black key is both {{do}} ♯ and {{re}} ♭.',
      monter: 'Go up key by key, black keys included, as far as {{mi}}.',
      armure:
        'A sharp placed at the start of the staff, right after the clef, applies to the whole piece. On the {{fa}} line, it turns every {{fa}} into {{fa}} ♯.',
      exercice: 'Watch the sharp written at the start: every {{fa}} is a {{fa}} ♯.',
    },
    deuxMains: {
      titre: 'Both hands together',
      methode:
        'The score now has two staves: the right hand on top, the left hand below. What is lined up vertically is played at the same time. Practise each hand on its own first, then join them slowly.',
      tenue: 'The left hand holds a long note while the right hand plays the tune.',
      auClair: 'Au clair de la lune with both hands. Take your time on each new bar.',
    },
    accords: {
      titre: 'Chords',
      principe:
        'A chord is several notes played at once. For {{do}} major: thumb on {{do}}, middle finger on {{mi}}, little finger on {{sol}}. All three fingers land together.',
      do: 'Play the {{do}} major chord three times, letting go in between.',
      suite: 'Keep the same hand shape and move it: {{do}}, {{fa}}, {{sol}}, then {{do}}.',
    },
  },
};

export const fr = {
  titrePage: 'FreePiano : apprendre le piano',
  chargement: 'Chargement…',
  navigation: {
    importer: 'Importer',
    lecture: 'Lecture',
    accueil: 'Accueil',
    lecons: 'Leçons',
    morceaux: 'Morceaux',
    micro: 'Essai du micro',
  },
  reglages: {
    langue: 'Langue',
    notation: 'Notation',
    solfege: 'Do Ré Mi',
    anglaise: 'C D E',
  },
  accueil: {
    lecture: "S'entraîner à lire",
    accroche: 'Apprendre le piano et lire des partitions, avec ton propre clavier.',
    etat: 'Commence par les leçons : le clavier, les doigts, puis la lecture des premières notes.',
    lecons: 'Commencer les leçons',
    morceaux: 'Jouer un morceau',
    essayer: 'Essayer le micro',
  },
  micro: {
    calibrer: 'Calibrer mon clavier',
    titre: 'Essai du micro',
    activer: 'Activer le micro',
    couper: 'Couper le micro',
    volume: 'Volume capté',
    confidentialite: "Le son reste sur ton appareil : rien n'est envoyé.",
    ouverture: 'Ouverture du micro…',
    calibrage: 'Reste silencieux une seconde : mesure du bruit ambiant…',
    pret: 'Micro prêt. Joue sur ton clavier.',
    refuse: "L'accès au micro est refusé. Autorise-le dans les réglages du navigateur.",
    indisponible: 'Aucun micro utilisable. Vérifie le branchement et que la page est en HTTPS.',
  },
  calibrage: {
    titre: 'Calibrer ton clavier',
    accroche:
      'Joue quelques notes pour que l’application apprenne le son de ton clavier, à travers le micro de cet appareil. Cela prend moins d’une minute.',
    avancement: 'Note {{numero}} sur {{total}}',
    joue: 'Joue {{note}} et tiens la touche.',
    milieu: 'Le {{note}} est le Do le plus proche du milieu du clavier.',
    autre: 'Entendu : {{note}}. Ce n’est pas la note demandée.',
    passer: 'Passer cette note',
    plusTard: 'Plus tard',
    continuer: 'Continuer',
    recommencer: 'Recommencer',
    reussi: 'Clavier calibré.',
    la: 'La de ton clavier : {{la}} Hz.',
    faible:
      'Ton micro capte mal le son de base de certaines notes : l’application en tient compte.',
    transpose:
      'Ton clavier sonne une octave plus haut que ses touches : l’application en tient compte.',
    ambigues:
      'Encore incertaines : {{notes}}. Rapproche l’appareil du haut-parleur du clavier, puis recommence.',
    rien: 'Aucune note n’a été reconnue. Monte le volume du clavier et rapproche l’appareil.',
  },
  modes: {
    notes: 'Note par note',
    accords: 'Accords',
  },
  notes: {
    invite: 'Joue une note.',
    details: '{{frequence}} Hz, {{ecart}} cents, netteté {{clarte}} %',
    exercice: 'Exercice : joue la note demandée',
    score_one: 'Réussites : {{reussies}} sur {{count}} note entendue.',
    score_other: 'Réussites : {{reussies}} sur {{count}} notes entendues.',
    entendu: 'Entendu : {{note}}.',
    historique: 'Dernières notes entendues',
    justesse: 'Justesse',
    justesseVide: "Joue quelques notes pour mesurer l'accordage.",
    ecartHabituel: 'Écart habituel : {{ecart}} cents (La = {{la}} Hz).',
    accorder: "S'accorder sur mon clavier",
  },
  accords: {
    choisir: 'Accord à jouer',
    majeur: '{{note}} majeur',
    mineur: '{{note}} mineur',
    consigne: 'Joue les trois notes ensemble.',
    reussi: 'Accord réussi !',
    enTrop: 'Notes en trop : {{notes}}',
  },
  enregistrement: {
    titre: 'Enregistrement',
    description: 'Dix secondes de ton clavier, pour améliorer la détection.',
    lancer: 'Enregistrer 10 secondes',
    enCours: 'Enregistrement en cours…',
    telecharger: 'Télécharger le fichier',
  },
  attente: {
    passer: 'Passer',
    avancement: 'Avancement',
    compte: '{{jouees}} notes sur {{total}}',
    fausse: "Entendu : {{note}}. Ce n'est pas la note attendue.",
    autreOctave: 'Entendu : {{note}}. Bonne note, mais à une autre hauteur.',
    termine_one: 'Bravo, terminé avec {{count}} erreur.',
    termine_other: 'Bravo, terminé avec {{count}} erreurs.',
    recommencer: 'Recommencer',
    afficherNom: 'Afficher le nom de la note',
  },
  partition: {
    illisible: "La partition n'a pas pu être affichée.",
  },
  morceaux: {
    titre: 'Morceaux',
    niveau: 'Niveau {{numero}}',
    retour: 'Tous les morceaux',
    traditionnel: 'Air traditionnel',
    original: 'Composé pour FreePiano',
    reussi: 'Réussi',
    mains: 'Mains',
    deux: 'Les deux mains',
    droite: 'Main droite',
    gauche: 'Main gauche',
    de: 'De la mesure',
    a: 'à la mesure',
    boucle: 'En boucle',
    vide: 'Aucune note à jouer dans ce passage pour cette main.',
    ecouter: 'Écouter',
    arreter: "Arrêter l'écoute",
    consigne:
      "L'application attend la bonne note avant d'avancer. Les chiffres indiquent le doigt, le pouce étant le 1.",
    consigneEnsemble:
      "Frappe ensemble les notes affichées, garde celles qui durent, puis relâche : l'application attend que tout soit juste.",
    vuePartition: 'Partition',
    vueTombantes: 'Notes qui tombent',
    importes: 'Mes partitions',
    ajouter: 'Ajouter ma musique',
    aide: 'MusicXML, MIDI ou PDF de MuseScore. Les partitions restent sur cet appareil.',
    supprimer: 'Supprimer',
  },
  importer: {
    titre: 'Ajouter ma musique',
    accroche:
      'Dépose un fichier : il devient une partition à jouer ici, que tu peux aussi retélécharger en MusicXML ou en MIDI. La conversion se fait sur ton appareil, rien n’est envoyé.',
    choisir: 'Glisse un fichier ici, ou choisis-le :',
    formats:
      'MusicXML (.musicxml, .xml, .mxl ou .zip), MIDI (.mid, .midi) ou PDF exporté par MuseScore.',
    enCours: 'Conversion en cours…',
    ajoute: '« {{titre}} » est dans tes partitions.',
    ouvrir: 'Jouer ce morceau',
    telecharger: 'Télécharger :',
    aVerifier_one: 'Mesure à vérifier, son rythme est douteux : {{mesures}}.',
    aVerifier_other: '{{count}} mesures à vérifier, leur rythme est douteux : {{mesures}}.',
    limites: {
      midi: 'Un fichier MIDI ne contient pas de partition : le rythme est arrondi à la double croche, et les mains sont devinées.',
      pdf: 'Compare avec ton PDF : les doigtés, nuances, reprises et points de staccato ne sont pas repris.',
    },
    erreur: {
      illisible: "Ce fichier n'a pas pu être lu comme une partition.",
      pdf: "Ce PDF n'a pas pu être lu. Seuls les PDF exportés par MuseScore le sont : un scan, une photo ou un autre logiciel ne conviennent pas.",
      midi: "Ce fichier MIDI n'a pas pu être lu.",
      plein: 'Plus assez de place sur cet appareil : supprime une partition.',
    },
    tuto: {
      titre: 'Où trouver le bon fichier ?',
      intro: 'Du meilleur au moins précis : MusicXML, puis PDF de MuseScore, puis MIDI.',
      musescore: {
        titre: 'Depuis MuseScore (le plus fidèle)',
        texte:
          'MuseScore Studio est gratuit et libre. Ouvre ta partition, choisis Fichier, puis Exporter, et le format MusicXML. Il sait aussi ouvrir les fichiers .mscz.',
      },
      midi: {
        titre: "J'ai un fichier MIDI",
        texte:
          'Dépose-le tel quel. Si la partition obtenue est difficile à lire, ouvre le MIDI dans MuseScore, corrige le rythme ou les mains, puis exporte en MusicXML.',
      },
      pdf: {
        titre: "J'ai un PDF",
        texte:
          "Essaie de le déposer : un PDF créé avec MuseScore se lit directement. S'il vient d'un scan ou d'une photo, passe-le d'abord dans Audiveris (gratuit et libre), qui produit un fichier MusicXML à corriger dans MuseScore.",
      },
      autres: {
        titre: "J'ai seulement une vidéo ou un enregistrement",
        texte:
          "L'application ne transcrit pas le son ni les vidéos. Cherche plutôt le MIDI ou la partition du morceau, souvent proposés par la personne qui a fait l'arrangement.",
      },
      droits:
        "Importe des fichiers que tu as le droit d'utiliser. Ils restent sur cet appareil : pour un autre appareil, refais l'import.",
    },
  },
  rythme: {
    accords: 'Le mode en rythme ne sait pas encore juger les accords : reste à ton rythme.',
    uneMain: 'En rythme, travaille une main à la fois : choisis la main droite ou la main gauche.',
    aMonRythme: 'À mon rythme',
    enRythme: 'En rythme',
    vitesse: 'Vitesse',
    demarrer: 'Démarrer',
    arreter: 'Arrêter',
    micro: 'Active le micro pour démarrer.',
    consigne: 'Joue chaque note quand elle touche le clavier.',
    resultat: '{{reussies}} notes à temps sur {{total}}.',
  },
  lecture: {
    titre: 'Lecture à vue',
    consigne: 'Des notes tirées au hasard : lis-les sur la portée et joue-les.',
    serie: 'Notes à lire',
    nouvelle: 'Nouvelle série',
    series: {
      'droite-cinq': 'Clé de Sol, cinq notes',
      'droite-octave': 'Clé de Sol, plus étendu',
      'gauche-cinq': 'Clé de Fa, cinq notes',
      'gauche-octave': 'Clé de Fa, plus étendu',
    },
  },
  clavier: {
    description: 'Clavier de piano. Touches mises en évidence : {{notes}}',
    aucune: 'aucune',
  },
  lecons: {
    titre: 'Leçons',
    reussie: 'Réussie',
    avancement: '{{faits}} exercices sur {{total}}',
    etape: 'Étape {{numero}} sur {{total}}',
    precedent: 'Précédent',
    suivant: 'Suivant',
    suivante: 'Leçon suivante',
    toutes: 'Toutes les leçons',
    clavier: {
      titre: 'Découvrir le clavier',
      touches:
        'Les touches noires vont par groupes de deux et de trois. La touche blanche juste à gauche de chaque groupe de deux est toujours un {{do}}.',
      doCentral:
        "Le {{do}} le plus proche du milieu du clavier s'appelle le {{do}} central, noté {{doCentral}}. Joue-le trois fois. Si l'application entend un autre {{do}}, essaie celui d'à côté.",
      septNotes:
        'Les touches blanches se suivent dans cet ordre : {{do}}, {{re}}, {{mi}}, {{fa}}, {{sol}}, {{la}}, {{si}}, puis de nouveau {{do}}. Joue-les une par une.',
    },
    doigts: {
      titre: 'Les doigts et la position',
      position:
        "Assieds-toi face au milieu du clavier, les avant-bras à peu près à l'horizontale et les épaules relâchées. Garde les doigts arrondis, comme si tu tenais une petite balle, et joue avec le bout des doigts. L'application entend les notes mais ne voit pas tes mains : surveille-les toi-même.",
      numeros:
        "Les doigts sont numérotés du pouce (1) à l'auriculaire (5), aux deux mains. Pose le pouce droit sur le {{do}} central : chaque doigt a sa touche, jusqu'au {{sol}}.",
      monter: 'Monte puis redescends, un doigt par touche, sans déplacer la main.',
      sauter: 'Même position, en sautant des touches. Laisse les doigts inutilisés posés.',
    },
    doReMi: {
      titre: 'Lire {{do}}, {{re}} et {{mi}}',
      portee:
        "Une partition s'écrit sur cinq lignes : la portée. La clé de {{sol}}, au début, sert en général à la main droite. Le {{do}} central se place sous la portée, sur sa propre petite ligne ; le {{re}} juste sous la première ligne ; le {{mi}} sur la première ligne, en partant du bas.",
      durees:
        "La forme d'une note indique sa durée. Une noire (pleine, avec une hampe) vaut un temps, une blanche (vide, avec une hampe) deux temps, une ronde (vide, sans hampe) quatre temps. Ici, l'application vérifie les notes, pas les durées.",
      exercice: 'Lis la portée et joue chaque note sous le curseur.',
      auClair: 'Ton premier air : Au clair de la lune, avec seulement ces trois notes.',
    },
    faSol: {
      titre: 'Lire {{fa}} et {{sol}}',
      portee:
        "Le {{fa}} se place dans le premier interligne, entre la première et la deuxième ligne. Le {{sol}} est sur la deuxième ligne : c'est autour d'elle que s'enroule la clé de {{sol}}.",
      exercice: 'Les cinq notes de la main droite.',
      ode: "Tu connais maintenant toutes les notes de l'Ode à la joie.",
    },
    mainGauche: {
      titre: 'La main gauche',
      position:
        "La main gauche joue plus bas. Pose l'auriculaire (5) sur le {{do}} à gauche du {{do}} central, noté {{doGrave}} : le pouce tombe sur le {{sol}}.",
      monter: 'Monte puis redescends avec la main gauche.',
      cleDeFa:
        'La main gauche se lit le plus souvent en clé de {{fa}}. Son nom vient de la ligne que désignent ses deux points : le {{fa}}, quatrième ligne en partant du bas. Le {{do}} {{doGrave}} est dans le deuxième interligne, le {{re}} sur la troisième ligne, le {{mi}} dans le troisième interligne et le {{sol}} dans le quatrième.',
      exercice: 'Les cinq notes de la main gauche, en clé de {{fa}}.',
      auClair: 'Au clair de la lune, cette fois à la main gauche.',
    },
    gamme: {
      titre: 'La gamme et le passage du pouce',
      pouce:
        "La main n'a que cinq doigts, la gamme a huit notes. En montant à la main droite, joue {{do}}, {{re}}, {{mi}} avec les doigts 1, 2, 3, puis glisse le pouce sous la main pour prendre le {{fa}}. En descendant, fais passer le troisième doigt par-dessus le pouce pour reprendre le {{mi}}.",
      exercice: 'La gamme de {{do}}, en montant puis en descendant. Suis les doigtés.',
    },
    alterations: {
      titre: 'Dièses et bémols',
      noires:
        'Le dièse (♯) désigne la touche immédiatement à droite, le bémol (♭) celle immédiatement à gauche. La plupart sont des touches noires : la même touche noire est à la fois {{do}} ♯ et {{re}} ♭.',
      monter: "Monte touche par touche, noires comprises, jusqu'au {{mi}}.",
      armure:
        "Un dièse placé au début de la portée, juste après la clé, s'applique à tout le morceau. Sur la ligne du {{fa}}, il transforme chaque {{fa}} en {{fa}} ♯.",
      exercice: 'Attention au dièse écrit au début : tous les {{fa}} sont des {{fa}} ♯.',
    },
    deuxMains: {
      titre: 'Les deux mains ensemble',
      methode:
        "La partition a alors deux portées : en haut la main droite, en bas la main gauche. Ce qui est aligné verticalement se joue en même temps. Travaille d'abord chaque main seule, puis réunis-les lentement.",
      tenue: 'La main gauche tient une note longue pendant que la droite joue la mélodie.',
      auClair: 'Au clair de la lune à deux mains. Prends ton temps à chaque nouvelle mesure.',
    },
    accords: {
      titre: 'Les accords',
      principe:
        'Un accord, ce sont plusieurs notes jouées en même temps. Pour celui de {{do}} majeur : le pouce sur {{do}}, le majeur sur {{mi}}, l’auriculaire sur {{sol}}. Les trois doigts tombent ensemble.',
      do: "Joue l'accord de {{do}} majeur trois fois, en relâchant entre chaque.",
      suite: 'Garde la même forme de main et déplace-la : {{do}}, {{fa}}, {{sol}}, puis {{do}}.',
    },
  },
};

export interface Micro {
  frequenceEchantillonnage: number;
  fermer(): Promise<void>;
}

/** Ouvre le micro et transmet le signal brut, bloc par bloc. */
export async function ouvrirMicro(surBloc: (bloc: Float32Array) => void): Promise<Micro> {
  // Créé avant toute attente : certains navigateurs exigent un geste de l'utilisateur.
  const contexte = new AudioContext();

  try {
    const flux = await navigator.mediaDevices.getUserMedia({
      // Les traitements prévus pour la voix déforment le son d'un instrument.
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    await contexte.audioWorklet.addModule(`${import.meta.env.BASE_URL}capteur-audio.js`);
    await contexte.resume();

    const capteur = new AudioWorkletNode(contexte, 'capteur-audio');
    capteur.port.onmessage = (message: MessageEvent<Float32Array>) => surBloc(message.data);
    contexte.createMediaStreamSource(flux).connect(capteur);
    // Le capteur ne produit aucun son ; la liaison garantit qu'il reste actif.
    capteur.connect(contexte.destination);

    return {
      frequenceEchantillonnage: contexte.sampleRate,
      async fermer() {
        flux.getTracks().forEach((piste) => piste.stop());
        await contexte.close();
      },
    };
  } catch (erreur) {
    await contexte.close();
    throw erreur;
  }
}

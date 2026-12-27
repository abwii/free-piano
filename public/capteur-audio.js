// Regroupe les échantillons du micro en blocs (voir TAILLE_BLOC dans analyseur.ts).
const TAILLE_BLOC = 2048;

class CapteurAudio extends AudioWorkletProcessor {
  bloc = new Float32Array(TAILLE_BLOC);
  remplissage = 0;

  process(entrees) {
    const canal = entrees[0]?.[0];
    if (!canal) return true;

    for (const echantillon of canal) {
      this.bloc[this.remplissage++] = echantillon;
      if (this.remplissage === TAILLE_BLOC) {
        this.port.postMessage(this.bloc.slice());
        this.remplissage = 0;
      }
    }
    return true;
  }
}

registerProcessor('capteur-audio', CapteurAudio);

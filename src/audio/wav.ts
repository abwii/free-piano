/** Encode un signal mono au format WAV 16 bits. */
export function encoderWav(
  echantillons: Float32Array,
  frequenceEchantillonnage: number,
): ArrayBuffer {
  const octets = echantillons.length * 2;
  const tampon = new ArrayBuffer(44 + octets);
  const vue = new DataView(tampon);
  const texte = (position: number, valeur: string) => {
    for (let i = 0; i < valeur.length; i++) vue.setUint8(position + i, valeur.charCodeAt(i));
  };

  texte(0, 'RIFF');
  vue.setUint32(4, 36 + octets, true);
  texte(8, 'WAVE');
  texte(12, 'fmt ');
  vue.setUint32(16, 16, true); // taille du bloc de format
  vue.setUint16(20, 1, true); // PCM
  vue.setUint16(22, 1, true); // mono
  vue.setUint32(24, frequenceEchantillonnage, true);
  vue.setUint32(28, frequenceEchantillonnage * 2, true); // octets par seconde
  vue.setUint16(32, 2, true); // octets par échantillon
  vue.setUint16(34, 16, true); // bits par échantillon
  texte(36, 'data');
  vue.setUint32(40, octets, true);

  echantillons.forEach((x, i) => {
    const borne = Math.max(-1, Math.min(1, x));
    vue.setInt16(44 + i * 2, borne * 0x7fff, true);
  });
  return tampon;
}

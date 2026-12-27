/**
 * Transformée de Fourier rapide, sur place (algorithme radix-2).
 * La longueur des tableaux doit être une puissance de deux.
 */
export function fft(reel: Float64Array, imaginaire: Float64Array): void {
  const taille = reel.length;

  // Réordonnancement par inversion des bits.
  for (let i = 1, j = 0; i < taille; i++) {
    let bit = taille >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j |= bit;
    if (i < j) {
      [reel[i], reel[j]] = [reel[j], reel[i]];
      [imaginaire[i], imaginaire[j]] = [imaginaire[j], imaginaire[i]];
    }
  }

  for (let longueur = 2; longueur <= taille; longueur <<= 1) {
    const angle = (-2 * Math.PI) / longueur;
    const pasReel = Math.cos(angle);
    const pasImaginaire = Math.sin(angle);
    const moitie = longueur >> 1;

    for (let debut = 0; debut < taille; debut += longueur) {
      let wReel = 1;
      let wImaginaire = 0;
      for (let k = 0; k < moitie; k++) {
        const a = debut + k;
        const b = a + moitie;
        const tReel = reel[b] * wReel - imaginaire[b] * wImaginaire;
        const tImaginaire = reel[b] * wImaginaire + imaginaire[b] * wReel;
        reel[b] = reel[a] - tReel;
        imaginaire[b] = imaginaire[a] - tImaginaire;
        reel[a] += tReel;
        imaginaire[a] += tImaginaire;
        [wReel, wImaginaire] = [
          wReel * pasReel - wImaginaire * pasImaginaire,
          wReel * pasImaginaire + wImaginaire * pasReel,
        ];
      }
    }
  }
}

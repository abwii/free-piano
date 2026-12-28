import { PROFIL_NEUTRE, type ProfilSonore } from '../audio/profil';

/** Propre à l'appareil : le micro et la pièce comptent autant que le clavier. */
const CLE = 'freepiano.calibrage';

/** Vrai si le calibrage a été fait, ou remis à plus tard. */
export function calibragePropose(): boolean {
  try {
    return localStorage.getItem(CLE) !== null;
  } catch {
    return true;
  }
}

export function lireProfil(): ProfilSonore {
  try {
    const valeur = JSON.parse(localStorage.getItem(CLE) ?? '{}') as Partial<ProfilSonore> | null;
    return { ...PROFIL_NEUTRE, ...valeur };
  } catch {
    return PROFIL_NEUTRE;
  }
}

/** Sans profil, se contente de ne plus proposer le calibrage. */
export function enregistrerProfil(profil: ProfilSonore | null = null): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(profil ?? lireProfil()));
  } catch {
    // Stockage indisponible : le calibrage sera proposé de nouveau.
  }
}

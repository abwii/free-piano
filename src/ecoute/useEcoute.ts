import { useCallback, useEffect, useRef, useState } from 'react';
import { ouvrirMicro, type Micro } from '../audio/micro';
import { SessionEcoute, type Mesure } from '../audio/sessionEcoute';
import { lireProfil } from '../reglages/calibrage';
import { useEcranAllume } from './useEcranAllume';

export type EtatEcoute = 'arrete' | 'ouverture' | 'calibrage' | 'pret' | 'refuse' | 'indisponible';

export type Abonne = (mesure: Mesure) => void;

export interface Ecoute {
  etat: EtatEcoute;
  niveau: number;
  demarrer: () => Promise<void>;
  arreter: () => void;
  accorder: (ecartCents: number) => void;
  /** Appelle « abonne » à chaque mesure ; renvoie la fonction de désabonnement. */
  abonner: (abonne: Abonne) => () => void;
}

/** Relie le micro aux composants qui réagissent au son. */
export function useEcoute(): Ecoute {
  const [etat, setEtat] = useState<EtatEcoute>('arrete');
  const [niveau, setNiveau] = useState(0);
  const micro = useRef<Micro | null>(null);
  const session = useRef<SessionEcoute | null>(null);
  const abonnes = useRef(new Set<Abonne>());
  // Change à chaque démarrage ou arrêt, pour ignorer les ouvertures périmées.
  const generation = useRef(0);

  const fermer = useCallback(() => {
    generation.current++;
    void micro.current?.fermer();
    micro.current = null;
    session.current = null;
  }, []);

  const demarrer = useCallback(async () => {
    fermer();
    const courante = generation.current;
    setEtat('ouverture');

    try {
      const ouvert = await ouvrirMicro((bloc) => {
        if (courante !== generation.current || !session.current) return;
        const mesure = session.current.traiter(bloc);
        if (!mesure) return;
        setEtat('pret');
        setNiveau(mesure.niveau);
        abonnes.current.forEach((abonne) => abonne(mesure));
      });

      if (courante !== generation.current) {
        await ouvert.fermer();
        return;
      }
      micro.current = ouvert;
      session.current = new SessionEcoute(ouvert.frequenceEchantillonnage, lireProfil());
      setEtat('calibrage');
    } catch (erreur) {
      console.error(erreur);
      if (courante !== generation.current) return;
      const refuse = erreur instanceof DOMException && erreur.name === 'NotAllowedError';
      setEtat(refuse ? 'refuse' : 'indisponible');
    }
  }, [fermer]);

  const arreter = useCallback(() => {
    fermer();
    setEtat('arrete');
    setNiveau(0);
  }, [fermer]);

  const accorder = useCallback((ecartCents: number) => {
    session.current?.accorder(ecartCents);
  }, []);

  const abonner = useCallback((abonne: Abonne) => {
    abonnes.current.add(abonne);
    return () => {
      abonnes.current.delete(abonne);
    };
  }, []);

  useEcranAllume(etat === 'calibrage' || etat === 'pret');

  // Coupe le micro quand on quitte la page.
  useEffect(() => fermer, [fermer]);

  return { etat, niveau, demarrer, arreter, accorder, abonner };
}

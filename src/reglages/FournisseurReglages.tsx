import { useEffect, useState, type ReactNode } from 'react';
import i18n from '../i18n';
import { Contexte } from './contexte';
import { enregistrerReglages, lireReglages, type Reglages } from './stockage';

export function FournisseurReglages({ children }: { children: ReactNode }) {
  const [reglages, setReglages] = useState<Reglages>(lireReglages);

  useEffect(() => {
    enregistrerReglages(reglages);
    void i18n.changeLanguage(reglages.langue);
    document.documentElement.lang = reglages.langue;
    document.title = i18n.t('titrePage', { lng: reglages.langue });
  }, [reglages]);

  const modifier = (changement: Partial<Reglages>) =>
    setReglages((actuels) => ({ ...actuels, ...changement }));

  return <Contexte value={{ ...reglages, modifier }}>{children}</Contexte>;
}

import type { ParseKeys } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useNomsNotes } from './useNomsNotes';

/** Traduit un texte en y écrivant les notes dans la notation choisie. */
export function useTexteMusical() {
  const { t } = useTranslation();
  const { nom, nomSansOctave } = useNomsNotes();

  const notes = {
    do: nomSansOctave(60),
    re: nomSansOctave(62),
    mi: nomSansOctave(64),
    fa: nomSansOctave(65),
    sol: nomSansOctave(67),
    la: nomSansOctave(69),
    si: nomSansOctave(71),
    doCentral: nom(60),
    doGrave: nom(48),
  };

  return (cle: ParseKeys): string => t(cle, notes);
}

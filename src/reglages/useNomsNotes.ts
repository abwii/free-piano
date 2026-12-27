import { nomNote, nomSansOctave } from '../theorie/notes';
import { useReglages } from './contexte';

/** Noms des notes selon la notation et la langue choisies. */
export function useNomsNotes() {
  const { langue, notation } = useReglages();
  // L'anglais écrit « Re », sans accent.
  const adapter = (nom: string) => (langue === 'en' ? nom.replace('é', 'e') : nom);

  return {
    nom: (midi: number) => adapter(nomNote(midi, notation)),
    nomSansOctave: (midi: number) => adapter(nomSansOctave(midi, notation)),
  };
}

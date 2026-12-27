import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { fr } from './fr';

export const LANGUES = [
  { code: 'fr', nom: 'Français' },
  { code: 'en', nom: 'English' },
] as const;

export type Langue = (typeof LANGUES)[number]['code'];

void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, en: { translation: en } },
  lng: 'fr',
  fallbackLng: 'fr',
  // Les textes sont fournis avec l'application : inutile d'attendre.
  initAsync: false,
  // React échappe déjà les valeurs insérées.
  interpolation: { escapeValue: false },
});

export default i18n;

import { useTranslation } from 'react-i18next';

/** La langue affichée, parmi celles que propose l'application. */
export function useLangue(): 'fr' | 'en' {
  return useTranslation().i18n.language.startsWith('en') ? 'en' : 'fr';
}

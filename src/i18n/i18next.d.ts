import 'i18next';
import type { fr } from './fr';

// Une clé de traduction inexistante devient une erreur de compilation.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof fr };
  }
}

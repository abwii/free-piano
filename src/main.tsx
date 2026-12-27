import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { App } from './App';
import './i18n';
import { FournisseurReglages } from './reglages/FournisseurReglages';
import './style.css';

// Hors ligne : en développement, le cache masquerait les modifications.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((erreur: unknown) => console.error(erreur));
  });
}

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    {/* Adresses en « # » : elles fonctionnent sur un hébergement statique. */}
    <HashRouter>
      <FournisseurReglages>
        <App />
      </FournisseurReglages>
    </HashRouter>
  </StrictMode>,
);

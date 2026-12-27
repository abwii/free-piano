import { useTranslation } from 'react-i18next';
import { NavLink, Route, Routes } from 'react-router';
import { BarreReglages } from './composants/BarreReglages';
import { Accueil } from './pages/Accueil';
import { EssaiMicro } from './pages/EssaiMicro';

export function App() {
  const { t } = useTranslation();

  return (
    <main>
      <header>
        <h1>FreePiano</h1>
        <nav className="barre">
          <NavLink to="/" end>
            {t('navigation.accueil')}
          </NavLink>
          <NavLink to="/micro">{t('navigation.micro')}</NavLink>
        </nav>
        <BarreReglages />
      </header>

      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/micro" element={<EssaiMicro />} />
        <Route path="*" element={<Accueil />} />
      </Routes>
    </main>
  );
}

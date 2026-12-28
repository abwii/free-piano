import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Route, Routes, useNavigate } from 'react-router';
import { BarreReglages } from './composants/BarreReglages';
import { calibragePropose } from './reglages/calibrage';
import { Accueil } from './pages/Accueil';
import { EssaiMicro } from './pages/EssaiMicro';

// Chargée à la demande : l'affichage des partitions est volumineux.
const PageLecons = lazy(() => import('./pages/PageLecons'));
const PageLecon = lazy(() => import('./pages/PageLecon'));
const PageMorceaux = lazy(() => import('./pages/PageMorceaux'));
const PageMorceau = lazy(() => import('./pages/PageMorceau'));
const PageImporter = lazy(() => import('./pages/PageImporter'));
const PageCalibrage = lazy(() => import('./pages/PageCalibrage'));
const PageLecture = lazy(() => import('./pages/PageLecture'));

export function App() {
  const { t } = useTranslation();
  const naviguer = useNavigate();
  // À la première visite, le calibrage passe avant le reste.
  const [sas, setSas] = useState(() => !calibragePropose());

  return (
    <main>
      <header>
        <h1>FreePiano</h1>
        {!sas && (
          <nav className="barre">
            <NavLink to="/" end>
              {t('navigation.accueil')}
            </NavLink>
            <NavLink to="/lecons">{t('navigation.lecons')}</NavLink>
            <NavLink to="/morceaux">{t('navigation.morceaux')}</NavLink>
            <NavLink to="/lecture">{t('navigation.lecture')}</NavLink>
            <NavLink to="/importer">{t('navigation.importer')}</NavLink>
            <NavLink to="/micro">{t('navigation.micro')}</NavLink>
          </nav>
        )}
        <BarreReglages />
      </header>

      <Suspense fallback={<p>{t('chargement')}</p>}>
        {sas ? (
          <PageCalibrage surFin={() => setSas(false)} />
        ) : (
          <Routes>
            <Route path="/" element={<Accueil />} />
            <Route path="/lecons" element={<PageLecons />} />
            <Route path="/lecons/:id" element={<PageLecon />} />
            <Route path="/morceaux" element={<PageMorceaux />} />
            <Route path="/morceaux/:id" element={<PageMorceau />} />
            <Route path="/importer" element={<PageImporter />} />
            <Route path="/lecture" element={<PageLecture />} />
            <Route path="/micro" element={<EssaiMicro />} />
            <Route
              path="/calibrage"
              element={<PageCalibrage surFin={() => void naviguer('/')} />}
            />
            <Route path="*" element={<Accueil />} />
          </Routes>
        )}
      </Suspense>
    </main>
  );
}

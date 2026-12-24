// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { CombatProvider } from './hooks/useCombatState';
import { WorldProvider } from './context/WorldContext';
import { PosseProvider, usePosse } from './context/PosseContext';
import { DeckRegistryProvider } from './context/DeckRegistryContext';
import { HeroProvider, useHero } from './context/HeroContext'; // ⬅️ use HeroContext for active hero
import { UIScaleProvider, useUIScale } from './context/UIScaleContext';
import { AdventureProvider } from './context/AdventureContext';

import ErrorBoundary from './components/ErrorBoundary';
import ClassKeywordFill from './components/ClassKeywordFill';
import HeroScreen from './screens/HeroScreen';
const DMTab = React.lazy(() => import('./components/DM/DMTab'));
const EnemyStatsPage = React.lazy(() => import('./components/EnemyReferencePage'));
const ActiveEnemyStatsPage = React.lazy(() => import('./components/ActiveEnemyStatsPage'));

function Home() {
  const { posse } = usePosse();                 // only posse data here
  const { activeHeroId, setActiveHeroId } = useHero(); // ⬅️ selection lives in HeroContext
  const hero = posse.find(h => (h.id || h.localId) === activeHeroId) || null;

  React.useEffect(() => {
    if (!hero && posse.length) {
      const first = posse[0];
      setActiveHeroId(first.id || first.localId);
    }
  }, [hero, posse, setActiveHeroId]);

  return <HeroScreen hero={hero} />;
}

function AppShell() {
  const { scale } = useUIScale();
  const { saveError } = usePosse();
  return (
    <div className="min-h-screen bg-[url('/assets/Parchment.jpg')] bg-cover bg-fixed bg-center text-black">
      <div
        className="bg-[#fdf6e3]/40 min-h-screen px-2 py-4 border-[3px] border-[#5C3A21] shadow-lg rounded-lg w-full max-w-4xl mx-auto origin-top"
        style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}
      >
        {saveError && <p role="alert" className="bg-red-50 text-red-900 p-2">{saveError}</p>}
        <React.Suspense fallback={<p role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dm" element={<DMTab />} />
          <Route path="/active-enemies" element={<ActiveEnemyStatsPage />} />
          <Route path="/enemies" element={<EnemyStatsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </React.Suspense>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <DeckRegistryProvider>
          <WorldProvider>
            <PosseProvider>
              <ClassKeywordFill />
              <CombatProvider>
                <HeroProvider>
                  <AdventureProvider>
                    <UIScaleProvider>
                      <AppShell />
                    </UIScaleProvider>
                  </AdventureProvider>
                </HeroProvider>
              </CombatProvider>
            </PosseProvider>
          </WorldProvider>
        </DeckRegistryProvider>
      </Router>
    </ErrorBoundary>
  );
}

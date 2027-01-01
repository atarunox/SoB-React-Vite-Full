import {AutoCheckpoint} from './components/Campaigns';
import InviteOnce from './components/InvitePlayers';
import {choosingHero,choseHero} from './utils/joinLink';
// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import ThemeSync from './components/ThemeSync';
import TownSync from './components/TownSync';
import { CombatProvider } from './hooks/useCombatState';
import { WorldProvider } from './context/WorldContext';
import { PosseProvider, usePosse } from './context/PosseContext';
import { DeckRegistryProvider } from './context/DeckRegistryContext';
import { HeroProvider, useHero } from './context/HeroContext'; // ⬅️ use HeroContext for active hero
import { UIScaleProvider } from './context/UIScaleContext';
import { AdventureProvider } from './context/AdventureContext';

import ErrorBoundary from './components/ErrorBoundary';
import ClassKeywordFill from './components/ClassKeywordFill';
import HeroScreen from './screens/HeroScreen';
const EnemyStatsPage = React.lazy(() => import('./components/EnemyReferencePage'));
const ActiveEnemyStatsPage = React.lazy(() => import('./components/ActiveEnemyStatsPage'));

function Home({startDM}) {
  const { posse } = usePosse();                 // only posse data here
  const { activeHeroId, setActiveHeroId } = useHero(); // ⬅️ selection lives in HeroContext
  const hero = posse.find(h => (h.id || h.localId) === activeHeroId) || null;

  React.useEffect(() => {
    if (hero) choseHero();
    else if (posse.length && !choosingHero()) {
      const first = posse[0];
      setActiveHeroId(first.id || first.localId);
    }
  }, [hero, posse, setActiveHeroId]);

  return <><HeroScreen startDM={startDM} /><InviteOnce /></>;
}

function AppShell() {

  const { saveError } = usePosse();
  return (
    <div className="campaign-paper min-h-dvh bg-[url('/assets/Parchment.jpg')] bg-cover bg-fixed bg-center text-black">
      <div>
        {saveError && <p role="alert" className="bg-red-50 text-red-900 p-2">{saveError}</p>}
        <React.Suspense fallback={<p role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dm" element={<Home startDM />} />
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
              <AdventureProvider>
                <ThemeSync />
                <TownSync />
                <CombatProvider>
                  <AutoCheckpoint/>
                  <HeroProvider>
                    <UIScaleProvider>
                      <AppShell />
                    </UIScaleProvider>
                  </HeroProvider>
                </CombatProvider>
              </AdventureProvider>
            </PosseProvider>
          </WorldProvider>
        </DeckRegistryProvider>
      </Router>
    </ErrorBoundary>
  );
}

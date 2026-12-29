import React, { useMemo } from 'react';
import { cardIdOf } from '../utils/items';
import { holdBackDice } from '../utils/holdBack';
import { MissionText } from './DM/MissionCard';
import { ModeSummary } from './DM/ModeCard';
import AdventureLog from './AdventureLog';
import { missionById } from '../data/missions';
import { depthChart } from '../data/charts/depthEvents';
import { useAdventure } from '../context/AdventureContext';
import { useHero } from '../context/HeroContext';
import { usePosse } from '../context/PosseContext';

import { useWorld } from '../context/WorldContext';
import { objectives, progress } from '../utils/mission.mjs';
import { lanternOf, tileCount } from '../utils/positions';
import { recordOnly } from '../utils/encounterVote';
import TileMap from './DM/TileMap';
import { darknessWon, holdTarget, shortSpace, spaceName } from '../utils/depthTrack';

function TrackSpaceMini({ index, depth, darkness, trackLength, gdSpaces, bsSpaces }) {
  const isParty = index === depth;
  const isDarkness = index === darkness;
  const isGD = gdSpaces.includes(index);
  const isBS = bsSpaces.includes(index);
  const pastDarkness = index > darkness;

  let bg = 'bg-gray-100';
  if (isGD) bg = 'bg-purple-100';
  else if (isBS) bg = 'bg-red-50';
  if (pastDarkness) bg = 'bg-gray-700';

  return (
    <div className={`relative flex items-center justify-center h-16 rounded border text-base font-semibold ${bg}`}>
      <span className={pastDarkness ? 'text-white' : 'text-gray-800'} >{index === 0 ? 'In' : index === trackLength ? '★' : shortSpace(index, trackLength)}</span>
      {(isGD || isBS) && <span className={'absolute bottom-1 text-xs ' + (pastDarkness ? 'text-white' : isGD ? 'text-purple-800' : 'text-red-800')}>{isGD ? 'GD' : 'BS'}</span>}
      {isParty && (
        <div className="absolute -top-1.5 w-5 h-5 rounded-full bg-blue-800 border border-blue-700 flex items-center justify-center text-white text-sm font-bold">P</div>
      )}
      {isDarkness && (
        <div className="absolute -bottom-1.5 w-5 h-5 rounded-full bg-red-800 border border-red-800 flex items-center justify-center text-white text-sm font-bold">D</div>
      )}
    </div>
  );
}

// Once the DM has put the Posse on the Overland Map, every phone can look at it.
const Overland = React.lazy(() => import('./DM/OverlandMap'));
export function PlayerMap({ state }) {
  const [open, setOpen] = React.useState(false);
  const { activeHeroId } = useHero(), { posse } = usePosse();
  if (!state.overland?.party || state.overland.off) return null;
  return <details className="rounded-lg border border-amber-700 bg-amber-50 p-3 text-stone-900" onToggle={(e) => setOpen(e.currentTarget.open)}>
    <summary className="flex min-h-[44px] cursor-pointer items-center font-bold">Overland Map (Hexcrawl), notes and Other Worlds</summary>
    {open && <React.Suspense fallback={<p role="status">Loading…</p>}><Overland readOnly hero={posse.find((h) => (h.id || h.localId) === activeHeroId)} /></React.Suspense>}
  </details>;
}

export default function AdventureTrackView() {
  const { state, rollHBtD } = useAdventure();
  const {world} = useWorld();
  const m = state.mission;
  const { activeHeroId } = useHero();
  const { posse } = usePosse();

  const activeHero = useMemo(() => {
    return posse.find(h => (h.id || h.localId) === activeHeroId) || null;
  }, [posse, activeHeroId]);

  const isLanternBearer = useMemo(() => {
    if (!activeHero || !state.lanternBearerId) return false;
    const heroId = activeHero.id || activeHero.localId;
    return heroId === state.lanternBearerId;
  }, [activeHero, state.lanternBearerId]);

  const hasLantern = useMemo(() => {
    return activeHero ? !!lanternOf(activeHero) : false;
  }, [activeHero]);

  const lanternItem = useMemo(() => {
    return activeHero ? lanternOf(activeHero) : null;
  }, [activeHero]);

  const lanternBearerName = useMemo(() => {
    if (!state.lanternBearerId) return null;
    const hero = posse.find(h => (h.id || h.localId) === state.lanternBearerId);
    return hero?.name || null;
  }, [state.lanternBearerId, posse]);

  const usesPerilDie = cardIdOf(lanternItem) === 'mine_void_lantern';

  if (!state.active) return <PlayerMap state={state} />;

  const missionFailed = darknessWon(state);
  const lastRoll = state.lastRoll;
  const events = missionById(state.mission?.card)?.events || world;
  const rollRecent = lastRoll && (Date.now() - (lastRoll.timestamp || 0)) < 60000;

  return (
    <div className="rounded-lg border border-amber-700 bg-amber-50 p-3 space-y-3">
      <h2 className="text-lg">{world}{state.mission?.goal==='clues' && ' · Turn '+state.turn}</h2>
      {m?.title && <p className="font-bold">{m.title}</p>}
      <p>{objectives[m?.goal] || objectives.free}
        {m && m.goal!=='free' && <strong> · {progress(m)} / {m.target}</strong>}
      </p>
      {/* Last roll */}
      {rollRecent && lastRoll && (
        <div className={`text-sm rounded px-2 py-1 ${lastRoll.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {lastRoll.rolledBy} rolled <strong>{lastRoll.roll}</strong> vs {lastRoll.threshold}+
          — {lastRoll.double ? `Double ${lastRoll.double}s: Depth Event${depthChart(events)?.[lastRoll.double - 1] ? ' · ' + depthChart(events)[lastRoll.double - 1].name : ''}. Darkness does not move.` : lastRoll.success ? 'Held!' : 'Darkness advances!'}
        </div>
      )}

      {/* Lantern bearer roll button */}
      {(isLanternBearer || (hasLantern && !state.lanternBearerId)) && !missionFailed && !recordOnly(state) && (
        <button
          className="btn btn-sm btn-warning w-full font-semibold min-h-[44px]"
          onClick={async () => {
            const dice = await holdBackDice(usesPerilDie);
            await rollHBtD(dice, { rolledBy: activeHero?.name || 'Hero', peril: usesPerilDie });
          }}
        >
          Roll Hold Back the Darkness
          {usesPerilDie && ' (Peril Die)'}
        </button>
      )}
      {/* The map comes first: it is what players open this page for. */}
      {activeHero && <section aria-label="Map" className="space-y-2">
        <h3 className="font-bold">Map</h3>
        {tileCount(state) > 0 ? <TileMap posse={posse} only={activeHeroId} locked={recordOnly(state)} />
          : <p>No tiles yet. The DM can tap Explore → Map → Draw Map Tile. The map and cards will appear here.</p>}
      </section>}

      <ModeSummary mission={m} posse={posse} />
      {missionById(m?.card) && <details><summary className="flex min-h-[44px] cursor-pointer items-center font-bold">Mission rules</summary>
        <MissionText mission={missionById(m.card)} /></details>}
      <AdventureLog mission={m} />
      <PlayerMap state={state} />
      <p>Hold Back the Darkness <strong>{holdTarget(state)}+</strong></p>
      <h3 className="font-bold">Depth Track</h3>
      {missionFailed && (
        <div className="bg-red-600 text-white font-bold text-center py-1.5 rounded text-sm">
          MISSION FAILED
        </div>
      )}

      {/* Compact track */}
      <div className="py-1">
        <div className="grid gap-x-1 gap-y-4" style={{gridTemplateColumns:'repeat(auto-fit,minmax(2.1rem,1fr))'}}>
          {Array.from({ length: state.trackLength + 1 }, (_, i) => (
            <TrackSpaceMini
              key={i}
              index={i}
              depth={state.depth}
              darkness={state.darkness}
              trackLength={state.trackLength}
              gdSpaces={state.growingDreadSpaces}
              bsSpaces={state.bloodSpatterSpaces}
            />
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex flex-wrap gap-2 text-sm">
        <span>P · Posse <strong>{spaceName(state.depth, state.trackLength)}</strong></span>
        <span>D · Darkness <strong>{spaceName(state.darkness, state.trackLength)}</strong></span>
        {lanternBearerName && <span>Lantern: <strong>{lanternBearerName}</strong></span>}
      </div>

    </div>
  );
}

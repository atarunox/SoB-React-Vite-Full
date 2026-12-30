import { loseLocations, mapTown } from '../../utils/overlandTowns';
import { usePosse } from '../../context/PosseContext';
import { sameTown } from '../../utils/inventoryExchange';
// src/components/DM/TownStayManager.jsx
//
// DM panel for managing the town stay lifecycle:
// - Day counter & advancement
// - Town Event Track (D6 roll: ≤ track → event + reset, > track → advance)
// - End Day flow (lodging, daily event reset)
// - End Town Stay / Leave Town
// - Debug mode for testing locations

import { FEUDAL_EVENTS, FEUDAL_HAZARDS } from '../../data/charts/feudalTownHazards';
import { useWorld } from '../../context/WorldContext';
import { newTownDay, noTown, townKind, townRules } from '../../utils/townTypes';
import TownVisitPanel from './TownVisitPanel';
import HazardRoll from './HazardRoll';
import { CAMP_HAZARDS, TOWN_EVENTS } from '../../data/charts/townHazards';
import { BLASTED_WASTES_TOWN_IDS, FEUDAL_VILLAGE_IDS, FRONTIER_TOWN_IDS, shopDataById } from '../../data/shopDataByID';
import { useAdventure } from '../../context/AdventureContext';
import React, { useState, useEffect, useCallback } from 'react';
import {
  loadTownState,
  saveTownState,
  startNewDay,
  rollTownEventCheck,
  advanceDarkness,
  resetDarkness,
  isDarknessFull,
  endTownStay,
  startNewTownStay,
  isTownStayActive,
  setDebugMode,
  isDebugMode,
  resetLocationEvent,
  resetAllLocationEvents,
  resetVisitsForToday,
  clearVisitsForToday,
  setLodgingForTomorrow,
  onTownStateChange,
} from '../../utils/townState';

import {
  clearEvent as clearEngineEvent,
  resetAllEvents as resetAllEngineEvents,
} from '../../utils/locationEventsEngine';

// Registered location IDs for the debug reset panel
const FEUDAL_IDS = [...FEUDAL_VILLAGE_IDS, 'villageCamp'].map((id) => ({ id, label: shopDataById[id].name }));
const LOCATION_IDS = [
  { id: 'blacksmith', label: 'Blacksmith' },
  { id: 'church', label: 'Church' },
  { id: 'saloon', label: 'Saloon' },
  { id: 'generalStore', label: 'General Store' },
  { id: 'docsOffice', label: "Doc's Office" },
  { id: 'sheriffsOffice', label: "Sheriff's Office" },
  { id: 'indianTradingPost', label: 'Indian Trading Post' },
  { id: 'streetMarket', label: 'Street Market' },
  { id: 'smugglersDen', label: "Smuggler's Den" },
  { id: 'mutantQuarter', label: 'Mutant Quarter' },
  { id: 'frontierOutpost', label: 'Frontier Outpost' },
  { id: 'gamblingHall', label: 'Gambling Hall' },
  { id: 'campSite', label: 'Camp Site' },
];

function TownSheet({ title, cancel, children }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="town-sheet" aria-label={title} ref={ref}
    onCancel={event=>{event.preventDefault(); cancel?.();}}>
    {children}
  </dialog>;
}

export default function TownStayManager({ posse = [], updateHero, travel, children }) {
  const trackRef = React.useRef(null);
  const jump = ref => ref?.current?.focus();
  const town = useAdventure();
  const {state:adventure, updateAdventure} = town;
  const {commitInventory} = usePosse();
  // Rail Town's Fresh Supplies are discarded if nobody bought them that day.
  const clearDaily = async (stay = false) => {
    const townStockDay = globalThis.crypto?.randomUUID?.() || String(Date.now());
    const saved = await commitInventory([],(_,latest)=>sameTown(adventure,latest) ? {
      heroes:[],town:{...newTownDay,townStockDay,townVisitCounts:{},...(stay && {townBought:[]}),
        townOffers:(latest.townOffers || []).filter(o=>o.kind!=='supplies')}
    } : null,town);
    if (!saved) window.alert('Town stock changed or could not sync. Check the current day before trying again.');
    return saved;
  };
  const { world } = useWorld() || {}, kind = townKind(adventure, world), feudal = kind === 'feudal', inn = feudal ? 'Inn' : 'Hotel';
  const townIds = { frontier: FRONTIER_TOWN_IDS, wastes: BLASTED_WASTES_TOWN_IDS, feudal: FEUDAL_VILLAGE_IDS }[kind];
  const eventDice = townRules(adventure).eventDice;
  const shut = adventure.townDestroyed || [];
  const [shutLog, setShutLog] = useState(null);
  const closeRandom = (result, stamp) => {
    const open = townIds.filter(id => id !== 'campSite' && !townRules(adventure).closed(id)), hit = [];
    const roll = 1 + Math.floor(Math.random() * 6), count = result.destroy === 'D3' ? Math.ceil(roll / 2) : 1;
    for (let i = 0; i < count && open.length; i++) hit.push(...open.splice(Math.floor(Math.random() * open.length), 1));
    updateAdventure({ townDestroyed: [...new Set([...shut, ...hit, ...(result.camp ? [feudal ? 'villageCamp' : 'campSite'] : [])])] });
    setShutLog({ stamp, text: `${result.closes ? 'Closed' : 'Burned down'}: ${[...hit, ...(result.camp ? [feudal ? 'villageCamp' : 'campSite'] : [])].map(id => (id === 'campSite' ? 'Camp Site' : shopDataById[id]?.name || id)).join(', ') || 'nothing left'}.` });
  };
  const chartMod = Number(loadTownState().stayMods?.hazardRollMod) || 0;
  const [ts, setTs] = useState(loadTownState);
  const [lastDarknessRoll, setLastDarknessRoll] = useState(null);
  const [showLodging, setShowLodging] = useState(false);
  const [lodgingChoices, setLodgingChoices] = useState({});
  const [payHotel, setPayHotel] = useState(true);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showNewStayConfirm, setShowNewStayConfirm] = useState(false);

  // Refresh from localStorage on external changes
  const refresh = useCallback(() => setTs(loadTownState()), []);
  useEffect(() => {
    const unsub = onTownStateChange(refresh);
    return unsub;
  }, [refresh]);

  const active = isTownStayActive(ts);
  const debug = isDebugMode(ts);
  const darknessFull = isDarknessFull(ts);

  // ---- Day Management ----

  const handleEndDay = () => {
    // If townStayEndsToday is set (e.g. Jailbreak), end the stay instead of advancing
    const cur = loadTownState();
    if (cur.townStayEndsToday) {
      setShowEndConfirm(true);
      return;
    }
    setShowLodging(true);
    // Pre-fill lodging choices with Hotel
    const choices = {};
    posse.forEach(h => {
      const id = h.id || h.localId;
      if (id && !cur.ejectedHeroes?.[id]) choices[id] = 'Hotel';
    });
    setLodgingChoices(choices);
  };

  // `lodging` is where each Hero slept: it carries into the new day, and the Hotel is paid.
  const clearVisits = (lodging = {}) => {
    for (const hero of posse) {
      const id = hero.id || hero.localId;
      if (id) updateHero?.({ id, lodging: lodging[id] || null, chosenLocation:null, isDone:false,
        ...(lodging[id] === 'Hotel' && payHotel ? { gold: Math.max(0, (Number(hero.gold) || 0) - 10) } : {}) });
    }
  };
  const broke = posse.filter(h => lodgingChoices[h.id || h.localId] === 'Hotel' && (Number(h.gold) || 0) < 10);

  const confirmEndDay = async () => {
    if (!await clearDaily()) return;
    let state = loadTownState();

    // Record lodging for each hero
    Object.entries(lodgingChoices).forEach(([heroId, choice]) => {
      state = setLodgingForTomorrow(state, heroId, choice);
    });

    // Start new day (increments counter, clears per-day state)
    startNewDay(state);
    // Every Location rolls a new event for the new day.
    resetAllLocationEvents();
    resetAllEngineEvents();

    clearVisits(lodgingChoices);

    setShowLodging(false);
    setLodgingChoices({});
    setLastDarknessRoll(null);
    refresh();
  };

  const handleRollTownEvent = () => {
    const state = loadTownState();
    const result = rollTownEventCheck(state, eventDice);
    setLastDarknessRoll(result);
    refresh();
  };

  const handleAdvanceDarkness = () => {
    const state = loadTownState();
    advanceDarkness(state, 1, 'dm_manual');
    refresh();
  };

  const handleReduceDarkness = () => {
    const state = loadTownState();
    state.darknessTrack = Math.max(1, (state.darknessTrack || 1) - 1);
    saveTownState(state);
    refresh();
  };

  // ---- Town Stay Lifecycle ----

  const handleEndTownStay = async () => {
    // Hexcrawl: what burned down in a Town on the map stays that way.
    const here = mapTown(adventure), gone = here?.town.locations?.filter(id => shut.includes(id)) || [];
    if (gone.length && window.confirm(`${gone.map(id => shopDataById[id]?.name || id).join(', ')} closed or Destroyed in ${here.name}. Gone for good? Cancel means it opens again.`)
      && !await town.editOverland(now => loseLocations(now, here.n, gone))) return;
    const state = loadTownState();
    endTownStay(state);
    updateAdventure(noTown);
    setShowEndConfirm(false);
    refresh();
  };

  const handleStartNewStay = async () => {
    if (!await clearDaily(true)) return;
    startNewTownStay();
    clearVisits();
    resetAllEngineEvents();
    setShowNewStayConfirm(false);
    setLastDarknessRoll(null);
    refresh();
  };

  // ---- Debug Mode ----

  const toggleDebug = () => {
    const state = loadTownState();
    setDebugMode(state, !debug);
    refresh();
  };

  const handleResetLocation = (shopId) => {
    resetLocationEvent(shopId);
    clearEngineEvent(shopId);
    refresh();
  };

  const handleResetAllLocations = () => {
    resetAllLocationEvents();
    resetAllEngineEvents();
    refresh();
  };

  const handleResetVisits = () => {
    resetVisitsForToday();
    // Also clear hero chosenLocation flags
    posse.forEach(h => {
      const id = h.id || h.localId;
      if (id && updateHero) {
        updateHero({ id, chosenLocation: '', isDone: false });
      }
    });
    refresh();
  };

  const handleResetDay = () => {
    const state = loadTownState();
    // Reset visits + daily event without advancing the day
    const day = state.day || 1;
    state.visitByDay[day] = {};
    state.dailyEventByDay[day] = { drawn: false, card: null, drawerId: null, at: null };
    state.dayMods = {};
    saveTownState(state);
    // Clear hero per-day flags
    posse.forEach(h => {
      const id = h.id || h.localId;
      if (id && updateHero) {
        updateHero({ id, chosenLocation: '', isDone: false, lodging: '' });
      }
    });
    refresh();
  };

  // ---- Town Event Track Visual ----
  const darknessBoxes = [];
  const max = ts.darknessMax || 6;
  const currentTrack = ts.darknessTrack || 1;
  for (let i = 1; i <= max; i++) {
    const filled = i <= currentTrack;
    const isCurrent = i === currentTrack;
    darknessBoxes.push(
      <div
        key={i}
        className={`w-8 h-8 rounded border-2 flex items-center justify-center text-sm font-bold transition-colors ${
          isCurrent
            ? 'bg-purple-800 border-purple-900 text-white ring-2 ring-purple-400'
            : filled
            ? 'bg-purple-300 border-purple-400 text-purple-800'
            : 'bg-gray-100 border-gray-300 text-gray-400'
        }`}
      >
        {i}
      </div>
    );
  }

  // Location events that have been rolled
  const rolledEvents = Object.keys(ts.locationEvents || {}).filter(
    k => ts.locationEvents[k]?.rolled
  );

  return (
    <div className="town-day">
      <header className="town-row">
        <div>
          <h2 className="sr-only">Town Phase</h2>
          <strong className="town-day-title">{active ? 'Day '+(ts.day || 1) : 'Town stay ended'}</strong>
          <p className="town-hint">Started {new Date(ts.startedAt).toLocaleDateString()}</p>
        </div>
        <button className="btn" onClick={()=>jump(trackRef)}>Track {currentTrack}/{max}</button>
        <button className="btn" onClick={()=>jump(travel)}>Travel</button>
      </header>
      {active && darknessFull && <strong role="alert">Darkness full · Heroes must leave!</strong>}

      {/* ====== ACTIVE ALERTS ====== */}
      {active && (ts.townStayEndsToday || ts.globalRules?.allWantedThisStay || ts.globalRules?.noGritNextAdventure || ts.nextAdventure) && (
        <div className="p-3 rounded border-2 border-red-400 bg-red-50 space-y-1">
          <h3 className="font-bold text-sm text-red-800">Active Town Alerts</h3>
          {ts.townStayEndsToday && (
            <div className="text-sm text-red-700 flex items-center gap-1">
              <span className="font-bold">TOWN STAY ENDS TODAY</span> — Heroes must leave at end of day.
            </div>
          )}
          {ts.nextAdventure === 'Town:Jailbreak' && (
            <div className="text-sm text-red-700">
              <span className="font-bold">Next Adventure:</span> Town Jailbreak
            </div>
          )}
          {ts.globalRules?.noGritNextAdventure && (
            <div className="text-sm text-red-700">
              <span className="font-bold">NO GRIT</span> — All Heroes start next Adventure with 0 Grit.
            </div>
          )}
          {ts.globalRules?.allWantedThisStay && (
            <div className="text-sm text-orange-700">
              <span className="font-bold">ALL HEROES WANTED</span> — Until end of this Town Stay.
            </div>
          )}
        </div>
      )}

      <React.Fragment key={JSON.stringify(["type",ts.arrivalId,ts.startedAt,ts.day])}>{children}</React.Fragment>
      {active && <TownVisitPanel key={JSON.stringify([ts.arrivalId,ts.startedAt,ts.day])} onEndDay={handleEndDay} posse={posse} />}

      {/* ====== TOWN EVENT TRACK ====== */}
      <div className="town-box" ref={trackRef} tabIndex={-1}>
        <div className="town-row">
          <h3 className="font-bold text-base">Town Event Track</h3>
          <span className="text-sm text-gray-600">
            Level {currentTrack} / {max}
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-2">
          End of day: roll D6. Roll ≤ {currentTrack} → Town Event triggers (track resets to 1).
          Roll &gt; {currentTrack} → no event (track advances +1). No Grit allowed.
        </p>

        <div className="flex gap-1 flex-wrap mb-3">
          {darknessBoxes}
        </div>

        {active && (
          <div className="town-pair track-actions">
            <button
              className="btn btn-sm btn-primary"
              onClick={handleRollTownEvent}
              title={`Roll D6 — ≤${currentTrack} triggers Town Event`}
            >
              Roll Town Event Check (D6)
            </button>
            <button
              className="btn btn-sm btn-outline"
              onClick={handleAdvanceDarkness}
              title="Manually advance track by 1"
            >
              +1 Track
            </button>
            <button
              className="btn btn-sm btn-outline"
              onClick={handleReduceDarkness}
              title="Reduce track by 1"
              disabled={currentTrack <= 1}
            >
              -1 Track
            </button>
          </div>
        )}

        {lastDarknessRoll && (
          <div className={`mt-2 p-2 rounded text-sm ${
            lastDarknessRoll.townEvent
              ? 'bg-red-100 text-red-800 border border-red-300'
              : 'bg-green-100 text-green-800'
          }`}>
            {!lastDarknessRoll.skipped && <>Rolled <strong>[{(lastDarknessRoll.rolls || [lastDarknessRoll.roll]).join(', ')}]</strong> vs track level {lastDarknessRoll.trackWas} —{' '}</>}
            {lastDarknessRoll.skipped ? 'The Sound of Bugles: no Town Event roll today.' : lastDarknessRoll.townEvent
              ? `TOWN EVENT!${lastDarknessRoll.events > 1 ? ' Both dice: two events!' : ''} Roll 2D6${ts.stayMods?.hazardRollMod ? ' - 1 (Ambushed Caravan)' : ''} on the Town Event Chart below. Track resets to 1.`
              : `Safe! Track advances to ${lastDarknessRoll.newLevel}.`}
          </div>
        )}

        {active && <div className="mt-3"><h4 className="font-bold">Town Event Chart</h4>
          <HazardRoll chart={feudal ? FEUDAL_EVENTS : TOWN_EVENTS} label="Town Event" mod={chartMod} modText="Ambushed Caravan">
            {(result, stamp) => <>
              {result.destroy && (shutLog?.stamp === stamp ? <p role="status">{shutLog.text}</p> :
                <button type="button" className="btn min-h-[44px]" onClick={() => closeRandom(result, stamp)}>{result.closes ? 'Close a Random Location' : 'Burn down D3 Random Locations'}</button>)}
              {result.prices && (shutLog?.stamp === stamp ? <p role="status">{shutLog.text}</p> :
                <button type="button" className="btn min-h-[44px]" onClick={() => { updateAdventure({ townPriceUp: (Number(adventure.townPriceUp) || 0) + result.prices }); setShutLog({ stamp, text: 'Shop prices raised by $50. Add $50 to services yourself.' }); }}>Raise all shop prices $50</button>)}
            </>}
          </HazardRoll></div>}
        {!adventure.townType && shut.length > 0 && <div className="mt-2"><p className="font-semibold">Closed Locations</p><p className="text-sm">Tap one to open it again.</p>
          <div className="flex flex-wrap gap-2">{shut.map(id => <button key={id} type="button" className="btn min-h-[44px]" onClick={() => updateAdventure({ townDestroyed: shut.filter(x => x !== id) })}>{id === 'campSite' ? 'Camp Site' : shopDataById[id]?.name || id}</button>)}</div></div>}
        {Number(adventure.townPriceUp) > 0 && <p className="mt-2 text-sm">Shop prices are +${adventure.townPriceUp}. <button type="button" className="btn min-h-[44px]" onClick={() => updateAdventure({ townPriceUp: 0 })}>Back to normal</button></p>}

        {darknessFull && active && (
          <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800 font-medium">
            Track at maximum! Town Event is almost certain. Heroes should leave town.
          </div>
        )}
      </div>

      {/* ====== CAMP SITE HAZARD ====== */}
      {active && <div className="town-box">
        <h3>Camp Site Hazard</h3>
        <p className="text-sm">Every Hero that sleeps at the Camp Site rolls once before their Day in Town. A Hero with a Tent adds 1.</p>
        <HazardRoll chart={feudal ? FEUDAL_HAZARDS : CAMP_HAZARDS} label="Camp Hazard" mod={chartMod} modText="Ambushed Caravan" />
      </div>}

      {/* ====== DAY CONTROLS ====== */}
      {active && (
        <div className="town-box">
          <h3>Finish the day</h3>
          <div className="town-pair">
            <button
              className="btn btn-sm btn-accent"
              onClick={handleEndDay}
            >
              End Day {ts.day || 1}
            </button>
            <button
              className="btn btn-sm btn-error btn-outline"
              onClick={() => setShowEndConfirm(true)}
            >
              Leave Town
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            After Day 1, check for a Town Event before ending the day. End Day opens lodging choices. Leave Town ends the stay.
          </p>
        </div>
      )}

      {/* ====== TOWN STAY OVER — START NEW ====== */}
      {!active && (
        <div className="p-3 rounded border bg-white/80">
          <button
            className="btn btn-sm btn-success"
            onClick={() => setShowNewStayConfirm(true)}
          >
            Start New Town Stay
          </button>
          <p className="text-xs text-gray-500 mt-2">
            Resets day counter, darkness track, all location events, visits, and modifiers.
          </p>
        </div>
      )}

      {/* ====== HERO VISIT STATUS ====== */}
      {active && posse.length > 0 && (
        <details className="town-box">
          <summary>Recorded visits &amp; lodging · Day {ts.day || 1}</summary>
          <div className="space-y-1">
            {posse.map(h => {
              const hid = h.id || h.localId;
              const visit = ts.visitByDay?.[ts.day]?.[hid];
              const lodging = ts.lodgingByDay?.[ts.day]?.[hid];
              const ejected = ts.ejectedHeroes?.[hid];
              return (
                <div key={hid} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium w-full">{h.name}</span>
                  {ejected ? (
                    <span className="text-red-600 text-xs">Ejected from town</span>
                  ) : (
                    <>
                      <span className="text-gray-500">
                        {visit ? `Visiting: ${visit.shopId}` : 'No visit yet'}
                      </span>
                      {lodging && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                          {lodging}
                        </span>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </details>
      )}

      {/* ====== DARKNESS LOG ====== */}
      {(ts.darknessLog || []).length > 0 && (
        <details className="p-3 rounded border bg-white/80">
          <summary className="font-bold text-sm cursor-pointer">
            Town Event Log ({ts.darknessLog.length} entries)
          </summary>
          <div className="mt-2 space-y-1 text-xs max-h-40 overflow-y-auto">
            {[...ts.darknessLog].reverse().map((entry, i) => (
              <div key={i} className="flex gap-2">
                <span className="text-gray-400">Day {entry.day}</span>
                {entry.roll != null && (
                  <span>
                    Rolled [{entry.roll}] vs {entry.trackWas ?? '?'} —{' '}
                    {entry.townEvent ? 'TOWN EVENT (reset to 1)' : `Safe (track → ${entry.newLevel})`}
                  </span>
                )}
                {entry.amount != null && (
                  <span>+{entry.amount} ({entry.reason})</span>
                )}
              </div>
            ))}
          </div>
        </details>
      )}

      {/* ====== DEBUG MODE ====== */}
      <div className={`p-3 rounded border-2 ${debug ? 'border-orange-400 bg-orange-50' : 'border-gray-200 bg-white/80'}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-base">
            Debug Mode {debug && <span className="text-orange-600 text-sm">(Active)</span>}
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="toggle toggle-warning"
              checked={debug}
              onChange={toggleDebug}
            />
            <span className="text-sm">{debug ? 'ON' : 'OFF'}</span>
          </label>
        </div>

        {debug && (
          <div className="space-y-3">
            <p className="text-xs text-orange-700">
              Debug mode lets you reset location events and visits for testing without ending the day.
            </p>

            {/* Quick actions */}
            <div className="flex gap-2 flex-wrap">
              <button
                className="btn btn-xs btn-warning"
                onClick={handleResetVisits}
              >
                Reset Today's Visits
              </button>
              <button
                className="btn btn-xs btn-warning"
                onClick={handleResetDay}
              >
                Reset Entire Day
              </button>
              <button
                className="btn btn-xs btn-error"
                onClick={handleResetAllLocations}
              >
                Reset All Location Events
              </button>
            </div>

            {/* Per-location reset */}
            <div>
              <h4 className="text-sm font-semibold mb-1">Reset Individual Locations</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                {(feudal ? FEUDAL_IDS : LOCATION_IDS).map(loc => {
                  const hasEvent = ts.locationEvents?.[loc.id]?.rolled;
                  return (
                    <button
                      key={loc.id}
                      className={`btn btn-xs ${hasEvent ? 'btn-warning' : 'btn-ghost'}`}
                      onClick={() => handleResetLocation(loc.id)}
                      disabled={!hasEvent}
                      title={hasEvent ? `Reset ${loc.label} event` : `${loc.label} — no event rolled`}
                    >
                      {loc.label}
                      {hasEvent && ' ✕'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rolled events summary */}
            {rolledEvents.length > 0 && (
              <div className="text-xs text-gray-600">
                <strong>Rolled events:</strong>{' '}
                {rolledEvents.map(k => {
                  const ev = ts.locationEvents[k];
                  const label = [...LOCATION_IDS, ...FEUDAL_IDS].find(l => l.id === k)?.label || k;
                  return `${label} (roll: ${ev.result?.roll ?? '?'})`;
                }).join(', ')}
              </div>
            )}

            {/* Manual darkness reset */}
            <div className="flex gap-2 items-center">
              <button
                className="btn btn-xs btn-outline"
                onClick={() => {
                  const state = loadTownState();
                  resetDarkness(state);
                  refresh();
                }}
              >
                Reset Town Event Track
              </button>
              <span className="text-xs text-gray-500">Resets track back to 1</span>
            </div>
          </div>
        )}
      </div>

      {/* ====== LODGING MODAL ====== */}
      {showLodging && (
        <TownSheet title="Choose lodging" cancel={()=>setShowLodging(false)}>
            <h3 className="font-bold text-lg mb-3">
              End of Day {ts.day || 1} — Choose Lodging
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              {inn} costs $10 per hero (safe, no hazard roll).
              Camp is free but each hero must roll on the Camp Site Hazard Chart in this Town tab.
            </p>
            <div className="space-y-2">
              {posse.map(h => {
                const hid = h.id || h.localId;
                const ejected = ts.ejectedHeroes?.[hid];
                if (ejected) return null;
                return (
                  <div key={hid} role="group" aria-label={h.name+' lodging'} className="lodging-choice">
                    <strong>{h.name}</strong>
                    <div className="flex gap-2">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`lodging-${hid}`}
                          value="Hotel"
                          checked={(lodgingChoices[hid] || 'Hotel') === 'Hotel'}
                          onChange={() => setLodgingChoices(p => ({ ...p, [hid]: 'Hotel' }))}
                        />
                        <span className="text-sm">{inn} ($10)</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name={`lodging-${hid}`}
                          value="Camp"
                          checked={lodgingChoices[hid] === 'Camp'}
                          onChange={() => setLodgingChoices(p => ({ ...p, [hid]: 'Camp' }))}
                        />
                        <span className="text-sm">Camp (Free)</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
            <label className="flex min-h-[44px] items-center gap-2">
              <input type="checkbox" className="h-6 w-6" checked={payHotel} onChange={e => setPayHotel(e.target.checked)} />
              <span>Take the $10 from each Hero at the {inn}</span>
            </label>
            {payHotel && broke.length > 0 && <p role="alert">{broke.map(h => h.name).join(', ')} {broke.length === 1 ? 'has' : 'have'} less than $10.</p>}
            <div className="town-sheet-actions">
              <strong>{inn} total · ${Object.values(lodgingChoices).filter(v=>v==='Hotel').length*10}</strong>
              <button className="btn btn-sm btn-success" onClick={confirmEndDay}>
                Confirm & Start Day {(ts.day || 1) + 1}
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowLodging(false)}>
                Cancel
              </button>
            </div>
        </TownSheet>
      )}

      {/* ====== END TOWN STAY CONFIRMATION ====== */}
      {showEndConfirm && (
        <TownSheet title="Leave Town" cancel={ts.townStayEndsToday ? null : ()=>setShowEndConfirm(false)}>
            <h3 className="font-bold text-lg mb-2">
              {ts.townStayEndsToday ? 'Town Stay Ends Today!' : 'Leave Town?'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {ts.townStayEndsToday ? (
                <>
                  The Town Stay was forced to end today
                  {ts.nextAdventure === 'Town:Jailbreak' && ' — Jailbreak adventure is next'}
                  {ts.globalRules?.noGritNextAdventure && ' — all Heroes start the next Adventure with NO Grit'}
                  . You must still roll for Town Event before leaving.
                </>
              ) : (
                'This will end the current town stay. Heroes will leave town and the town stay state will be marked as inactive.'
              )}
            </p>
            <div className="flex gap-2">
              <button className="btn btn-sm btn-error" onClick={handleEndTownStay}>
                Leave Town
              </button>
              {!ts.townStayEndsToday && (
                <button className="btn btn-sm btn-ghost" onClick={() => setShowEndConfirm(false)}>
                  Cancel
                </button>
              )}
            </div>
        </TownSheet>
      )}

      {/* ====== NEW TOWN STAY CONFIRMATION ====== */}
      {showNewStayConfirm && (
        <TownSheet title="Start New Town Stay" cancel={()=>setShowNewStayConfirm(false)}>
            <h3 className="font-bold text-lg mb-2">Start New Town Stay?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will reset everything: day counter, darkness track,
              all location events, visits, and modifiers.
            </p>
            <div className="flex gap-2">
              <button className="btn btn-sm btn-success" onClick={handleStartNewStay}>
                Start Fresh
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowNewStayConfirm(false)}>
                Cancel
              </button>
            </div>
        </TownSheet>
      )}
    </div>
  );
}

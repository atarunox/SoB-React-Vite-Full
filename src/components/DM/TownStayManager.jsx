// src/components/DM/TownStayManager.jsx
//
// DM panel for managing the town stay lifecycle:
// - Day counter & advancement
// - Town Event Track (D6 roll: ≤ track → event + reset, > track → advance)
// - End Day flow (lodging, daily event reset)
// - End Town Stay / Leave Town
// - Debug mode for testing locations

import { newTownDay, noTown, townRules } from '../../utils/townTypes';
import TownVisitPanel from './TownVisitPanel';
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

export default function TownStayManager({ posse = [], updateHero }) {
  const {state:adventure, updateAdventure} = useAdventure();
  // Rail Town's Fresh Supplies are discarded if nobody bought them that day.
  const clearDaily = () => updateAdventure(s => ({...s, ...newTownDay, townOffers:(s.townOffers || []).filter(o => o.kind !== 'supplies')}));
  const eventDice = townRules(adventure).eventDice;
  const [ts, setTs] = useState(loadTownState);
  const [lastDarknessRoll, setLastDarknessRoll] = useState(null);
  const [showLodging, setShowLodging] = useState(false);
  const [lodgingChoices, setLodgingChoices] = useState({});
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

  const clearVisits = () => {
    for (const hero of posse) {
      const id = hero.id || hero.localId;
      if (id) updateHero?.({ id, lodging:null, chosenLocation:null, isDone:false });
    }
  };

  const confirmEndDay = () => {
    let state = loadTownState();

    // Record lodging for each hero
    Object.entries(lodgingChoices).forEach(([heroId, choice]) => {
      state = setLodgingForTomorrow(state, heroId, choice);
    });

    // Start new day (increments counter, clears per-day state)
    startNewDay(state);
    clearDaily();
    // Every Location rolls a new event for the new day.
    resetAllLocationEvents();
    resetAllEngineEvents();

    clearVisits();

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

  const handleEndTownStay = () => {
    const state = loadTownState();
    endTownStay(state);
    updateAdventure(noTown);
    setShowEndConfirm(false);
    refresh();
  };

  const handleStartNewStay = () => {
    startNewTownStay();
    clearVisits();
    clearDaily();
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
    <div className="space-y-4">
      {/* ====== STATUS HEADER ====== */}
      <div className={`p-3 rounded border-2 ${
        !active ? 'bg-red-50 border-red-300' :
        darknessFull ? 'bg-yellow-50 border-yellow-400' :
        'bg-green-50 border-green-300'
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="font-bold text-lg">
              {!active ? 'Town Stay Ended' :
               darknessFull ? 'Darkness Full — Heroes Must Leave!' :
               `Day ${ts.day || 1}`}
            </span>
            <span className="ml-3 text-sm text-gray-600">
              Started {new Date(ts.startedAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {active && (
              <span className="text-xs px-2 py-1 rounded-full bg-green-200 text-green-800 font-medium">
                Town Stay Active
              </span>
            )}
            {!active && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-200 text-red-800 font-medium">
                Left Town
              </span>
            )}
          </div>
        </div>
      </div>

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

      {active && <TownVisitPanel key={JSON.stringify([ts.arrivalId,ts.startedAt,ts.day])} onEndDay={handleEndDay} posse={posse} />}

      {/* ====== TOWN EVENT TRACK ====== */}
      <div className="p-3 rounded border bg-white/80">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-bold text-base">Town Event Track</h3>
          <span className="text-sm text-gray-600">
            Level {currentTrack} / {max}
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-2">
          End of day: roll D6. Roll ≤ {currentTrack} → Town Event triggers (track resets to 1).
          Roll &gt; {currentTrack} → no event (track advances +1). No Grit allowed.
        </p>

        <div className="flex gap-1 mb-3">
          {darknessBoxes}
        </div>

        {active && (
          <div className="flex gap-2 flex-wrap items-center">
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
              ? `TOWN EVENT!${lastDarknessRoll.events > 1 ? ' Both dice: two events!' : ''} Roll 2D6${ts.stayMods?.hazardRollMod ? ' - 1 (Ambushed Caravan)' : ''} on your printed Town Event Chart. Track resets to 1.`
              : `Safe! Track advances to ${lastDarknessRoll.newLevel}.`}
          </div>
        )}

        {darknessFull && active && (
          <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800 font-medium">
            Track at maximum! Town Event is almost certain. Heroes should leave town.
          </div>
        )}
      </div>

      {/* ====== DAY CONTROLS ====== */}
      {active && (
        <div className="p-3 rounded border bg-white/80">
          <h3 className="font-bold text-base mb-2">Day Management</h3>
          <div className="flex gap-2 flex-wrap">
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
            End Day: choose lodging (Hotel $10 / Camp free), advance to next day.
            Use "Roll Town Event Check" at end of each day (after Day 1). Leave Town ends the stay.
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
        <div className="p-3 rounded border bg-white/80">
          <h3 className="font-bold text-base mb-2">Hero Status — Day {ts.day || 1}</h3>
          <div className="space-y-1">
            {posse.map(h => {
              const hid = h.id || h.localId;
              const visit = ts.visitByDay?.[ts.day]?.[hid];
              const lodging = ts.lodgingByDay?.[ts.day]?.[hid];
              const ejected = ts.ejectedHeroes?.[hid];
              return (
                <div key={hid} className="flex items-center gap-2 text-sm">
                  <span className="font-medium w-28 truncate">{h.name}</span>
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
        </div>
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
                {LOCATION_IDS.map(loc => {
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
                  const label = LOCATION_IDS.find(l => l.id === k)?.label || k;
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
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-5 w-full max-w-md shadow-xl max-h-[80dvh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-3">
              End of Day {ts.day || 1} — Choose Lodging
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              Hotel costs $10 per hero (safe, no hazard roll).
              Camp is free but each hero must roll 2D6 on the Camp Site Hazard Chart.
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
                        <span className="text-sm">Hotel ($10)</span>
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
            <div className="flex gap-2 mt-4">
              <button className="btn btn-sm btn-success" onClick={confirmEndDay}>
                Confirm & Start Day {(ts.day || 1) + 1}
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowLodging(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====== END TOWN STAY CONFIRMATION ====== */}
      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-5 w-full max-w-sm shadow-xl">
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
          </div>
        </div>
      )}

      {/* ====== NEW TOWN STAY CONFIRMATION ====== */}
      {showNewStayConfirm && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-5 w-full max-w-sm shadow-xl">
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
          </div>
        </div>
      )}
    </div>
  );
}

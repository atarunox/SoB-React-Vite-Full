import './Explore.css';
import { exploreDice } from './exploreDice';
import { maxGritOf } from '../../utils/heroConditions';
import { TrustyLantern } from '../OneShotShop';
import { InnerDarkness } from '../TransformCurse';
import { curseOf } from '../../utils/transformCurses';
import { startAdventure, endAdventure as settleHero, endPatches } from '../../utils/adventureEffects';
import { useHouseRules } from '../../utils/houseRules';
import { journeyChange } from '../../utils/mission.mjs';
import { lanternOf } from '../../utils/positions';
import { missionById, missionWorld } from '../../data/missions';
import { homeOf } from '../../utils/threatDraw';
import { startModes } from '../../utils/adventureModes';
import { resizeTrack, trackForLength, spaceName, darknessWon, holdTarget, missionStart, shortSpace } from '../../utils/depthTrack';
import { closed, leaveMine, overlandOf, siteAt, visitResult } from '../../utils/overland';
import { cardIdOf } from '../../utils/items';
import { holdBackDice } from '../../utils/holdBack';
import DepthEventCard from './DepthEventCard';
import AdventureJourney, { MissionSetup } from './AdventureJourney';
import React, { useState, useMemo, useCallback } from 'react';
import { ruinousNightmareDeck } from '../../data/ruinousNightmares';
import { useWorld } from '../../context/WorldContext';
import { useAdventure } from '../../context/AdventureContext';

const DEFAULT_MODIFIERS = { nightmare: { enabled: false, level: 1 } };

// Shuffle a copy and take the first n.
function drawN(deck, n) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.max(0, n));
}
import { usePosse } from '../../context/PosseContext';
import { useCombatState } from '../../hooks/useCombatState';

const LANTERN_ABILITIES = {
  mining_lantern: { label: 'Mining Lantern', desc: 'Once/turn: spend 2 Grit to reroll HBtD', reroll: true, gritCost: 2 },
  explorers_lantern: { label: "Explorer's Lantern", desc: 'Once/turn: 1 Grit + D6 Horror to re-draw exploration token', reroll: false },
  lantern_of_shadows: { label: 'Lantern of Shadows', desc: 'Once/adventure: prevent Darkness card draw on failed HBtD; enemies -1 Init on your tile', blockDraw: true },
  mine_void_lantern: { label: 'Void Lantern', desc: 'Use Peril Die for HBtD; doubles = D6 Horror Hits to bearer + 1 to others', perilDie: true },
};

function TrackSpace({ index, depth, darkness, trackLength, gdSpaces, bsSpaces }) {
  const isParty = index === depth;
  const isDarkness = index === darkness;
  const isGD = gdSpaces.includes(index);
  const isBS = bsSpaces.includes(index);
  const pastDarkness = index > darkness;

  let bg = 'bg-gray-100';
  if (isGD) bg = 'bg-purple-100 border-purple-300';
  else if (isBS) bg = 'bg-red-50 border-red-200';
  if (pastDarkness) bg = 'bg-gray-800';

  return (
    <div className={`relative flex flex-col items-center justify-center w-10 h-14 rounded border text-xs font-mono shrink-0 ${bg}`}>
      <span className={`text-xs ${pastDarkness ? 'text-white' : 'text-gray-800'}`}>{index === 0 ? 'In' : index === trackLength ? '★' : shortSpace(index, trackLength)}</span>
      {isGD && <span className="text-[10px] text-purple-800">GD</span>}
      {isBS && <span className="text-[10px] text-red-800">BS</span>}
      {isParty && (
        <div className="absolute -top-2 w-5 h-5 rounded-full bg-blue-500 border-2 border-blue-700 flex items-center justify-center text-white text-[9px] font-bold shadow">P</div>
      )}
      {isDarkness && (
        <div className="absolute -bottom-2 w-5 h-5 rounded-full bg-red-600 border-2 border-red-800 flex items-center justify-center text-white text-[9px] font-bold shadow">D</div>
      )}
    </div>
  );
}

function RollResult({ lastRoll }) {
  if (!lastRoll) return null;
  const age = Date.now() - (lastRoll.timestamp || 0);
  if (age > 60000) return null;

  return (
    <div className={`rounded-lg p-3 text-sm font-medium ${lastRoll.success ? 'bg-green-100 border border-green-300 text-green-800' : 'bg-red-100 border border-red-300 text-red-800'}`}>
      <div className="flex items-center justify-between">
        <span>
          {lastRoll.double ? `Double ${lastRoll.double}s! Depth Event. Darkness does not move.` : lastRoll.success ? 'Darkness held!' : 'Darkness advances!'}
          {' '}Rolled <strong>{lastRoll.roll}</strong> vs {lastRoll.threshold}+
          {lastRoll.diceType === 'peril' && ' (Peril Die)'}
        </span>
        <span className="text-xs opacity-70">by {lastRoll.rolledBy}</span>
      </div>
      {lastRoll.landedOnGD && (
        <div className="mt-1 text-purple-700 font-semibold">Darkness landed on Growing Dread space — draw a Growing Dread card!</div>
      )}
      {lastRoll.landedOnBS && (
        <div className="mt-1 text-red-700 font-semibold">Darkness landed on Blood Spatter space — draw a Darkness card!</div>
      )}
    </div>
  );
}

import { startingRevives } from '../../utils/knockedOut';
export default function DMAdventureTracker({ posse: posseProp = [], world, openDrawer, diceMode, changeDice }) {
  const formId = React.useId();
  const adventure = useAdventure();
  const { battle } = useCombatState();
  if (!adventure) return null;
  const { setWorld } = useWorld() || {};
  const { state, updateAdventure, advanceDepth, retreatDepth, resetAdventure, endAdventure } = adventure;
  const { posse: roster, updateHero, saveAwards } = usePosse();
  const [showConfig, setShowConfig] = useState(false);
  const [ending, setEnding] = useState(false);
  const [configDraft, setConfigDraft] = useState({});
  // A Mission's own Hold Back the Darkness target ends with that Mission.
  const lastMission = missionById(state.mission?.card);
  const normalHold = lastMission?.hold ? 7 : state.hbtdThreshold;
  const [drawnNightmares, setDrawnNightmares] = useState([]);

  const nightmareDraft = configDraft.modifiers?.nightmare ?? state.modifiers?.nightmare ?? DEFAULT_MODIFIERS.nightmare;
  const setNightmareDraft = (patch) => setConfigDraft(p => ({
    ...p,
    modifiers: { ...(p.modifiers ?? state.modifiers ?? DEFAULT_MODIFIERS), nightmare: { ...nightmareDraft, ...patch } },
  }));
  const activeNightmare = state.modifiers?.nightmare ?? DEFAULT_MODIFIERS.nightmare;
  const lanternUsedThisTurn = !!state.lastRoll?.rerolled;

  const posse = posseProp;

  const lanternBearers = useMemo(() => {
    return posse.map(hero => {
      const lantern = lanternOf(hero);
      return lantern ? { heroId: hero.id || hero.localId, heroName: hero.name, lantern } : null;
    }).filter(Boolean);
  }, [posse]);

  const currentBearer = useMemo(() => {
    if (!state.lanternBearerId) return lanternBearers[0] || null;
    return lanternBearers.find(b => b.heroId === state.lanternBearerId) || lanternBearers[0] || null;
  }, [state.lanternBearerId, lanternBearers]);

  const lanternAbility = LANTERN_ABILITIES[cardIdOf(currentBearer?.lantern)];
  const usesPerilDie = lanternAbility?.perilDie || false;

  const manual = diceMode === 'manual';
  const rollDarkness = useCallback(async (dice, payment = null) => {
    const rolled = dice || await holdBackDice(usesPerilDie);
    return adventure.rollHBtD(rolled, {rolledBy:currentBearer?.heroName || 'DM',peril:usesPerilDie,reroll:!!payment},payment,saveAwards);
  }, [adventure, currentBearer, usesPerilDie, saveAwards]);
  const handleRoll = useCallback(() => {
    const dice = manual && exploreDice(2,'Hold Back the Darkness',usesPerilDie);
    if (manual && !dice) return;
    rollDarkness(dice);
  }, [rollDarkness, usesPerilDie, manual]);

  const { startingGrit, hexEnabled } = useHouseRules();
  const overland = overlandOf(state);
  // Hexcrawl: the Mine picked, or the one the Posse stands at.
  const at = siteAt(overland.party), mine = !hexEnabled ? null : configDraft.mine ?? (at?.kind === 'mine' && !closed(overland,at.n) ? at.n : null);
  const [startNotes, setStartNotes] = useState([]);
  const [starting,setStarting] = useState(false);
  const length = configDraft.trackLength ?? 16;
  const start = missionStart(missionById(configDraft.card),posse.length,length);
  const invalidLength = !Number.isInteger(length) || length < 6 || length > 20;
  const tooShort = Object.values(start).some(n=>n<=0);
  const mineClosed = !!mine && closed(overland,mine);
  async function handleStartAdventure() {
    if (starting || invalidLength || tooShort || mineClosed) return;
    setStarting(true);
    // The last Adventure may have ended past a Gate. A Mine starts in the Mines.
    const printed = missionById(configDraft.card);
    const begins = missionWorld(printed) || (world === 'Forbidden Fortress' && /Mine Entrance/.test(printed?.setup) ? 'Mines'
      : mine && (!printed || /Mine Entrance/.test(printed.setup)) ? 'Mines' : world);
    const config = {
      start,
      home: homeOf(begins),
      ...configDraft,
      revives: startingRevives(posse.length),
      mine: mine || null, saved: !!mine && configDraft.saved !== false,
      modes: startModes(configDraft.modes, posse, Math.random, configDraft.card),
      lanternBearerId: state.lanternBearerId,
      ...trackForLength(length),
      hbtdThreshold: configDraft.hbtdThreshold || normalHold,
      modifiers: configDraft.modifiers ?? state.modifiers ?? DEFAULT_MODIFIERS,
    };
    const updates = await resetAdventure(config, posse, (hero, id) => ({
      id:hero.id || hero.localId, name:hero.name,
      ...startAdventure(hero, {gritToMax:startingGrit === 'max'}, id),
    }), saveAwards);
    setStarting(false);
    if (!updates) return;
    if (begins !== world) setWorld?.(begins);
    setStartNotes(updates.map(({name,patch,log,remind})=>({name,grit:patch.currentGrit,log,remind})));
    setDrawnNightmares([]);
    setConfigDraft(p => ({...p,mine:undefined,saved:undefined}));
  }

  const handleRerollHBtD = useCallback(() => {
    if (!currentBearer || !lanternAbility?.reroll) return;
    const heroId = currentBearer.heroId;
    const hero = posse.find(h => (h.id || h.localId) === heroId);
    if (!hero) return;

    const currentGrit = Number(hero.currentGrit ?? hero.Grit ?? 0);
    const gritCost = lanternAbility.gritCost || 1;

    if (currentGrit < gritCost) {
      alert(`Not enough Grit! Need ${gritCost}, have ${currentGrit}.`);
      return;
    }

    const dice = manual && exploreDice(2,'Reroll darkness',usesPerilDie);
    if (manual && !dice) return;
    rollDarkness(dice, {id:heroId, hero, cost:gritCost});
  }, [currentBearer, lanternAbility, posse, rollDarkness, usesPerilDie, manual]);

  const missionFailed = darknessWon(state) && state.active;
  const dangerZone = state.darkness <= 2 && !darknessWon(state) && !lastMission?.flee && state.active;

  // Not active — show setup screen
  if (!state.active) {
    return (
      <div className="dm-explore explore-setup">
        <header><h2>New adventure</h2><p>{world} · {posse.length} {posse.length===1?'hero':'heroes'}</p></header>
        <MissionSetup draft={configDraft} setDraft={setConfigDraft} previous={state.mission} normalHold={normalHold} heroes={posse} />
        <details className="explore-box">
          <summary>Adventure settings · {(configDraft.trackLength ?? 16) - 1} numbered spaces</summary>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={formId+'-track-length'} className="text-xs font-semibold text-gray-600">Track Length</label>
            <input id={formId+'-track-length'}
              type="number"
              className="input input-sm w-full"
              value={configDraft.trackLength ?? 16}
              onChange={e => setConfigDraft(p => ({ ...p, trackLength: Number(e.target.value) || 16 }))}
              min={6} max={20}
            />
          </div>
          <div>
            <label htmlFor={formId+'-darkness-target'} className="text-xs font-semibold text-gray-600">Darkness target, first Stage</label>
            <input id={formId+'-darkness-target'}
              type="number"
              className="input input-sm w-full"
              value={configDraft.hbtdThreshold ?? normalHold}
              onChange={e => setConfigDraft(p => ({ ...p, hbtdThreshold: Number(e.target.value) || 7 }))}
              min={4} max={12}
            />
          </div>
        </div>

        {lanternBearers.length > 0 && (
          <div>
            <label htmlFor={formId+'-lantern-bearer'} className="text-xs font-semibold text-gray-600">Lantern Bearer</label>
            <select id={formId+'-lantern-bearer'}
              className="select select-sm w-full"
              value={state.lanternBearerId || ''}
              onChange={e => updateAdventure({ lanternBearerId: e.target.value || null })}
            >
              <option value="">Auto-detect</option>
              {lanternBearers.map(b => (
                <option key={b.heroId} value={b.heroId}>{b.heroName} — {b.lantern.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Run modifiers */}
        <div className="border-t pt-3">
          <label className="text-xs font-semibold text-gray-600">Run Modifiers</label>
          <div className="mt-1 rounded border border-gray-200 p-2 space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={!!nightmareDraft.enabled}
                onChange={e => setNightmareDraft({ enabled: e.target.checked })}
              />
              ☠ Ruinous Nightmares
            </label>
            {nightmareDraft.enabled && (
              <div className="pl-6 flex items-center gap-2">
                <label htmlFor={formId+'-nightmare-level'} className="text-xs text-gray-600">Nightmare Level</label>
                <select id={formId+'-nightmare-level'}
                  className="select select-xs"
                  value={nightmareDraft.level}
                  onChange={e => setNightmareDraft({ level: Number(e.target.value) || 1 })}
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
                <span className="text-xs text-gray-400">draw {nightmareDraft.level} per Fight</span>
              </div>
            )}
          </div>
        </div>


        </details>
        {invalidLength ? <p role="alert">Choose a whole track length from 6 to 20.</p> :
          tooShort && <p role="alert">This mission needs a longer track. Choose 16 in Adventure settings.</p>}
        {!currentBearer && <p className="strike-warning"><strong>No Lantern equipped.</strong> Choose a bearer and equip a Lantern in Gear before exploring.</p>}
        {mineClosed && <p role="alert">That Mine is no longer available. Choose another Mine or None.</p>}
        <button className="btn btn-primary w-full" disabled={starting || invalidLength || tooShort || mineClosed} onClick={handleStartAdventure}>
          Start Adventure
        </button>

        {state.lastRoll && (
          <p className="text-xs text-gray-400 text-center">Previous adventure: Turn {state.turn}, Posse on {spaceName(state.depth,state.trackLength)}</p>
        )}
      </div>
    );
  }

  async function endWithoutTown() {
    if (!state.mission) {
      if (ending) return;
      setEnding(true);
      try {
        const saved = await Promise.all(roster.map(hero => {
          // Legacy tracks have no journey transaction. Recompute from the latest
          // wounds and curse, keeping the Deputized roll stable across retries.
          const roll = Math.random();
          return updateHero(hero.id || hero.localId, latest => {
            const { patch } = settleHero(latest, () => roll);
            return Object.keys(patch).length ? patch : null;
          }, { atomic: true });
        }));
        if (saved.includes(false)) {
          window.alert('Some Heroes could not sync. Review the Posse before ending the Adventure.');
          return;
        }
      } finally { setEnding(false); }
      return endAdventure();
    }
    const warning = state.mission.pending ? ' Discard the pending tile and any unawarded encounter XP?' : '';
    if (!window.confirm('End without starting a town stay?' + warning)) return;
    return battle.commit(f => f, endPatches(roster), false, journeyChange(adventure, {result:'Ended manually'}, {active:false,
      ...(state.mission.mine && {overland:leaveMine(state,visitResult(battle.field.encounterJournal?.[JSON.stringify(['mission-end',state.mission.id])]?.end,darknessWon(state),false))})}));
  }

  const diceControl = <select aria-label="Explore dice mode" value={diceMode} onChange={e=>changeDice(e.target.value)}>
    <option value="auto">Auto</option><option value="manual">Manual</option>
  </select>;
  return (
    <div className="dm-explore">
      {!state.mission && diceControl}
      {/* Mission Failed */}
      {missionFailed && (
        <div className="bg-red-600 text-white font-bold text-center py-3 rounded-lg text-lg">
          {lastMission?.flee ? 'MISSION FAILED — The Scafford Gang got away!' : lastMission?.posse === 'up' ? 'MISSION FAILED — The Darkness caught the Posse!' : 'MISSION FAILED — Darkness has reached the entrance!'}
        </div>
      )}

      {/* Danger warning */}
      {dangerZone && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 text-sm font-medium text-center py-2 rounded">
          Darkness is {state.darkness} space{state.darkness !== 1 ? 's' : ''} from the entrance!
        </div>
      )}

      {state.mission && <AdventureJourney key={state.mission.id} {...{adventure, posse, world, openDrawer, manual, diceControl}} />}
      <section className="explore-box">
        <button className="btn w-full" onClick={handleRoll} disabled={missionFailed}>
          {manual ? 'Enter' : 'Roll'} Hold Back the Darkness
        </button>
        <p>{currentBearer?.heroName || 'DM'} · {usesPerilDie ? '2 Peril dice' : '2D6'} · Target {holdTarget(state)}+</p>
        <RollResult lastRoll={state.lastRoll} />
        {state.lastRoll?.double && <DepthEventCard world={lastMission?.events || world} number={state.lastRoll.double} stamp={state.lastRoll.timestamp} />}
        {state.lastRoll?.double && posse.map(h => <InnerDarkness key={(h.id || h.localId)+state.lastRoll.timestamp} hero={h} manual={manual} />)}
        {state.lastRoll && !state.lastRoll.success && posse.filter(h => curseOf(h)?.name === 'Vampire Hero').map(h => <p key={h.id || h.localId}>
          <strong>{h.name} · Life Drain.</strong> Other non-Vampire Heroes on the same Map Tile take 1 Sanity Damage, ignoring Willpower. {h.name} Heals that much Sanity.</p>)}
        {state.lastRoll?.success && <TrustyLantern key={state.lastRoll.timestamp} posse={posse} maxGritOf={maxGritOf} />}
        {lanternAbility && <p>{lanternAbility.desc}</p>}
        {lanternAbility?.reroll && state.lastRoll && !lanternUsedThisTurn &&
          <button className="btn w-full" onClick={handleRerollHBtD} disabled={missionFailed}>
            {lanternAbility.label} · Reroll for {lanternAbility.gritCost || 1} Grit
          </button>}
      </section>
      {startNotes.length > 0 && <section className="rounded border border-amber-600 bg-amber-50 p-3 text-sm text-stone-900" aria-label="Adventure start">
        <strong>Adventure started</strong>
        {startNotes.map(n => <p key={n.name} className="mt-1"><b>{n.name}</b> · {n.grit} Grit{n.log.length ? ' · ' + n.log.join(' · ') : ''}
          {n.remind.map(r => <span key={r} className="block">Your choice · {r}</span>)}</p>)}
        <button className="btn mt-2 min-h-[44px]" onClick={() => setStartNotes([])}>OK</button>
      </section>}
      {/* Ruinous Nightmares — per-fight draw */}
      {activeNightmare.enabled && (
        <div className="rounded border border-purple-200 bg-purple-50/50 p-3 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-sm font-semibold text-purple-800">
              ☠ Ruinous Nightmares — Level {activeNightmare.level}
            </span>
            <div className="flex gap-2">
              <button
                className="btn btn-xs btn-primary"
                onClick={() => setDrawnNightmares(drawN(ruinousNightmareDeck, activeNightmare.level))}
              >
                {drawnNightmares.length ? 'Shuffle & Redraw' : `Draw ${activeNightmare.level} for this Fight`}
              </button>
              {drawnNightmares.length > 0 && (
                <button className="btn btn-xs btn-ghost" onClick={() => setDrawnNightmares([])}>Clear</button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500">
            Draw {activeNightmare.level} at the start of each Fight; they apply for the whole Fight. Afterward, per card used, each Hero may take +20 XP or $200. (No discard pile — reshuffle each Fight.)
          </p>
          {drawnNightmares.length > 0 && (
            <ul className="space-y-1">
              {drawnNightmares.map((c, i) => (
                <li key={i} className="text-sm bg-white rounded border border-purple-100 p-2">
                  <strong className="text-purple-900">{c.name}</strong>
                  <span className="block text-xs text-gray-600 mt-0.5">{c.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <details className="explore-box" open={!state.mission}>
        <summary>Depth track &amp; lantern · Turn {state.turn}</summary>
      {/* Track visualization */}
      <div className="overflow-x-auto">
        <div className="flex flex-wrap gap-x-1 gap-y-5 py-3">
          {Array.from({ length: state.trackLength + 1 }, (_, i) => (
            <TrackSpace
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
        <div className="flex justify-between text-[10px] text-gray-400 px-1">
          <span>In: Mine Entrance · 7+</span><span>10 to 6 · 8+</span>
          <span>5 to ★ Darkness Starts · 9+</span>
        </div>
      </div>

      {/* Depth controls */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-gray-600">Party Depth</span>
          <div className="flex gap-1">
            <button className="btn btn-sm btn-outline flex-1 min-h-[44px]" onClick={retreatDepth} disabled={state.depth <= 0}>
              ← Retreat
            </button>
            <button className="btn btn-sm btn-primary flex-1 min-h-[44px]" onClick={advanceDepth} disabled={state.depth >= state.trackLength}>
              {state.mission ? 'Depth +' : 'Explore →'}
            </button>
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs font-semibold text-gray-600">Darkness (manual)</span>
          <div className="flex gap-1">
            <button className="btn btn-sm btn-outline flex-1 min-h-[44px]" onClick={() => adventure.advanceDarkness()}>
              Advance ←
            </button>
            <button className="btn btn-sm btn-outline flex-1 min-h-[44px]" onClick={() => adventure.retreatDarkness()}>
              Retreat →
            </button>
          </div>
        </div>
      </div>

      {/* Lantern bearer */}
      <div className="space-y-1">
        <label htmlFor={formId+'-lantern-bearer'} className="text-xs font-semibold text-gray-600">Lantern Bearer</label>
        <select id={formId+'-lantern-bearer'}
          className="select select-sm w-full"
          value={state.lanternBearerId || ''}
          onChange={e => updateAdventure({ lanternBearerId: e.target.value || null })}
        >
          <option value="">Auto-detect</option>
          {lanternBearers.map(b => (
            <option key={b.heroId} value={b.heroId}>{b.heroName} — {b.lantern.name}</option>
          ))}
          {posse.filter(h => !lanternBearers.find(b => b.heroId === (h.id || h.localId))).map(h => (
            <option key={h.id || h.localId} value={h.id || h.localId}>{h.name} (no lantern)</option>
          ))}
        </select>
        {!currentBearer && (
          <p className="text-xs text-red-800">No hero has a Light Source equipped!</p>
        )}
      </div>

      </details>
      {/* Config toggle */}
      <button className="btn btn-xs btn-ghost text-gray-500" onClick={() => setShowConfig(v => !v)}>
        {showConfig ? 'Hide' : 'Track'} Settings
      </button>
      {showConfig && (
        <div className="bg-gray-50 rounded p-3 space-y-2 border text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={formId+'-track-length'} className="text-xs font-semibold text-gray-600">Track Length</label>
              <select id={formId+'-track-length'} className="select select-sm w-full"
                value={state.trackLength} onChange={e=>{
                  const len=Number(e.target.value);
                  if (state.mission) adventure.editMap(state, latest=>{const patch=resizeTrack(latest,len);if(!patch) throw Error('Track changed');return patch;});
                  else updateAdventure(resizeTrack(state,len));
                }}>
                {Array.from({length:15},(_,i)=>i+6).map(n=><option key={n} disabled={n!==state.trackLength && !resizeTrack(state,n)}>{n}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={formId+'-hbtd-threshold'} className="text-xs font-semibold text-gray-600">Target, first Stage</label>
              <input id={formId+'-hbtd-threshold'}
                type="number"
                className="input input-sm w-full"
                value={state.hbtdThreshold}
                onChange={e => updateAdventure({ hbtdThreshold: Number(e.target.value) || 7 })}
                min={4} max={12}
              />
            </div>
          </div>
          <p className="text-xs text-gray-400">
            GD spaces: {state.growingDreadSpaces.map(n => shortSpace(n, state.trackLength)).join(', ')} | BS spaces: {state.bloodSpatterSpaces.map(n => shortSpace(n, state.trackLength)).join(', ')}
          </p>
        </div>
      )}
      <button className="btn" disabled={ending} onClick={endWithoutTown}>End Adventure</button>
    </div>
  );
}

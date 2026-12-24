import { useAdventure } from '../../context/AdventureContext';
// src/components/DM/DMTab.jsx
import React, { useState, useEffect, useMemo } from 'react';
import FightResults from './FightResults';
import { victory } from '../../utils/battle.mjs';
import DMDarknessDrawer from './DMDarknessDrawer';
import WorldDrawer from './WorldDrawer';
import DMEnemyPanel from './DMEnemyPanel';
import DMMapDrawer from './DMMapDrawer';
import DMEncounterDrawer from './DMEncounterDrawer';
import DMGrowingDreadDrawer from './DMGrowingDreadDrawer';
import DMChartPanel from './DMChartPanel';
import DMUpkeepPanel from './DMUpkeepPanel';
import DMDepthEventPanel from './DMDepthEventPanel';
import DMCardLibrary from './DMCardLibrary';
import DMHexcrawlPanel from './DMHexcrawlPanel';
import DMPlayerList from './DMPlayerList';
import TownPhaseTab from './TownPhaseTab';
import DMLootPoolPanel from './DMLootPoolPanel';
import DMTradePanel from './DMTradePanel';
import DMItemGenerator from './DMItemGenerator';
import DMHandPanel from './DMHandPanel';
import DMScanCards from './DMScanCards';
import DMTurnTracker from './DMTurnTracker';
import DMAdventureTracker from './DMAdventureTracker';

import { usePosse } from '../../context/PosseContext';
import { useCombatState } from '../../hooks/useCombatState';
import { useWorld } from '../../context/WorldContext';

import { ENEMY_CARDS } from '../../data/enemyCards';
import { WORLD_CARDS_BY_CAMPAIGN } from '../../data/worldCards';
import { getActiveModifiers } from '../../utils/dynamicModifiers';
import { useHouseRules, setHouseRule } from '../../utils/houseRules';
import { filterHexWorlds } from '../../utils/hexContent';

// --- Small wrappers to embed drawers and respect current world -------------
function JourneyLink({openDrawer}) {
  const {state} = useAdventure();
  if (!state.active || !state.mission) return null;
  return <div className="mb-2 text-sm">
    <button className="btn btn-sm mr-2" onClick={() => openDrawer('adventure')}>
      Shared route · {state.mission.tiles.at(-1)?.name || 'Explore'}
    </button>
    Draws below are separate from the mission.
  </div>;
}

function MapWithWorld(props) {
  const { world } = useWorld();
  return (
    <div className="space-y-4">
      {/* Compact world control inline for convenience */}
      <WorldDrawer value={world} compact onChange={props.setWorld} />
      <JourneyLink {...props} />
      <DMMapDrawer {...props} world={world} />
    </div>
  );
}

function EncounterWithWorld(props) {
  const { world } = useWorld();
  return <><JourneyLink {...props} /><DMEncounterDrawer {...props} world={world} /></>;
}

function PlayersWithConditions(props) {
  return (
    <div className="space-y-4">
      <DMPlayerList {...props} />
      <DMChartPanel {...props} />
    </div>
  );
}

// ------------------------ Options Panel ------------------------------------
function OptionsPanel({
  selectedCampaigns,
  setSelectedCampaigns,
  mergedWorldsCount,
}) {
  const ALL_KEYS = Object.keys(WORLD_CARDS_BY_CAMPAIGN);

  const isChecked = (k) => selectedCampaigns.includes(k);
  const toggle = (k) => {
    const next = isChecked(k)
      ? selectedCampaigns.filter(x => x !== k)
      : [...selectedCampaigns, k];
    setSelectedCampaigns(next);
  };

  const selectAll = () => setSelectedCampaigns([...ALL_KEYS]);
  const selectNone = () => setSelectedCampaigns([]);

  const nicename = (k) => ({
    cityOfTheAncients: 'City of the Ancients',
    forbiddenFortress: 'Forbidden Fortress',
    adventures: 'Adventures',
  }[k] || k);

  const houseRules = useHouseRules();
  const RadioRule = ({ label, help, ruleKey, options }) => (
    <div>
      <div className="font-semibold">{label}</div>
      {help && <div className="text-xs text-gray-500 mb-1">{help}</div>}
      <div className="flex flex-col gap-1">
        {options.map((o) => (
          <label key={o.value} className="inline-flex items-start gap-2 cursor-pointer">
            <input
              type="radio"
              className="radio radio-sm mt-0.5"
              name={ruleKey}
              checked={houseRules[ruleKey] === o.value}
              onChange={() => setHouseRule(ruleKey, o.value)}
            />
            <span className="text-sm">{o.label}{o.tag && <span className="text-[11px] text-gray-500"> {o.tag}</span>}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg">Options</h3>

      <div className="rounded-md border p-3 bg-white/80">
        <div className="font-semibold mb-2">House Rules</div>
        <div className="space-y-4">
          <RadioRule
            label="Town location events"
            help="Who a drawn Location Event applies to."
            ruleKey="townEventScope"
            options={[
              { value: 'building', label: 'Everyone at that location', tag: '(RAW)' },
              { value: 'individual', label: 'Only the visiting hero' },
            ]}
          />
          <RadioRule
            label="Starting Grit each Mission"
            help="What Upkeep → Start of Mission sets heroes to."
            ruleKey="startingGrit"
            options={[
              { value: 'one', label: '1 Grit', tag: '(RAW)' },
              { value: 'max', label: 'Full max Grit' },
            ]}
          />

          <div className="pt-3 border-t">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={!!houseRules.hexEnabled}
                onChange={(e) => setHouseRule('hexEnabled', e.target.checked)}
              />
              <span className="font-semibold">Hexcrawl mode</span>
              <span className="text-[11px] text-gray-500">(fan overland campaign — adds a Hexcrawl tab)</span>
            </label>
            {houseRules.hexEnabled && (
              <div className="mt-2 pl-6 space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['hexMoveMounted', 'Move (mounted)'],
                    ['hexMoveFoot', 'Move (on foot)'],
                    ['hexEncMounted', 'Encounter d8 ≤ (mounted)'],
                    ['hexEncFoot', 'Encounter d8 ≤ (on foot)'],
                  ].map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between gap-1">
                      <span className="text-xs">{label}</span>
                      <input
                        type="number"
                        className="input input-bordered input-xs w-16"
                        value={houseRules[key]}
                        onChange={(e) => setHouseRule(key, Number(e.target.value) || 0)}
                      />
                    </label>
                  ))}
                </div>
                {[
                  ['hexNoFullHeal', 'No full heal at end of Adventure'],
                  ['hexAdvEncounters', 'Advanced Encounters (tile encounter, uncancellable)'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="checkbox checkbox-sm"
                      checked={!!houseRules[key]}
                      onChange={(e) => setHouseRule(key, e.target.checked)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-500">Saved locally; applied live wherever the rule is used.</p>
      </div>

      <div className="rounded-md border p-3 bg-white/80">
        <div className="font-semibold mb-2">World Sources (Campaigns)</div>
        <div className="flex flex-col gap-2">
          {ALL_KEYS.map((k) => {
            const count = filterHexWorlds(WORLD_CARDS_BY_CAMPAIGN[k], houseRules.hexEnabled).length;
            return (
              <label key={k} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={isChecked(k)}
                  onChange={() => toggle(k)}
                />
                <span className="font-medium">{nicename(k)}</span>
                <span className="text-xs text-gray-600">({count} worlds)</span>
              </label>
            );
          })}
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn btn-sm" onClick={selectAll}>Select All</button>
          <button className="btn btn-sm btn-ghost" onClick={selectNone}>Clear</button>
        </div>

        <div className="mt-3 text-sm text-gray-700">
          Using <b>{mergedWorldsCount}</b> world{mergedWorldsCount === 1 ? '' : 's'} from selected campaigns.
        </div>
        <p className="mt-2 text-xs text-gray-500">
          These selections are saved locally and can be used by World/Encounter drawers to restrict what shows up.
        </p>
      </div>
    </div>
  );
}

// ---------------------------- Tabs list ------------------------------------
const TABS = [
  { id: 'players',      label: 'Players',          component: PlayersWithConditions },
  { id: 'adventure',    label: 'Adventure',        component: DMAdventureTracker },
  { id: 'initiative',   label: 'Initiative',       component: DMTurnTracker },
  { id: 'results',      label: 'Fight results',    component: FightResults },
  { id: 'enemies',      label: 'Enemies',          component: DMEnemyPanel },
  { id: 'darkness',     label: 'Darkness',         component: DMDarknessDrawer },
  { id: 'growingDread', label: 'Growing Dread',    component: DMGrowingDreadDrawer },
  { id: 'depthEvents',  label: 'Depth Events',     component: DMDepthEventPanel },
  { id: 'map',          label: 'Map',              component: MapWithWorld },
  { id: 'encounters',   label: 'Encounters',       component: EncounterWithWorld },
  { id: 'loot',         label: 'Loot Pool',        component: DMLootPoolPanel },
  { id: 'trade',        label: 'Trade Items',      component: DMTradePanel },
  { id: 'itemGen',      label: 'Item Generator',   component: DMItemGenerator },
  { id: 'charts',       label: 'Charts',           component: DMChartPanel },
  { id: 'upkeep',       label: 'Upkeep',           component: DMUpkeepPanel },
  { id: 'townPhase',    label: 'Town Phase',       component: TownPhaseTab },
  { id: 'scan',         label: 'Scan Cards',       component: DMScanCards },
  { id: 'library',      label: 'Card Library',     component: DMCardLibrary },
  { id: 'hexcrawl',     label: 'Hexcrawl',         component: DMHexcrawlPanel },
  { id: 'options',      label: 'Options',          component: OptionsPanel },
];

function StableDrawer({ component: Component, ...props }) {
  if (!Component) {
    return <div className="text-center text-gray-600">No drawer selected.</div>;
  }
  return <Component {...props} />;
}

// ------------------------- Helpers -----------------------------------------
function calculateEliteAbilities(posse, modifiers = {}) {
  const highestLevel = Math.max(...(posse.map(h => Number(h.level || h.Level || 1) || 1)), 1);
  let baseElite = 0;
  if (highestLevel >= 7) baseElite = 3;
  else if (highestLevel >= 5) baseElite = 2;
  else if (highestLevel >= 3) baseElite = 1;

  // Drifter present?
  if (posse.some(h => /drifter/i.test(h?.class || h?.heroClass || ''))) baseElite++;

  // Party/global modifiers (e.g., from Darkness/Growing Dread that affect elite count)
  const modifierBonus = Object.values(modifiers?.partyModifiers || {}).reduce(
    (sum, mod) => sum + (Number(mod?.eliteModifier) || 0),
    0
  );
  return baseElite + modifierBonus;
}

// ------------------------- Main Component ----------------------------------
export default function DMTab({ showEndOfDayButton = false }) {
  const houseRules = useHouseRules();
  // Hexcrawl tab only shows when the house rule is enabled.
  const visibleTabs = houseRules.hexEnabled ? TABS : TABS.filter(t => t.id !== 'hexcrawl');

  // Persist current tab
  const [currentDrawer, setCurrentDrawer] = useState(
    () => localStorage.getItem('dm_current_drawer') || 'players'
  );
  useEffect(() => {
    const valid = new Set(visibleTabs.map(t => t.id));
    if (!valid.has(currentDrawer)) {
      setCurrentDrawer('players');
      localStorage.setItem('dm_current_drawer', 'players');
    }
  }, [currentDrawer]);
  useEffect(() => {
    localStorage.setItem('dm_current_drawer', currentDrawer);
  }, [currentDrawer]);

  // Keep visited tabs mounted so state persists across tab switches
  const [mountedTabs, setMountedTabs] = useState(() => new Set([currentDrawer]));
  useEffect(() => {
    setMountedTabs(prev => {
      if (prev.has(currentDrawer)) return prev;
      const next = new Set(prev);
      next.add(currentDrawer);
      return next;
    });
  }, [currentDrawer]);

  // World context (single source of truth)
  const { world, setWorld } = useWorld();

  // Campaign selection (persisted)
  const [selectedCampaigns, setSelectedCampaigns] = useState(() => {
    try {
      const raw = localStorage.getItem('dm_campaigns');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch {}
    return ['cityOfTheAncients'];
  });
  useEffect(() => {
    localStorage.setItem('dm_campaigns', JSON.stringify(selectedCampaigns));
  }, [selectedCampaigns]);

  // Merged worlds for the selected campaigns (handy to pass to drawers)
  const mergedWorlds = useMemo(() => {
    const lists = selectedCampaigns.map(k => WORLD_CARDS_BY_CAMPAIGN[k] || []);
    return filterHexWorlds(lists.flat(), houseRules.hexEnabled);
  }, [selectedCampaigns, houseRules.hexEnabled]);

  // Persist auto-loot toggle (used by Loot Pool)
  const [autoLootEnabledState, setAutoLootEnabledState] = useState(
    () => localStorage.getItem('dm_auto_loot') === '1'
  );
  useEffect(() => {
    localStorage.setItem('dm_auto_loot', autoLootEnabledState ? '1' : '0');
  }, [autoLootEnabledState]);

  const { posse, updateHero } = usePosse();

  // Only active heroes count for gameplay (benched/retired are excluded from scaling).
  const activePosse = useMemo(
    () => (posse || []).filter(h => (h?.rosterStatus || 'active') === 'active'),
    [posse]
  );

  // Derived seeds (memoized; avoids re-renders + keeps hook order stable)
  const posseCount = activePosse.length;
  const highestHeroLevel = useMemo(() => {
    if (!posseCount) return 1;
    return Math.max(...activePosse.map(h => Number(h?.level || h?.Level || 1) || 1));
  }, [posseCount, activePosse]);

  const drifterInPosse = useMemo(
    () => activePosse.some(h => /drifter/i.test(h?.class || h?.heroClass || '')),
    [activePosse]
  );

  // Combat state
  const combat = useCombatState();
  const {
    combatGroups, setCombatGroups, addGroup, removeGroup, clearCombat,
    darkness, setDarkness, addDarkness, removeDarkness,
    growingDread, setGrowingDread, addGrowingDread, removeGrowingDread
  } = combat;

  // Elite ability count reflects combat modifiers; use proper signature
  const [eliteAbilities, setEliteAbilities] = useState(0);
  useEffect(() => {
    // getActiveModifiers expects combat state; returns synchronous/array in our utils
    const modifiers = getActiveModifiers(combat) || {};
    const elite = calculateEliteAbilities(posse, modifiers);
    setEliteAbilities(elite);
  }, [posse, world, combat]);

  // Start Next Day: clear per-day hero flags; townState rollover is handled in TownPhase
  const startNextDay = () => {
    const roster = posse.map(h => h.id || h.localId).filter(Boolean);
    roster.forEach(id => {
      updateHero({
        id,
        lodging: '',
        chosenLocation: '',
        isDone: false,
      });
    });
  };

  // ---- Render --------------------------------------------------------------
  return (
    <div className="p-4 max-w-screen-lg mx-auto bg-parchment min-h-screen relative">
      {/* Header / Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Dungeon Master</h1>
          <span className="text-xs px-2 py-1 rounded-full border bg-slate-50">
            Posse: {posseCount} • Highest Lvl: {highestHeroLevel}{' '}
            {drifterInPosse ? '• Drifter present' : ''}
          </span>
        </div>

        {/* World selector bound to WorldContext */}
        <div className="flex items-center gap-2">
          <WorldDrawer value={world} onChange={setWorld} compact />
          <button
            className="btn btn-sm btn-warning"
            onClick={startNextDay}
            title="Clear lodging/choice so Town resets for everyone"
          >
            Start Next Day
          </button>
        </div>
      </div>

      {/* Active Modifiers overview */}
      <div className="p-3 border rounded bg-white/60 mb-3">
        <div className="text-sm font-medium mb-2">Active Modifiers</div>
        {(() => {
          const list = (getActiveModifiers(combat)?.list || getActiveModifiers(combat) || []);
          return Array.isArray(list) && list.length ? (
            <ul className="list-disc ml-5 space-y-1 text-sm">
              {list.map((m, i) => (
                <li key={i}>
                  {m?.name || 'Modifier'} {m?.summary ? `— ${m.summary}` : ''}
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-slate-600">None</div>
          );
        })()}
      </div>

      {/* DM Hand - always visible when cards are held */}
      <div className="flex items-center flex-wrap justify-between p-2 mb-2 bg-amber-50 text-stone-900 rounded">
        <span>Battlefield · {combat.battle.mode}</span>
        {victory(combatGroups) && currentDrawer !== 'results' &&
          <button className="btn" onClick={() => setCurrentDrawer('results')}>Victory · Review rewards</button>}
      </div>
      <DMHandPanel globalModifiers={getActiveModifiers(combat)?.list || []} />

      {/* Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 justify-center mb-4 border-b pb-2">
        {visibleTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setCurrentDrawer(tab.id)}
            className={`btn btn-sm ${currentDrawer === tab.id ? 'btn-primary' : 'btn-outline'}`}
          >
            {tab.label || tab.id}
          </button>
        ))}
      </div>

      {/* Panels (keep mounted) */}
      <div className="bg-white p-4 rounded shadow space-y-4">
        {visibleTabs.map(tab => {
          if (!mountedTabs.has(tab.id)) return null; // not visited yet
          const Comp = tab.component;

          // Shared props available to all drawers; ignoring extras is harmless
          const sharedCampaignProps = {
            selectedCampaigns,
            mergedWorlds,
            setSelectedCampaigns,
            autoLootEnabled: autoLootEnabledState,
          };

          return (
            <div
              key={tab.id}
              style={{ display: currentDrawer === tab.id ? 'block' : 'none' }}
            >
              <StableDrawer
                component={Comp}
                // Posse / heroes
                posse={['initiative', 'loot', 'results', 'adventure'].includes(tab.id) ? activePosse : posse}
                openDrawer={setCurrentDrawer}
                updateHero={updateHero}
                // World
                world={world}
                setWorld={setWorld}
                // Combat state
                combatGroups={combatGroups}
                setCombatGroups={setCombatGroups}
                addGroup={addGroup}
                removeGroup={removeGroup}
                clearCombat={clearCombat}
                darkness={darkness}
                setDarkness={setDarkness}
                addDarkness={addDarkness}
                removeDarkness={removeDarkness}
                growingDread={growingDread}
                setGrowingDread={setGrowingDread}
                addGrowingDread={addGrowingDread}
                removeGrowingDread={removeGrowingDread}
                // Drawer niceties
                showStatsButton={currentDrawer === 'enemies'}
                // Options / campaigns
                {...sharedCampaignProps}
                mergedWorldsCount={mergedWorlds.length}
                // FYI (some panels may want to show this):
                eliteAbilities={eliteAbilities}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

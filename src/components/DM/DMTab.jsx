import {campaignStorage} from '../../utils/campaignStorage.js';
import './Tools.css';
import Campaigns from '../Campaigns';
import { spaceName } from '../../utils/depthTrack';
import { useAdventure } from '../../context/AdventureContext';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { packGear } from '../../utils/adventureModes';
// src/components/DM/DMTab.jsx
import React, { useState, useEffect, useMemo } from 'react';
import FightResults from './FightResults';
import { phases } from '../../screens/Navigation';
import DMDarknessDrawer from './DMDarknessDrawer';
import WorldDrawer from './WorldDrawer';
import PhoneUseSetting from './PhoneUseSetting';
import DMEnemyPanel from './DMEnemyPanel';
import TileMap from './TileMap';
import { tileImage } from '../../utils/tileLayout';
import DMMapDrawer from './DMMapDrawer';
import DMEncounterDrawer from './DMEncounterDrawer';
import AdventureJourney from './AdventureJourney';
import DMGrowingDreadDrawer from './DMGrowingDreadDrawer';
import DMChartPanel from './DMChartPanel';
import DMUpkeepPanel from './DMUpkeepPanel';
import DMDepthEventPanel from './DMDepthEventPanel';
import DMCardLibrary from './DMCardLibrary';
import DMHexcrawlPanel from './DMHexcrawlPanel';
import DMPlayerList from './DMPlayerList';
import TownPhaseTab from './TownPhaseTab';
import DMLootPoolPanel from './DMLootPoolPanel';
import DMGiveItems from './DMGiveItems';
import DMTradePanel from './DMTradePanel';
import DMItemGenerator from './DMItemGenerator';
import DMHandPanel from './DMHandPanel';
import DMScanCards from './DMScanCards';
import DMTurnTracker from './DMTurnTracker';
import HoldBackDarkness from './HoldBackDarkness';
import DMAdventureTracker from './DMAdventureTracker';

import { usePosse } from '../../context/PosseContext';
import { useCombatState } from '../../hooks/useCombatState';
import { useWorld } from '../../context/WorldContext';

import { ENEMY_CARDS } from '../../data/enemyCards';
import { WORLD_CARDS_BY_CAMPAIGN } from '../../data/worldCards';
import { getActiveModifiers } from '../../utils/dynamicModifiers';
import { chartSet, useHouseRules, setHouseRule } from '../../utils/houseRules';
import ThreatDeckSetting from '../ThreatDeckSetting';
import ThemeSetting from './ThemeSetting';
import HeroWorldsSetting from './HeroWorldsSetting';
import { filterHexWorlds } from '../../utils/hexContent';

// --- Small wrappers to embed drawers and respect current world -------------
function ExploreDeck({ map = false, ...props }) {
  const adventure = useAdventure();
  const {state} = adventure;
  const {world} = useWorld();
  const mission = state.active && state.mission;
  const pending = mission?.pending;
  const deck = map
    ? <><WorldDrawer value={world} compact onChange={props.setWorld} /><DMMapDrawer {...props} world={world} /></>
    : <DMEncounterDrawer {...props} world={world} />;
  if (!mission) return <div className="dm-explore">{deck}</div>;
  const history = map ? mission.tiles : mission.encounters;
  return <div className="dm-explore">
    <header>
      <h2>{map ? 'Mission route' : 'Mission encounters'}</h2>
      <select aria-label={map ? 'Map dice mode' : 'Encounter dice mode'} value={props.diceMode} onChange={e=>props.changeDice(e.target.value)}>
        <option value="auto">Auto</option><option value="manual">Manual</option>
      </select>
    </header>
    {map && pending && <p><b>{pending.entry?.name || mission.tiles.at(-1)?.name}</b> · Awaiting resolution</p>}
    <AdventureJourney key={mission.id} view={map?'map':'encounters'} adventure={adventure} posse={props.posse}
      world={world} openDrawer={props.openDrawer} manual={props.diceMode === 'manual'} />
    {map && history.length > 0 && !pending && <HoldBackDarkness posse={props.posse} world={world} manual={props.diceMode === 'manual'} openDrawer={props.openDrawer} />}
    {map && history.length > 0 && <TileMap posse={props.posse} manual={props.diceMode === 'manual'} />}
    {!map && !history.length && <p>No encounters resolved yet.</p>}
    {history.length > 0 && <details className="explore-box"><summary>{map ? 'Route' : 'Encounter'} history · {history.length}</summary>
    {history.map((item,i)=>{
      const tile = map ? item : mission.tiles[item.tile-1];
      const image = tileImage(tile);
      return <details className="explore-box explore-tile" key={mission.id+'-'+i}>
        <summary>
          {image && <img src={image} alt="" />}
          <span><small>Tile {map ? i+1 : item.tile} · {item.world}</small>
            <b>{item.name}</b>
            <small>{map ? item.outcome || 'Pending' : item.activeCard ? 'In play' : 'Resolved'}</small>
          </span>
        </summary>
        {map && image && <img className="w-full max-h-80 object-contain" src={image} alt={tile.name} />}
        <p>{map ? 'Posse on '+spaceName(item.depth, state.trackLength) : tile?.name}</p>
        {!map && item.rolls?.map(r=><p key={r.id}>{r.name} · [{r.dice.join(', ')}] · {r.successes?'Passed':'Failed'} · +{r.xp} XP</p>)}
        {!map && item.die && <p>Encounter roll · {item.die}</p>}
      </details>;
    }).reverse()}</details>}
  </div>;
}

function MapWithWorld(props) { return <ExploreDeck {...props} map />; }
function EncounterWithWorld(props) { return <ExploreDeck {...props} />; }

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
  const {state:{playerCharts,conditionCharts,minesThreats,overland:hexMap},updateAdventure,editOverland} = useAdventure();
  const RadioRule = ({ label, help, ruleKey, options }) => (
    <div role="radiogroup" aria-label={label}>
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
            <span className="text-sm">{o.label}{o.tag && <span className="text-[11px] text-gray-500"> · Printed rule</span>}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="dm-tool options-tool">
      <h2>Options</h2>
      <p>Changes apply immediately on this device.</p>
      <section className="tool-box">
        <h3>House rules</h3>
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

          <div role="radiogroup" aria-label="Injury, Madness and Mutation rolls">
            <div className="font-semibold">Injury, Madness and Mutation rolls</div>
            <div className="text-sm text-gray-700 mb-1">Shared with every phone.</div>
            {[[false,'DM rolls in secret, then sends the result'],[true,'Players roll on their own Hero sheet']].map(([value,label])=>
              <label key={label} className="flex min-h-[44px] items-center gap-2 cursor-pointer">
                <input type="radio" className="radio radio-sm" name="playerCharts" checked={!!playerCharts===value}
                  onChange={()=>updateAdventure({playerCharts:value,conditionCharts:chartSet(houseRules,{conditionCharts})})}/>
                <span className="text-sm">{label}</span>
              </label>)}
          </div>

          <PhoneUseSetting/>

          <HeroWorldsSetting/>

          <ThemeSetting/>
          <ThreatDeckSetting deck={minesThreats} onChange={minesThreats=>updateAdventure({minesThreats})}/>

          </div>
      </section>
      <section className="tool-box">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox checkbox-sm"
                checked={!!houseRules.hexEnabled}
                onChange={(e) => { const on = e.target.checked; setHouseRule('hexEnabled', on); if (hexMap) editOverland(now => ({...now, off:!on})); }}
              />
              <span className="font-semibold">Hexcrawl mode</span>
            <span className="text-sm">Adds overland travel</span>
            </label>
            {houseRules.hexEnabled && (
              <div className="mt-2 pl-6 space-y-2 text-sm">
                <div className="grid gap-2">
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
      </section>
      <section className="tool-box">
        <h3>World sources · {mergedWorldsCount} {mergedWorldsCount===1?'world':'worlds'}</h3>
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

        <p>Choose the card sources for worlds and encounters.</p>
      </section>
    </div>
  );
}

// ---------------------------- Tabs list ------------------------------------
const TABS = [
  { id: 'players',      label: 'Players',          component: DMPlayerList },
  { id: 'adventure',    label: 'Adventure',        component: DMAdventureTracker },
  { id: 'battle', label:'Battle', component:DMTurnTracker },
  { id: 'initiative',   label: 'Initiative',       component: DMTurnTracker },
  { id: 'results',      label: 'Fight results',    component: FightResults },
  { id: 'enemies',      label: 'Enemies',          component: DMEnemyPanel },
  { id: 'darkness',     label: 'Darkness',         component: DMDarknessDrawer },
  { id: 'growingDread', label: 'Growing Dread',    component: DMGrowingDreadDrawer },
  { id: 'depthEvents',  label: 'Depth Events',     component: DMDepthEventPanel },
  { id: 'map',          label: 'Map',              component: MapWithWorld },
  { id: 'encounters',   label: 'Encounters',       component: EncounterWithWorld },
  { id: 'loot',         label: 'Loot Pool',        component: DMLootPoolPanel },
  { id: 'items',        label: 'Give Items',       component: DMGiveItems },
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
export default function DMTab({ currentDrawer, setCurrentDrawer, phase, undoSlot, diceMode, changeDice, held }) {
  const houseRules = useHouseRules();
  // Gear from an optional pack is drawn only while its mode is on.
  const { state:adventureState } = useAdventure() || {};
  const { setPacks } = useDeckRegistry();
  const packs = packGear(adventureState?.active ? adventureState.mission : null).join();
  useEffect(() => { setPacks(packs ? packs.split(',') : []); }, [packs, setPacks]);
  // Hexcrawl tab only shows when the house rule is enabled.
  const visibleTabs = houseRules.hexEnabled ? TABS : TABS.filter(t => t.id !== 'hexcrawl');

  useEffect(() => {
    const valid = new Set(visibleTabs.map(t => t.id));
    if (!valid.has(currentDrawer)) {
      setCurrentDrawer('adventure');
    }
  }, [currentDrawer, houseRules.hexEnabled, setCurrentDrawer]);
  useEffect(() => {
    campaignStorage.setItem('dm_current_drawer', currentDrawer);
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
      const raw = campaignStorage.getItem('dm_campaigns');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.some(k=>Object.hasOwn(WORLD_CARDS_BY_CAMPAIGN,k))) return arr;
      }
    } catch {}
    return ['Default'];
  });
  useEffect(() => {
    campaignStorage.setItem('dm_campaigns', JSON.stringify(selectedCampaigns));
  }, [selectedCampaigns]);

  // Merged worlds for the selected campaigns (handy to pass to drawers)
  const mergedWorlds = useMemo(() => {
    const lists = selectedCampaigns.map(k => WORLD_CARDS_BY_CAMPAIGN[k] || []);
    return filterHexWorlds(lists.flat(), houseRules.hexEnabled);
  }, [selectedCampaigns, houseRules.hexEnabled]);

  // Persist auto-loot toggle (used by Loot Pool)
  const [autoLootEnabledState, setAutoLootEnabledState] = useState(
    () => campaignStorage.getItem('dm_auto_loot') === '1'
  );
  useEffect(() => {
    campaignStorage.setItem('dm_auto_loot', autoLootEnabledState ? '1' : '0');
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

  const modifiers = getActiveModifiers(combat);
  const modifierList = Array.isArray(modifiers) ? modifiers : modifiers?.list || [];

  // ---- Render --------------------------------------------------------------
  const sections = phases[phase].map(id=>visibleTabs.find(t=>t.id===id)).filter(Boolean);
  const shortcuts = phase === 'Explore' ? sections.slice(0,3) : sections;
  const extra = sections.slice(shortcuts.length);
  const exploring = currentDrawer==='adventure' && adventureState.active && adventureState.mission;
  const tools = <details className="dm-tools">
    <summary>{posseCount} of 6 heroes · Lvl {highestHeroLevel}</summary>
    {drifterInPosse && <p>Drifter present</p>}
    <WorldDrawer value={world} onChange={setWorld} compact />

    <h2>Active Modifiers</h2>
    {!modifierList.length && <p>None</p>}
    {modifierList.map((m,i)=>
      <p key={i}>{m.name} {m.summary}</p>)}
  </details>;
  return (
    <div>
      <nav className={phase==='Explore'?'subnav explore-nav':phase==='Tools'?'subnav tools-nav':phase==='Rewards'?'subnav rewards-nav':'subnav'} aria-label="DM sections">
        {shortcuts.map(tab=>
          <button key={tab.id} aria-current={currentDrawer===tab.id?'page':undefined}
            onClick={()=>setCurrentDrawer(tab.id)}>{tab.label}</button>)}
        {!!extra.length && <select aria-label="More exploration tools" value={extra.some(t=>t.id===currentDrawer)?currentDrawer:''}
          onChange={e=>setCurrentDrawer(e.target.value)}>
          <option disabled value="">More</option>
          {extra.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
        </select>}
      </nav>
      {phase==='Tools' && <Campaigns dmList held={held}/>}
      <div hidden={currentDrawer==='battle'}>{!exploring && tools}
      <DMHandPanel globalModifiers={modifierList} /></div>

      {/* Panels (keep mounted) */}
      <div className="dm-panel">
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
                board={tab.id==='battle'} diceMode={diceMode} changeDice={changeDice}
                undoSlot={currentDrawer===tab.id ? undoSlot : null}
                // Posse / heroes
                posse={['battle', 'initiative', 'loot', 'items', 'results', 'adventure', 'map', 'encounters'].includes(tab.id) ? activePosse : posse}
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
      {exploring && tools}
    </div>
  );
}

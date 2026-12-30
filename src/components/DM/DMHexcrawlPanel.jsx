import {campaignStorage} from '../../utils/campaignStorage.js';
// src/components/DM/DMHexcrawlPanel.jsx
// Tracker for the fan-made Shadows of Brimstone "Hexcrawl" overland campaign
// layer. The Overland Map keeps the Posse, the Mines and the day (shared, see
// utils/overland.js). This panel also tracks the Darkness pursuit and rolls the movement-time Wilderness Encounter
// check. Shown only when House Rules → Hexcrawl is enabled. Settings (movement,
// encounter thresholds, etc.) come from House Rules.
import React, { useEffect, useState } from 'react';
import { useHouseRules } from '../../utils/houseRules';
import OverlandMap from './OverlandMap';
import { useAdventure } from '../../context/AdventureContext';
import { mineState, nearestTown, overlandOf, changeMine } from '../../utils/overland';
import { changeTown } from '../../utils/overlandTowns';
import { MINE_CHART, mineOf } from '../../data/hexcrawl/overlandMap';
import HexcrawlText, { HexcrawlMissions } from './HexcrawlText';
import { rollWildernessEncounter, rollTerrainEncounter, TERRAIN_TYPES, rollJobBoard } from '../../data/hexcrawl/hexcrawlTables';

const LS_KEY = 'sob:hexcrawlState';
const d = (n) => 1 + Math.floor(Math.random() * n);

const MINE_STATUS = ['active', 'sealed', 'destroyed', 'overrun'];
const STATUS_STYLE = {
  active: 'bg-gray-100 text-gray-700 border-gray-400',
  sealed: 'bg-green-100 text-green-800 border-green-600',
  destroyed: 'bg-blue-100 text-blue-800 border-blue-600',
  overrun: 'bg-red-100 text-red-800 border-red-600',
};

const DEFAULT_STATE = {
  day: 1,
  startDate: '',
  onFoot: false,
  darknessGap: 6,       // spaces between Darkness and the heroes' start
  darknessStartGap: 6,  // where it resets after catching up
  mines: [],            // { id, name, status }
  lastEncounter: null,  // { roll, threshold, triggered }
  lastMineRoll: null,   // number (d20)
  caughtUp: false,
  terrainSel: 'desert', // selected terrain for the Terrain Encounter roller
  lastTerrainEnc: null, // { roll, entry }
  lastJobs: null,       // { roll, postings[] }
};

function loadState() {
  try { return { ...DEFAULT_STATE, ...JSON.parse(campaignStorage.getItem(LS_KEY) || '{}') }; }
  catch { return { ...DEFAULT_STATE }; }
}

const EVENT = { active: 'It becomes Overrun.', sealed: 'It becomes Active again.', destroyed: 'Nothing happens.', overrun: 'The nearest Town is Destroyed' };
/** Mine Blast: what an Overland Darkness Event does to the Mine that was rolled. */
function Strike({ n, ov, edit, done }) {
  const m = mineOf(n);
  if (!m) return <p className="mt-1 text-sm">Rolled <b>{n}</b>: {MINE_CHART[n]}.</p>;
  const { status } = mineState(ov, n), town = status === 'overrun' && nearestTown(ov, n);
  const apply = async () => {
    const saved = await edit(now => {
      if (mineState(now,n).status !== status) return null;
      if (status !== 'overrun') return changeMine(now,n,{status:status === 'sealed' ? 'active' : 'overrun'});
      if (nearestTown(now,n)?.n !== town?.n) return null;
      return town ? changeTown(now,town.n,{destroyed:true}) : now;
    });
    if (saved) done();
  };
  return <div className="mt-1 text-sm space-y-2"><p>Darkness strikes <b>{String(n).padStart(2, '0')} · {m.name}</b>. {EVENT[status]}{status === 'overrun' && (town ? `: ${town.name}.` : '.')}</p>
    {status !== 'destroyed' && <button className="btn min-h-[44px]" onClick={apply}>Apply to the map</button>}</div>;
}

export default function DMHexcrawlPanel({ openDrawer }) {
  const { state: shared, editOverland } = useAdventure();
  const ov = overlandOf(shared);
  const hr = useHouseRules();
  const [st, setSt] = useState(loadState);
  const [newMine, setNewMine] = useState('');
  const [showSeq, setShowSeq] = useState(false);

  useEffect(() => {
    try { campaignStorage.setItem(LS_KEY, JSON.stringify(st)); } catch { /* ignore */ }
  }, [st]);

  // The day used to be kept on this device only.
  const oldDay = st.day > 1 && !shared.overland ? st.day : null;
  const patch = (p) => setSt((s) => ({ ...s, ...p }));

  const movement = st.onFoot ? hr.hexMoveFoot : hr.hexMoveMounted;
  const encThreshold = st.onFoot ? hr.hexEncFoot : hr.hexEncMounted;

  const rerollEntry = () => patch({ lastEncounter: { ...st.lastEncounter, entry: rollWildernessEncounter() } });
  const rollTerrain = () => {
    const entry = rollTerrainEncounter(st.terrainSel);
    patch({ lastTerrainEnc: { roll: entry.n, entry } });
  };
  const rollJobs = () => patch({ lastJobs: rollJobBoard() });
  const rollEncounter = () => {
    const roll = d(8);
    const triggered = roll <= encThreshold;
    patch({ lastEncounter: { roll, threshold: encThreshold, triggered, entry: triggered ? rollWildernessEncounter() : null } });
  };

  const advanceDay = async (passed) => {
    if (!await editOverland(now => ({...now,day:now.day+1}),{expectedDay:ov.day})) return;
    const step = passed ? 2 : 1;
    const gap = st.darknessGap - step;
    if (gap <= 0) {
      patch({ darknessGap: st.darknessStartGap, caughtUp: true, lastMineRoll: null });
    } else {
      patch({ darknessGap: gap, caughtUp: false });
    }
  };

  const rollMine = () => patch({ lastMineRoll: d(20), caughtUp: false });

  const addMine = () => {
    const name = newMine.trim();
    if (!name) return;
    patch({ mines: [...st.mines, { id: `m_${Date.now()}`, name, status: 'active' }] });
    setNewMine('');
  };
  const cycleMine = (id) => patch({
    mines: st.mines.map((m) => m.id === id
      ? { ...m, status: MINE_STATUS[(MINE_STATUS.indexOf(m.status) + 1) % MINE_STATUS.length] }
      : m),
  });
  const removeMine = (id) => patch({ mines: st.mines.filter((m) => m.id !== id) });

  const sealed = st.mines.filter((m) => m.status === 'sealed' || m.status === 'destroyed').length;

  const Section = ({ title, children, right }) => (
    <div className="border rounded-lg p-3 bg-base-100">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">{title}</h3>
        {right}
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Hexcrawl</h2>
        <button className="btn btn-xs" onClick={() => setShowSeq((v) => !v)}>
          {showSeq ? 'Hide' : 'Turn sequence'}
        </button>
      </div>

      {showSeq && (
        <div className="border rounded-lg p-3 bg-amber-50 text-sm space-y-2">
          <div className="space-y-1">
            <div className="font-bold">Each day on the Overland map</div>
            <div><b>1. Start of day</b> — roll for a Wilderness Encounter (below), then refresh Move points to max: <b>{hr.hexMoveMounted} MP</b> mounted, <b>{hr.hexMoveFoot} MP</b> on foot{st.onFoot ? ' (on foot now)' : ''}. Update the mine tracker.</div>
            <div><b>2. Spend MP</b> — move hex by hex paying each hex's terrain cost, and take Overland actions. Search a hex (1 MP) to reveal its Exploration Token → roll on that terrain's chart. You may stop early; unused MP are lost.</div>
            <div><b>3. End of day</b> — +1 Day. Darkness advances 1 hex (2 if it passed you). If it reaches your start, roll d20 for the Mine it hits, then it resets.</div>
          </div>

          <div className="border-t border-amber-300 pt-2">
            <div className="font-semibold">Terrain move cost</div>
            <div className="text-xs">Easy <b>1 MP</b> (roads, rails, intact towns) · Medium <b>2 MP</b> (blank hexes) · Tough <b>3 MP</b> (mines, mountains, hills, rivers, forests, swamp, desert, ruins). Easy overlay wins (road over river = Easy).</div>
          </div>

          <div className="border-t border-amber-300 pt-2">
            <div className="font-semibold">Basic Overland actions</div>
            <div className="text-xs">Move (1/2/3 MP, one hex) · Search (1 MP, reveal token, once per hex/day) · Rest (1 MP, each Hero heals D6 Wounds/Sanity) · Press On (1 Grit/Hero, +2 MP for Moves only, once/day) · Camp (2 MP, ends Moves, each Hero heals 2D6, then keyword actions).</div>
          </div>

          <div className="border-t border-amber-300 pt-2">
            <div className="font-semibold">Wilderness Encounter check</div>
            <div className="text-xs">Daily d8; on <b>≤{encThreshold}</b> ({st.onFoot ? 'on foot' : 'mounted'}) a Wilderness Encounter occurs. Searching a hex instead rolls on that hex's <b>Terrain</b> chart.</div>
          </div>

          {hr.hexAdvEncounters && <div className="text-purple-700 border-t border-amber-300 pt-2"><b>Advanced Encounters on:</b> also run the tile's named encounter (uncancellable).</div>}
          {hr.hexNoFullHeal && <div className="text-red-700">No full heal at end of Adventure.</div>}
        </div>
      )}

      <OverlandMap openDrawer={openDrawer} />
      {oldDay && <button className="btn min-h-[44px] w-full" onClick={() => editOverland((now) => ({ ...now, day: oldDay }),{initialOnly:true})}>Continue from day {oldDay}</button>}

      {/* Day + Darkness pursuit */}
      <Section
        title={`Day ${ov.day}`}
        right={
          <div className="flex gap-1">
            <button className="btn btn-xs btn-primary" onClick={() => advanceDay(false)}>+1 Day</button>
            <button className="btn btn-xs" onClick={() => advanceDay(true)} title="Darkness has passed your marker (moves 2)">+1 Day (Darkness passed)</button>
          </div>
        }
      >
        <div className="mt-2 text-sm flex items-center gap-2 flex-wrap">
          <span>Darkness is <b>{st.darknessGap}</b> space{st.darknessGap === 1 ? '' : 's'} from your start.</span>
          <button className="btn btn-xs" onClick={() => patch({ darknessGap: st.darknessGap + 1 })}>+1</button>
          <button className="btn btn-xs" onClick={() => patch({ darknessGap: Math.max(0, st.darknessGap - 1) })}>−1</button>
          <label className="text-xs text-gray-600 ml-2">resets to
            <input type="number" value={st.darknessStartGap} min={1}
              onChange={(e) => patch({ darknessStartGap: Math.max(1, Number(e.target.value) || 1) })}
              className="input input-bordered input-xs w-14 ml-1" />
          </label>
        </div>
        {st.caughtUp && (
          <div className="mt-2 text-sm text-red-700 font-semibold">
            Darkness reached your start — roll for the Mine it hits:
            <button className="btn btn-xs btn-danger ml-2" onClick={rollMine}>Roll d20</button>
          </div>
        )}
        {st.lastMineRoll != null && (
          <Strike key={st.lastMineRoll} n={st.lastMineRoll} ov={ov} edit={editOverland} done={() => patch({ lastMineRoll: null })} />
        )}
      </Section>

      {/* Movement + encounter */}
      <Section title="Movement & Wilderness Encounter">
        <label className="inline-flex items-center gap-2 text-sm mt-1">
          <input type="checkbox" className="checkbox checkbox-sm" checked={st.onFoot}
            onChange={(e) => patch({ onFoot: e.target.checked })} />
          Someone is on foot
        </label>
        <div className="mt-1 text-sm">Movement this turn: <b>{movement}</b> · Encounter on d8 ≤ <b>{encThreshold}</b></div>
        <button className="btn btn-sm btn-primary mt-2" onClick={rollEncounter}>Roll d8 for Wilderness Encounter</button>
        {st.lastEncounter && (
          <div className={`mt-2 text-sm ${st.lastEncounter.triggered ? 'text-red-700 font-semibold' : 'text-gray-700'}`}>
            Rolled <b>{st.lastEncounter.roll}</b> vs ≤{st.lastEncounter.threshold} —{' '}
            {st.lastEncounter.triggered ? 'Wilderness Encounter!' : 'no encounter.'}
          </div>
        )}
        {st.lastEncounter?.entry && (
          <div className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-sm text-gray-800">
            <div>
              <span className="font-mono font-bold">D100 → {String(st.lastEncounter.entry.n).padStart(2, '0')}</span>{' '}
              <b>{st.lastEncounter.entry.title}</b>
            </div>
            {st.lastEncounter.entry.kw?.length > 0 && (
              <div className="text-xs text-gray-600">{st.lastEncounter.entry.kw.join(' • ')}</div>
            )}
            <HexcrawlText key={'w' + st.lastEncounter.entry.n} kind="wilderness" n={st.lastEncounter.entry.n} />
            <button className="btn btn-sm btn-dark mt-1" onClick={rerollEntry}>Reroll D100</button>
          </div>
        )}

        <div className="mt-4 border-t border-gray-200 pt-3">
          <div className="text-sm font-semibold">Terrain Encounter (on a Search)</div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <select
              className="rounded border border-gray-400 bg-white px-2 py-1 text-sm"
              value={st.terrainSel}
              onChange={(e) => patch({ terrainSel: e.target.value })}
            >
              {TERRAIN_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            <button className="btn btn-sm btn-primary" onClick={rollTerrain}>Roll D20 on this terrain</button>
          </div>
          {st.lastTerrainEnc?.entry && (
            <div className="mt-2 rounded border border-sky-300 bg-sky-50 p-2 text-sm text-gray-800">
              <div>
                <span className="font-mono font-bold">{st.lastTerrainEnc.entry.terrain} D20 → {String(st.lastTerrainEnc.entry.n).padStart(2, '0')}</span>{' '}
                <b>{st.lastTerrainEnc.entry.title}</b>
              </div>
              {st.lastTerrainEnc.entry.kw?.length > 0 && (
                <div className="text-xs text-gray-600">{st.lastTerrainEnc.entry.kw.join(' • ')}</div>
              )}
              <HexcrawlText key={st.lastTerrainEnc.entry.terrain + st.lastTerrainEnc.entry.n} kind="terrain"
                terrain={TERRAIN_TYPES.find((t) => t.label === st.lastTerrainEnc.entry.terrain)?.id} n={st.lastTerrainEnc.entry.n - 1} />
              <button className="btn btn-sm btn-dark mt-1" onClick={rollTerrain}>Reroll D20</button>
            </div>
          )}
        </div>
      </Section>

      {/* Mine objectives tracker */}
      <Section title={st.mines.length ? `Other places (${sealed}/${st.mines.length} cleared)` : 'Other places'}>
        <div className="flex gap-2 mt-2">
          <input className="input input-bordered input-sm flex-1 min-w-0" placeholder="Add a place"
            value={newMine} onChange={(e) => setNewMine(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addMine(); }} />
          <button className="btn btn-sm btn-primary" onClick={addMine}>Add</button>
        </div>
        <div className="mt-2 space-y-1">
          {st.mines.length === 0 && <p className="text-sm text-gray-500">For places that are not on the Overland Map above. Tap a status to cycle Active → Sealed → Destroyed → Overrun.</p>}
          {st.mines.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 border rounded p-1.5">
              <span className="font-medium text-sm break-words">{m.name}</span>
              <div className="flex items-center gap-1 shrink-0">
                <button className={`px-2 py-0.5 rounded border text-xs capitalize ${STATUS_STYLE[m.status]}`}
                  onClick={() => cycleMine(m.id)}>{m.status}</button>
                <button className="btn btn-xs btn-ghost" onClick={() => removeMine(m.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Jobs Board */}
      <Section title="Jobs Board">
        <div className="text-sm text-gray-700">
          Roll 2D10 for the Jobs Board. You may take the job rolled or either neighbour (rolled ±1).
          <b> Mandatory!</b> jobs must be taken.
        </div>
        <button className="btn btn-sm btn-primary mt-2" onClick={rollJobs}>Roll 2D10 for Jobs Board</button>
        {st.lastJobs && (
          <div className="mt-2">
            <div className="text-xs text-gray-600">Rolled <b>{String(st.lastJobs.roll).padStart(2, '0')}</b> — choose one of:</div>
            <div className="mt-1 space-y-2">
              {st.lastJobs.postings.map((j) => (
                <div
                  key={j.n}
                  className={`rounded border p-2 text-sm ${
                    j.n === st.lastJobs.roll
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}
                >
                  <div>
                    <span className="font-mono font-bold">{String(j.n).padStart(2, '0')}</span>{' '}
                    <b>{j.title}</b>
                    {j.kw.includes('Mandatory!') && (
                      <span className="ml-2 rounded bg-red-600 px-1 text-xs font-semibold text-white">Mandatory!</span>
                    )}
                  </div>
                  {j.kw.length > 0 && <div className="text-xs text-gray-600">{j.kw.join(' • ')}</div>}
                  <div className="text-xs text-gray-700">
                    <span className="font-semibold">Location:</span> {j.loc} · <span className="font-semibold">Time:</span> {j.time}
                  </div>
                  <HexcrawlText kind="jobs" n={j.n} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

      <Section title="Missions"><HexcrawlMissions /></Section>
    </div>
  );
}

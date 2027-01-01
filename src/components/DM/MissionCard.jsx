import {PageButton} from '../PackPages';
import {includedMission} from '../../utils/expansions';
import {useWorld} from '../../context/WorldContext';
import {themeOf,FORTRESS,SETTING_LABEL} from '../../utils/themes';
import React, { useState } from 'react';
import { WARMASTERS, missionWarmaster } from '../../data/enemies/threatLeaders';
import CardActions from './CardActions';
import HonorPanel from './HonorPanel';
import { MISSIONS, missionById, missionHold, missionWorld } from '../../data/missions';

const lines = (rules) => rules.map((r) => (typeof r === 'string' ? r : r.plain || `${r.action}: ${r.text}`));
const Rows = ({ title, rows }) => rows.length > 0 && <div><h4 className="font-bold">{title}</h4>
  {rows.map(([name, text]) => <p key={name} className="mt-1 break-words"><b>{name}.</b> {text}</p>)}</div>;
const Fold = ({ title, children, ...rest }) => <details className="rounded border border-amber-700 bg-amber-50 text-sm text-stone-900" {...rest}>
  <summary className="flex min-h-[44px] cursor-pointer items-center !px-3 font-bold">{title}</summary><div className="space-y-3 px-3 pb-3">{children}</div></details>;

export function MissionText({ mission: m }) {
  return <div className="space-y-3 text-sm">
    {m.page && <div className="pack-hand"><PageButton number={m.page}>Printed mission · {m.name}</PageButton>
      {m.continuation && <PageButton number={m.continuation}>Objectives &amp; results</PageButton>}
      {m.references?.map(n=><PageButton key={n} number={n}/>)}</div>}
    <p><b>Goal.</b> {m.goal}</p>
    <p><b>Set up.</b> {m.setup}</p>
    {m.map && <MissionMap mission={m} />}
    <Rows title="Special Rules" rows={m.rules} />
    <Rows title="Objectives" rows={m.steps} />
    <div><h4 className="font-bold">Reward</h4>{lines(m.win).map((t) => <p key={t}>{t}</p>)}</div>
    <div><h4 className="font-bold">Failure</h4>{lines(m.lose).map((t) => <p key={t}>{t}</p>)}</div>
    {m.story && <div><h4 className="font-bold">Only in the Story Campaign</h4>{m.story.map((t) => <p key={t} className="mt-1 break-words">{t}</p>)}</div>}
  </div>;
}

/** Pick a printed Mission. Its objective, target and name are filled in. */
export function MissionPicker({ draft, setDraft, normalHold = 7 }) {
  const picked = missionById(draft.card);
  const {world}=useWorld() || {};
  const names = [...new Set(MISSIONS.filter(includedMission).map((m) => m.pack))];
  // Packs that always start in the Fortress say so. They go last in a Western game, and the basic ones first in a Fortress game.
  const inFortress = (pack) => MISSIONS.filter((m) => m.pack === pack).every((m) => missionWorld(m) === FORTRESS);
  const priority = (pack) => (pack === 'Forbidden Fortress: Basic Missions' ? 0 : pack === 'Forbidden Fortress' ? 1 : 2);
  // The Missions of the setting you are in come first.
  const here = themeOf(world), ours = (pack) => here !== 'Mines' && here !== FORTRESS && MISSIONS.some((m) => m.pack === pack && themeOf(missionWorld(m)) === here);
  const packs = names.map((pack) => [pack, inFortress(pack)])
    .sort((a, b) => ours(b[0]) - ours(a[0]))
    .sort(here !== 'Mines' && here !== FORTRESS ? () => 0 : themeOf(world) === FORTRESS ? (a, b) => priority(a[0]) - priority(b[0]) : (a, b) => a[1] - b[1]);
  const choose = (id) => {
    const m = missionById(id);
    if (!m) return setDraft({ ...draft, card: null, title: '', goal: 'free', hbtdThreshold: normalHold });
    setDraft({ ...draft, card: m.id, title: m.name, goal: m.clues ? 'clues' : 'free', target: m.clues || 1, hbtdThreshold: missionHold(m, normalHold) });
  };
  return <div className="space-y-2">
    <label htmlFor="printed-mission">Printed Mission (optional)</label>
    <select id="printed-mission" className="select select-bordered min-h-[44px] w-full" value={draft.card || ''} onChange={(e) => choose(e.target.value)}>
      <option value="">None, or my own</option>
      {packs.map(([pack, fortress]) => <optgroup key={pack} label={fortress && !pack.startsWith(FORTRESS) ? `${FORTRESS}: ${pack}` : pack}>{MISSIONS.filter((m) => m.pack === pack).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>)}
    </select>
    {picked && missionWorld(picked) && missionWorld(picked) !== FORTRESS && themeOf(missionWorld(picked)) !== 'Mines' && <p className="text-sm"><b>{SETTING_LABEL[themeOf(missionWorld(picked))]} Mission.</b> It starts in {missionWorld(picked)} and only uses that setting’s decks.</p>}
    {picked && missionWorld(picked) === FORTRESS && <p className="text-sm"><b>{FORTRESS} Mission.</b> It uses the Fortress map, Encounter and Threat decks.</p>}
    {picked && <Fold title="Read this Mission" key={picked.id}><MissionText mission={picked} /></Fold>}
  </div>;
}

/** The book's own picture of a fixed map. */
function MissionMap({ mission }) {
  return <img src={`/assets/images/maps/mission/${mission.map}.webp`} alt={`Fixed map for ${mission.name}`} loading="lazy" className="w-full rounded border border-stone-500" />;
}

/** The Mission during the Adventure: what matters now, the rules, and paying the Reward or Failure. */
export default function MissionCard({ state, world, manual, outcome = {}, saveOutcome, saveManualOutcome }) {
  const m = missionById(state.mission?.card);
  const [picked, setEnd] = useState(null);
  const end = outcome.end || picked;
  if (!m) return null;
  const boss = missionWarmaster(state.mission);
  const roll = state.lastRoll;
  const [now, card] = !roll ? [] : roll.double ? [m.onDouble, m.doubleCard] : roll.success ? [m.onHeld] : [m.onFail, m.failCard];
  const act = (rules, key) => <CardActions key={m.id + key} card={{ name: m.name, rules, effect: lines(rules).join(' ') }} world={world} manual={manual}
    {...(key === end && saveOutcome ? {
      applied:outcome.applied, missionResults:outcome.later || {}, saveCard:result=>saveOutcome(key,result),
      receipts:outcome.effects || [], saveEffects:(...args)=>saveManualOutcome(key,...args)
    } : {})} />;
  return <section className="space-y-2" aria-label="Mission">
    <p className="text-sm"><b>Goal.</b> {m.goal}</p>
    {m.map && <Fold title="The fixed map"><MissionMap mission={m} /></Fold>}
    {m.epicWith === 'Wasteland Warmaster' && <p className="text-sm"><b>Warmaster.</b> {boss}, who leads {WARMASTERS[boss].leads}. The app uses them in every Fight.</p>}
    {(now || card) && <div role="note" className="rounded border-2 border-amber-700 bg-amber-50 p-3 space-y-2 text-sm text-stone-900">
      <p><b>After this Hold Back the Darkness roll.</b> {now || lines(card).join(' ')}</p>{card && act(card, 'roll' + roll.timestamp)}</div>}
    {(m.onClue || m.clueCard) && <Fold title="Found a Clue Icon">
      {m.onClue && <p>{m.onClue}</p>}
      {m.clueCard && <>{lines(m.clueCard).map((t) => <p key={t}>{t}</p>)}{act(m.clueCard, 'clue' + state.mission.clues)}</>}
      <p>Then use Add clue, below.</p></Fold>}
    <Fold title="Mission rules"><MissionText mission={m} /></Fold>
    <Fold title="End of the Mission">
      <div className="flex gap-2" role="group" aria-label="How did it end?">{[['win', 'Success'], ['lose', 'Failure']].map(([k, label]) =>
        <button key={k} type="button" disabled={!!outcome.end && outcome.end !== k} aria-pressed={end === k} className={'btn min-h-[44px] flex-1' + (end === k ? ' btn-primary' : '')} onClick={() => setEnd(k)}>{label}</button>)}</div>
      {outcome.end && <p role="status">Mission result saved. Check the applied effects below.</p>}
      {outcome.effects?.map((e,i)=><p key={i}>{e.name} · {e.label} × {e.count}</p>)}
      {end && <>{lines(m[end]).map((t) => <p key={t}>{t}</p>)}{act(m[end], end)}<HonorPanel key={end} end={end} open={!!m.honor} /></>}
    </Fold>
  </section>;
}

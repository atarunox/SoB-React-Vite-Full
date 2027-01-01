import {campaignStorage} from '../../utils/campaignStorage.js';
import { manualRoll } from '../IncomingHits';
import { useAdventure } from '../../context/AdventureContext';
import { ONE_SHOT_LOOT } from '../../data/oneShot';
import { oneShotOn } from '../../utils/oneShot';
import { freshDread, homeDeck } from '../../utils/homeDecks';
import { fewerDice } from '../../utils/adventureModes';
import TableHelp from '../TableHelp';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { crossed, moveDarkness as moveSpaces, shortSpace } from '../../utils/depthTrack';
import { heroesFor } from '../../utils/positions';
import { planCard } from '../../utils/cardPlan';
import { runPlan } from '../../utils/runPlan';
import { drawRewards } from '../../utils/drawRewards';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { useWorld } from '../../context/WorldContext';
import { useScannedCards } from '../../hooks/useScannedCards';
import { usePosse } from '../../context/PosseContext';
import { actionLabel, applyAction, KINDS, parseCard, rollTest } from '../../utils/cardEffects';
import { rollND, rollPeril } from '../../utils/diceHelpers';

const idOf = (h) => h.id || h.localId;
const autoUI = { roll: rollND, peril: rollPeril, promptChoice: (message) => (window.confirm(message) ? 0 : 1) };

// The controls behind "Do it by hand": tick heroes, tap an effect.
function ByHand({ card, journeyTest, journeyRolls = [], receipts = [], saveEffects, manual = false }) {
  const ui = manual ? { ...autoUI, roll:manualRoll, peril:()=>manualRoll(1,6,'Peril',3)[0] } : autoUI;
  const { posse, getLatestHero } = usePosse();
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const { state, advanceDarkness, updateAdventure } = useAdventure();
  const { battle } = useCombatState();
  const parsed = useMemo(() => parseCard(card), [card]);
  const {darkness} = parsed;
  const tests = parsed.tests.filter(t => !journeyTest || t.stat !== journeyTest.stat || Number(t.target) !== journeyTest.target);
  const actions = parsed.actions.filter(a => !journeyTest || a.kind !== 'xp');
  const [off, setOff] = useState([]);
  const [times, setTimes] = useState(1);
  const [log, setLog] = useState([]);
  const [otherTest, setLast] = useState(null);
  const last = otherTest || (journeyRolls.length ? {
    passed:journeyRolls.filter(r=>r.successes).map(r=>r.id),
    failed:journeyRolls.filter(r=>!r.successes).map(r=>r.id),
    count:Object.fromEntries(journeyRolls.map(r=>[r.id,r.successes])),
  } : null);
  const [custom, setCustom] = useState({ kind: 'horror', amount: '1' });
  const [perSuccess, setPerSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const picked = heroes.filter((h) => !off.includes(idOf(h)));
  const only = (keep) => setOff(heroes.map(idOf).filter((id) => !keep.includes(id)));

  async function run(job) {
    if (busy) return;
    setBusy(true);
    const lines = [];
    try { for (const h of picked) lines.push(...await job(getLatestHero(idOf(h)) || h)); }
    catch (err) {
      lines.push(err.name === 'AbortError' ? 'Cancelled. Earlier effects are still applied.' :
        'Could not finish. Check the affected heroes before retrying.');
    }
    finally { setLog(lines); setBusy(false); }
  }
  async function apply(action) {
    if (busy) return;
    const label = actionLabel(action);
    const targets = picked.map(h => ({
      hero:getLatestHero(idOf(h)) || h,
      count:perSuccess && last ? last.count[idOf(h)] || 0 : Number(times),
    })).filter(t => t.count > 0);
    const repeated = targets.filter(({hero}) => receipts.some(r => r.id===idOf(hero) && r.label===label));
    if (repeated.length && !window.confirm(label+' already applied to '+repeated.map(t=>t.hero.name).join(', ')+
      '. Apply again to all selected heroes?')) return;
    if (!targets.length) { setLog(['No affected heroes.']); return; }
    setBusy(true);
    const entries = [], patches = [], lines = [];
    try {
      for (const {hero,count} of targets) {
        const result = await applyAction({hero,action,times:count,ui});
        patches.push({id:idOf(hero),...result.patch});
        entries.push({id:idOf(hero),name:hero.name || 'Hero',label,count});
        lines.push(...result.log);
      }
      if (saveEffects) {
        if (!await saveEffects(entries,patches)) return setLog(['Not saved. Review the shared effects before retrying.']);
      } else {
        const guard = state.active ? {state,updateAdventure,patch:{}} : null;
        if (!await battle.commit(f=>f,patches,false,guard))
          return setLog(['Not saved. Review the latest heroes before retrying.']);
      }
      setLog(lines);
    } catch (err) {
      setLog([err.name==='AbortError' ? 'Cancelled.' : 'Could not finish. Check hero values before retrying.']);
    } finally { setBusy(false); }
  }

  async function moveDarkness() {
    if (busy || (receipts.some(r=>r.kind==='darkness') &&
      !window.confirm('Darkness already moved for this card. Move it again?'))) return;
    setBusy(true);
    try {
      const n = darkness === 'D3' ? (manual ? manualRoll(1,3,'Darkness')[0] : Math.ceil(rollND(1)[0]/2)) : Number(darkness);
      if (saveEffects) {
        if (!await saveEffects([{kind:'darkness',label:'Darkness',count:n}],[],n)) return setLog(['Darkness was not saved.']);
      } else if (!await advanceDarkness(n)) return setLog(['Darkness was not saved.']);
      setLog(['Darkness moved '+n+' forward.']);
    } catch (err) {
      setLog([err.name==='AbortError' ? 'Cancelled.' : 'Could not move Darkness.']);
    } finally { setBusy(false); }
  }

  async function test(t) {
    const passed = [], failed = [], count = {};
    await run(async (hero) => {
      const { rolls, successes } = await rollTest({ hero, test: t, ui });
      (successes ? passed : failed).push(idOf(hero));
      count[idOf(hero)] = successes;
      return [`${hero.name}: ${t.stat} ${t.target}+ [${rolls.join(', ')}] · ${successes ? successes + (successes === 1 ? ' success' : ' successes') : 'Failed'}`];
    });
    setLast({ passed, failed, count });
  }
  const validCustom = /^(\d{1,3}|\d?D\d{1,2})$/i.test(custom.amount.trim());

  return (
    <fieldset disabled={busy} className="min-w-0 space-y-3 text-sm">
      <div className="flex flex-wrap gap-x-4">
        {heroes.map((h) => <label key={idOf(h)} className="flex min-h-[44px] items-center gap-2">
          <input type="checkbox" checked={!off.includes(idOf(h))} onChange={(e) => setOff(e.target.checked ? off.filter((x) => x !== idOf(h)) : [...off, idOf(h)])} />
          {h.name}</label>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn min-h-[44px]" onClick={() => setOff([])}>All heroes</button>
        <button type="button" className="btn min-h-[44px]" onClick={() => only([idOf(heroes[Math.floor(Math.random() * heroes.length)] || {})])}>Random hero</button>
        {last && <><button type="button" className="btn min-h-[44px]" onClick={() => only(last.passed)}>Who passed</button>
          <button type="button" className="btn min-h-[44px]" onClick={() => only(last.failed)}>Who failed</button></>}
      </div>
      {tests.length > 0 && <div className="flex flex-wrap gap-2">{tests.map((t) => <button key={t.stat + t.target} type="button" className="btn min-h-[44px]"
        disabled={!picked.length} onClick={() => test(t)}>Roll {t.stat} {t.target}+</button>)}</div>}
      <label className="flex items-center gap-2">Times (for "for each...")
        <input type="number" min="1" max="99" value={times} onChange={(e) => setTimes(e.target.value)} className="min-h-[44px] w-16 rounded border px-2" /></label>
      {last && <label className="flex min-h-[44px] items-center gap-2"><input type="checkbox" checked={perSuccess} onChange={(e) => setPerSuccess(e.target.checked)} />
        Once for each success instead</label>}
      {darkness && state.active && <button type="button" className="btn btn-primary min-h-[44px]" onClick={moveDarkness}>Move Darkness {darkness}</button>}
      {actions.length > 0 && <div className="flex flex-wrap gap-2">{actions.map((a, i) => <button key={i} type="button" className="btn btn-primary min-h-[44px]"
        disabled={!picked.length} onClick={() => apply(a)}>{actionLabel(a)}</button>)}</div>}
      <div className="flex flex-wrap items-center gap-2">
        <span>Something else</span>
        <input aria-label="Amount" className="min-h-[44px] w-20 rounded border px-2" value={custom.amount} onChange={(e) => setCustom({ ...custom, amount: e.target.value })} />
        <select aria-label="Effect" className="min-h-[44px] rounded border px-2" value={custom.kind} onChange={(e) => setCustom({ ...custom, kind: e.target.value })}>
          {Object.entries(KINDS).filter(([kind])=>!journeyTest || kind!=='xp').map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
        <button type="button" className="btn min-h-[44px]" disabled={!picked.length || !validCustom || (!!journeyTest && custom.kind==='xp')} onClick={() => apply({ ...custom, amount: custom.amount.trim().toUpperCase() })}>Apply</button>
      </div>
      {log.length > 0 && <div role="status" className="rounded border bg-white p-2">{log.map((l, i) => <p key={i}>{l}</p>)}</div>}
    </fieldset>
  );
}

// Who takes a test on cards whose Hero icon is not recorded. Asked once for each card.
const ICONS = 'sob_card_icons_v1';
const readIcons = () => { try { return JSON.parse(campaignStorage.getItem(ICONS)) || {}; } catch { return {}; } };
const saveIcon = (id, who) => { try { campaignStorage.setItem(ICONS, JSON.stringify({ ...readIcons(), [id]: who })); } catch { /* Asked again next time. */ } };
const btn = 'btn min-h-[44px]';
const tested = (steps) => steps.some((s) => s.test || s.repeat);

/** Hero buttons for what only the players know: who takes the test, or who it happened to. */
function Ask({ ask, heroes, value, onChange, onTarget, votes = {} }) {
  if (ask.type === 'target') return <div>
    <p className="font-semibold">{ask.label}: which Hero icon is on the card?</p>
    <div className="flex flex-wrap gap-2">{[['each', 'Every Hero'], ['one', 'One Hero'], ['random', 'Random Hero']].map(([k, label]) =>
      <button key={k} type="button" className={btn} onClick={() => onTarget(ask.id, k)}>{label}</button>)}</div>
  </div>;
  const many = ask.type === 'heroes';
  const on = [value ?? (ask.random ? 'random' : many && !ask.none ? heroes.map(idOf) : [])].flat();
  return <div role="group" aria-label={ask.label}>
    <p className="font-semibold">{/Hero/.test(ask.label) ? ask.label : `Who takes ${ask.label}?`}</p>
    <div className="flex flex-wrap gap-2">{heroes.map((h) => {
      const id = idOf(h), picked = on.includes(id);
      return <button key={id} type="button" aria-pressed={picked} className={btn + (picked ? ' btn-primary' : '')}
        onClick={() => onChange(ask.id, many ? (picked ? on.filter((x) => x !== id) : [...on, id]) : id)}>{picked ? '✓ ' : ''}{h.name}{votes[id] > 0 && ` · ${votes[id]} vote${votes[id] === 1 ? '' : 's'}`}</button>;
    })}
      {ask.random && <button type="button" aria-pressed={on.includes('random')} className={btn + (on.includes('random') ? ' btn-primary' : '')}
        onClick={() => onChange(ask.id, 'random')}>{on.includes('random') ? '✓ ' : ''}Random</button>}</div>
  </div>;
}

/** Auto roll, or dice thrown at the table. */
function TestDice({ table, onChange }) {
  return <div role="group" aria-label="Test dice">
    <p className="font-semibold">Test dice</p>
    <div className="flex flex-wrap gap-2">{[[false, 'Auto roll'], [true, 'Roll at the table']].map(([v, label]) =>
      <button key={label} type="button" aria-pressed={table === v} className={btn + (table === v ? ' btn-primary' : '')} onClick={() => onChange(v)}>{table === v ? '✓ ' : ''}{label}</button>)}</div>
    {table && <TableHelp title="How to roll it yourself" own={{ need: ['A D6 for each point of the Skill in the test. Lore 3 is three dice.'], steps: ['Roll them all at once.', 'Every die that shows the number on the card, or higher, is a success. One is enough to pass, unless the card says more.', 'Tap the button below. The app asks for the dice you rolled, and does the rest.'] }} />}
  </div>;
}

/** "Do this or that", and Grit re-rolls. */
function ChoicePad({ entry, onPick, onCancel }) {
  const box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView?.({ block: 'center' }); }, []);
  return <div ref={box} role="group" aria-label="Choose one" className="rounded border-2 border-amber-700 bg-white p-3 space-y-3">
    <p className="font-semibold whitespace-pre-line">{entry.title}</p>
    <div className="space-y-2">{entry.options.map((label, i) => <button key={i} type="button" className="btn min-h-[44px] w-full" onClick={() => onPick(i)}>{label}</button>)}</div>
    <button type="button" className={btn} onClick={onCancel}>Cancel</button>
  </div>;
}

/** Tap in dice thrown at the table, one at a time. */
export function DicePad({ entry, onDone, onCancel }) {
  const { count, sides, label, min } = entry;
  const [dice, setDice] = useState([]);
  const box = useRef(null);
  useEffect(() => { box.current?.scrollIntoView?.({ block: 'center' }); }, []);
  const faces = Array.from({ length: sides - min + 1 }, (_, i) => min + i);
  const full = dice.length === count;
  return <div ref={box} role="group" aria-label="Enter table dice" className="rounded border-2 border-amber-700 bg-white p-3 space-y-3">
    <p className="font-semibold">{label}</p>
    <p aria-live="polite">Roll {count} {count === 1 ? 'die' : 'dice'} (D{sides}). Entered {dice.length} of {count}: {dice.join(', ') || 'none'}</p>
    <div className="flex flex-wrap gap-2">{faces.map((n) => <button key={n} type="button" className={btn + ' min-w-[44px]'} disabled={full}
      aria-label={`Rolled ${n}`} onClick={() => setDice([...dice, n])}>{n}</button>)}</div>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-primary min-h-[44px]" disabled={!full} onClick={() => onDone(dice)}>Use these dice</button>
      <button type="button" className={btn} disabled={!dice.length} onClick={() => setDice(dice.slice(0, -1))}>Remove last</button>
      <button type="button" className={btn} onClick={() => onDone(rollND(count, sides).map((n) => Math.max(min, n)))}>Auto roll this</button>
      <button type="button" className={btn} onClick={onCancel}>Cancel</button>
    </div>
  </div>;
}

/**
 * One button that does what the card says: tests, saves, damage, rewards, Growing
 * Dread and the Depth Track. What needs the table (cards to draw, tokens to pick)
 * is listed underneath.
 * `voted` ({ ask, count, leader }) is the Heroes' vote for who takes the test. The DM's own tap wins.
 * Explore passes `applied` and `saveCard` so the result is stored with the encounter.
 */
export default function CardActions({ card, choice: chosen = null, die = null, given = {}, applied = null, saveCard, missionResults, onChoose, voted = null, phoneDice = null, inPlay = false, world: region, tile = null, children, ...hand }) {
  const { manual = false } = hand;
  const [entry, setEntry] = useState(null);
  const { world: here } = useWorld() || {};
  const world = region || here || 'Mines';
  const registry = useDeckRegistry();
  const scannedLoot = useScannedCards('loot', world);
  const [table, setTable] = useState(null); // null follows the Explore dice setting.
  const byTable = table ?? manual;
  const pad = (count, sides = 6, label = 'Roll', min = 1) => (count ? new Promise((resolve, reject) => {
    setEntry({ key: Math.random(), count, sides, label, min, resolve, reject });
  }) : Promise.resolve([]));
  const choose = (title, options) => new Promise((resolve, reject) => { setEntry({ key: Math.random(), title, options, resolve, reject }); });
  // The choice is for skill tests. Saves and damage follow the Explore dice setting.
  const ui = { ...autoUI, ...(manual ? { roll: pad, reroll: pad, peril: async () => (await pad(1, 6, 'Peril die', 3))[0] } : {}), rollTest: byTable ? pad : rollND,
    choose, promptChoice: (message, options = [{ label: 'Yes' }, { label: 'No' }]) => choose(message, options.map((o) => o.label ?? o)) };
  const { posse, getLatestHero } = usePosse();
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const { state, updateAdventure } = useAdventure();
  const { growingDreadDeck = [], growingDreadHand = [], setGrowingDreadDeck, setGrowingDreadHand, addToHand, battle } = useCombatState();
  const [icons, setIcons] = useState(readIcons);
  const [choice, setChoice] = useState(chosen);
  const [picks, setPicks] = useState({});
  const [local, setLocal] = useState(null);
  const [later, setLater] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const alone = heroes.length === 1;
  const option = chosen ?? choice;
  const plan = useMemo(() => {
    const first = planCard(card, { choice: option, die, targets: icons });
    // With one Hero there is nothing to ask.
    return alone ? planCard(card, { choice: option, die, targets: { ...icons, ...Object.fromEntries(first.asks.filter((a) => a.type === 'target').map((a) => [a.id, 'each'])) } }) : first;
  }, [card, option, die, icons, alone]);
  const done = applied || local;
  const answer = (ask, from = picks, about = heroes) => from[ask.id] ?? (voted?.ask === ask.id && voted.leader ? voted.leader : null) ?? (ask.random ? 'random' : alone && ask.type !== 'target' ? idOf(heroes[0]) : ask.type === 'heroes' && !ask.none ? about.map(idOf) : undefined);
  const complete = (asks, from, about) => asks.every((a) => { const v = answer(a, from, about); return v !== undefined && [v].flat().length > 0; });

  function pickIcon(id, who) { saveIcon(id, who); setIcons((prev) => ({ ...prev, [id]: who })); }

  /** Dice from the Heroes' own phones. When the card names one Hero, only that Hero's. */
  function rolledOn(what, from, about) {
    const one = what.asks.find((a) => a.type === 'hero' && !a.random);
    const who = one && answer(one, from, about);
    return phoneDice ? phoneDice(typeof who === 'string' && who !== 'random' ? who : null) : {};
  }
  /** Roll and work everything out first, then save it in one go. */
  async function carryOut(what, from, trigger, about = heroes) {
    if (busy) return;
    if (missionResults && trigger == null && hand.receipts?.length &&
        !window.confirm('You already applied some Mission effects by hand. Applying the full result could pay them twice. Continue?')) return;
    if (missionResults?.[trigger] && !window.confirm('This effect was already applied. Apply it again for another qualifying event or hero?')) return;
    setBusy(true); setError('');
    try {
      const spaces = [...(state.growingDreadSpaces || []), ...(state.bloodSpatterSpaces || [])];
      const result = await runPlan({
        plan: what, ui, heroes: about.map((h) => getLatestHero(idOf(h)) || h),
        picks: Object.fromEntries(what.asks.map((a) => [a.id, answer(a, from, about)])),
        ...(trigger ? {} : { given: { ...rolledOn(what, from, about), ...given }, givenDie: die }),
        board: { lessDice: fewerDice(state.active && state.mission), darkness: state.trackLength - state.darkness, dread: growingDreadHand.length, passed: spaces.filter((n) => n > state.darkness).length, archive: state.archive || 0 },
      });
      const track = {};
      if (result.darkness && state.active) {
        track.darkness = moveSpaces(state, result.darkness);
        const over = result.darkness > 0 ? crossed(state, state.darkness, track.darkness) : { dread: [], blood: [] };
        for (const at of over.dread) result.notes.push(`Darkness reached space ${shortSpace(at, state.trackLength)}, a Growing Dread space.`);
        for (const at of over.blood) result.notes.push(`Darkness reached space ${shortSpace(at, state.trackLength)}, a Blood Spatter space.`);
      }
      if (result.swap && state.active) { track.darkness = state.depth; track.depth = state.darkness; }
      if (result.archive && state.active) track.archive = Math.max(0, (state.archive || 0) + result.archive);
      if (result.depth && state.active) track.depth = Math.max(0, Math.min(state.trackLength, state.depth + result.depth));
      const { loot, left, ids } = drawRewards(registry, result.draws, world, scannedLoot, Math.random, oneShotOn(state) ? ONE_SHOT_LOOT : null);
      for (const d of left) result.notes.push(`${d.name}: draw ${d.count} ${d.deck} card${d.count === 1 ? '' : 's'}.`);
      const record = { summary: result.summary, lines: result.lines, loot: loot.map((c) => `${c.drawnFor}: ${c.name}`), notes: result.notes, attack: result.attack, triggers: result.triggers };
      if (saveCard && (trigger == null || missionResults)) {
        if (!await saveCard({ ...result, record, track, loot, trigger })) { ids.forEach(registry.release); setError('Not saved. Review the latest result before retrying.'); return; }
      } else if (loot.length || result.patches.length || Object.keys(track).length) {
        // Even outside Explore, never award the loot separately from the cost.
        const guard = state.active ? {state,updateAdventure,patch:track} : null;
        const saved = await battle.commit(f=>loot.length ? {...f,loot:[...f.loot,...loot]} : f,
          result.patches,false,guard);
        if (!saved) {
          ids.forEach(registry.release);
          setError('Not saved. Review the latest heroes and adventure before retrying.');
          return;
        }
      }
      if (result.dread) {
        const pile = freshDread(growingDreadDeck, homeDeck(here, state));
        const drawn = pile.slice(0, result.dread).map((c) => ({ ...c, hidden: true }));
        setGrowingDreadDeck(pile.slice(drawn.length));
        setGrowingDreadHand((prev) => [...prev, ...drawn]);
        drawn.forEach((c) => addToHand({ type: 'growingDread', ...c }));
        if (drawn.length < result.dread) record.notes.push('The Growing Dread deck ran out. Reshuffle it for the rest.');
      }
      if (trigger != null) setLater((prev) => ({ ...prev, [trigger]: record }));
      else setLocal(record);
    } catch (err) {
      setError(err.name === 'AbortError' ? 'Cancelled. Nothing changed.' : 'Could not finish. Nothing was saved.');
    } finally { setBusy(false); setEntry(null); }
  }

  const nothing = !plan.steps.length && !plan.triggers.length;
  const doable = plan.steps.some((s) => !s.note);
  const showLater = (i) => (doable && !inPlay ? done && (done.triggers || []).includes(i) : inPlay || !plan.triggers[i].when);
  return <section className="mt-3 rounded border border-amber-700 bg-amber-50 p-3 text-stone-900 space-y-3 text-sm" aria-label="Apply this card">
    {plan.choices.length > 0 && (chosen == null || onChoose) && !done && <div role="group" aria-label="Choose">
      <p className="font-semibold">Choose</p>
      <div className="flex flex-wrap gap-2">{plan.choices.map((label, i) => <button key={label} type="button" aria-pressed={option === i}
        className={btn + (option === i ? ' btn-primary' : '')} onClick={() => { onChoose ? onChoose(i) : setChoice(i); setPicks({}); }}>{label}</button>)}</div>
    </div>}
    <fieldset disabled={busy} className="min-w-0 space-y-3">
      {!done && !inPlay && option == null && plan.choices.length > 0 ? null : <>
        {!done && !inPlay && doable && <>
          {plan.steps.some(s=>s.repeat && (s.single || s.each)) && <p>Repeat until success or knockout. Apply once to resolve all attempts and XP.</p>}
          {plan.asks.map((a) => (alone && a.type !== 'target' ? null : <Ask key={a.id + a.type} ask={a} heroes={heroes} value={picks[a.id] ?? (voted?.ask === a.id ? voted.leader ?? undefined : undefined)} votes={voted?.ask === a.id ? voted.count : undefined}
            onChange={(id, v) => setPicks((prev) => ({ ...prev, [id]: v }))} onTarget={pickIcon} />))}
          {tested(plan.steps) && <TestDice table={byTable} onChange={setTable} />}
          <button type="button" className="btn btn-primary min-h-[44px] w-full" disabled={!heroes.length || !complete(plan.asks)}
            onClick={() => carryOut(plan, picks)}>Apply to heroes</button>
          {!heroes.length && <p>No active heroes.</p>}
        </>}
        {!done && !inPlay && !doable && !nothing && plan.steps.length > 0 && <Notes title="At the table" notes={plan.steps.map((s) => s.note)} own={card.table} />}
        {nothing && plan.choices.length === 0 && <p>No effect.</p>}
      </>}
      {inPlay && <TableHelp text={plan.steps.map((x) => x.note || '').join('\n')} own={card.table} />}
      {error && <p role="alert">{error}</p>}
      {done && !inPlay && <Result record={done} own={card.table} />}
      {plan.triggers.map((t, i) => (showLater(i) ? <Later key={i} trigger={t} heroes={heroes} alone={alone} result={missionResults?.[i] || later[i]}
        about={alone ? null : heroesFor(`${t.label || ''} ${t.text || ''}`, state, heroes, tile)} ready={(from, who) => complete(t.asks, from, who)} dice={tested(t.steps) && <TestDice table={byTable} onChange={setTable} />} onApply={(from, who) => carryOut(t, from, String(i), who)} /> : null))}
    </fieldset>
    {entry?.options && <ChoicePad key={entry.key} entry={entry} onPick={(i) => { setEntry(null); entry.resolve(i); }}
      onCancel={() => { setEntry(null); entry.reject(new DOMException('Cancelled', 'AbortError')); }} />}
    {entry?.count && <DicePad key={entry.key} entry={entry} onDone={(dice) => { setEntry(null); entry.resolve(dice); }}
      onCancel={() => { setEntry(null); entry.reject(new DOMException('Cancelled', 'AbortError')); }} />}
    <details>
      <summary className="min-h-[44px] cursor-pointer py-2">Do it by hand</summary>
      <div className="space-y-3">{children}<ByHand card={card} {...hand} /></div>
    </details>
  </section>;
}

function Notes({ title, notes, own = null, help = true }) {
  return <div className="space-y-2"><p className="font-semibold">{title}</p><ul className="list-disc pl-5">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>{help && <TableHelp text={notes.join('\n')} own={own} />}</div>;
}
function Result({ record, own = null }) {
  return <div role="status" className="rounded border bg-white p-2 space-y-2">
    <p className="font-semibold">Applied ✓</p>
    {(record.summary || []).map((l, i) => <p key={i} className="font-semibold">{l}</p>)}
    {!record.summary?.length && !record.loot?.length && <p>No hero values changed.</p>}
    {record.loot?.length > 0 && <><Notes title="Drawn into the Loot Pool" notes={record.loot} help={false} /><p>Claim them in Rewards.</p></>}
    {record.notes.length > 0 && <Notes title="Still to do at the table" notes={record.notes} own={own} />}
    {record.lines.length > 0 && <details open={record.lines.length < 7 || undefined}>
      <summary className="min-h-[44px] cursor-pointer py-2">Rolls</summary>
      {record.lines.map((l, i) => <p key={i}>{l}</p>)}
    </details>}
  </div>;
}
/** A rule that waits, such as "Any Hero ending their Move here...". It can happen more than once. */
function Later({ trigger, heroes: all, about, alone, result, ready, dice, onApply }) {
  const [picks, setPicks] = useState({});
  const [chosen, setChosen] = useState(null); // null follows the Map Tiles.
  const ids = chosen ?? about?.ids;
  const heroes = about ? all.filter((h) => ids.includes(idOf(h))) : all;
  const toggle = (id) => { setPicks({}); setChosen(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]); };
  return <div className="rounded border border-amber-700 p-2 space-y-2">
    <p>{trigger.label ? <><strong>{trigger.label}.</strong> {trigger.text}</> : trigger.text}</p>
    {about && <div role="group" aria-label={about.label}>
      <p className="font-semibold">{about.label}</p>
      <div className="flex flex-wrap gap-2">{all.map((h) => { const on = ids.includes(idOf(h)); return <button key={idOf(h)} type="button" aria-pressed={on}
        className={btn + (on ? ' btn-primary' : '')} onClick={() => toggle(idOf(h))}>{on ? '✓ ' : ''}{h.name}</button>; })}</div>
    </div>}
    {about && !heroes.length ? <p>No Heroes there, so nothing happens.</p> : <>
      {trigger.asks.map((a) => (alone && a.type !== 'target' || about && a.type === 'heroes' ? null : <Ask key={a.id} ask={a} heroes={heroes} value={picks[a.id]} onChange={(id, v) => setPicks((prev) => ({ ...prev, [id]: v }))} />))}
      {dice}
      <button type="button" className="btn btn-primary min-h-[44px]" disabled={!ready(picks, heroes)} onClick={() => onApply(picks, heroes)}>{trigger.label ? 'Apply' : 'This happened: apply'}</button>
    </>}
    {result && <Result record={result} />}
  </div>;
}

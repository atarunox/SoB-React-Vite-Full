import { manualRoll } from '../IncomingHits';
import { useAdventure } from '../../context/AdventureContext';
import React, { useMemo, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { actionLabel, applyAction, KINDS, parseCard, rollTest } from '../../utils/cardEffects';
import { rollND, rollPeril } from '../../utils/diceHelpers';

const idOf = (h) => h.id || h.localId;
const autoUI = { roll: rollND, peril: rollPeril, promptChoice: (message) => (window.confirm(message) ? 0 : 1) };

// Tap an effect to apply it to the ticked heroes. Rules that stay in play are the DM's.
export default function CardActions({ card, journeyTest, journeyRolls = [], receipts = [], saveEffects, manual = false }) {
  const ui = manual ? { ...autoUI, roll:manualRoll, peril:()=>manualRoll(1,6,'Peril',3)[0] } : autoUI;
  const { posse, updateHero, getLatestHero } = usePosse();
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const { state, advanceDarkness } = useAdventure();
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
        for (const patch of patches) await updateHero(patch);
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
      } else await advanceDarkness(n);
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

  return <details className="mt-3 rounded border border-amber-700 bg-amber-50 p-3 text-stone-900" open={!!(tests.length || actions.length || darkness) || undefined}>
    <summary className="min-h-[44px] cursor-pointer py-2 font-semibold">Apply this card to heroes</summary>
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
  </details>;
}

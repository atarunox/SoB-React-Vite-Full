import { manualRoll } from '../IncomingHits';
import { useAdventure } from '../../context/AdventureContext';
import React, { useMemo, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { actionLabel, applyAction, KINDS, parseCard, rollTest } from '../../utils/cardEffects';
import { rollND, rollPeril } from '../../utils/diceHelpers';

const idOf = (h) => h.id || h.localId;
const autoUI = { roll: rollND, peril: rollPeril, promptChoice: (message) => (window.confirm(message) ? 0 : 1) };

// Tap an effect to apply it to the ticked heroes. Rules that stay in play are the DM's.
export default function CardActions({ card, journeyTest, journeyRolls = [], receiptKey, manual = false }) {
  const ui = manual ? { ...autoUI, roll:manualRoll, peril:()=>manualRoll(1,6,'Peril',3)[0] } : autoUI;
  const [receipts,setReceipts] = useState(() => {
    try {
      const saved = receiptKey && JSON.parse(sessionStorage.getItem('sob_explore_effects'));
      if (saved?.key === receiptKey && Array.isArray(saved.entries)) return saved.entries;
    } catch { /* session storage unavailable */ }
    return [];
  });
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
  const apply = (action) => {
    const label = actionLabel(action);
    if (receiptKey && receipts.some(r=>r.label===label && picked.some(h=>idOf(h)===r.id)) &&
      !window.confirm('You already applied this effect to a selected hero in this tab. Apply it again?')) return;
    const entries = [...receipts];
    return run(async (hero) => {
      const count = perSuccess && last ? last.count[idOf(hero)] || 0 : times;
      if (!count) return [`${hero.name}: no successes`];
      const { patch, log: lines } = await applyAction({ hero, action, times: count, ui });
      await updateHero({ id: idOf(hero), ...patch });
      if (receiptKey) {
        entries.push({id:idOf(hero),name:hero.name,label,count});
        setReceipts([...entries]);
        try { sessionStorage.setItem('sob_explore_effects',JSON.stringify({key:receiptKey,entries})); }
        catch { /* The current view still has the receipt. */ }
      }
      return lines;
    });
  };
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
      {receipts.length>0 && <div><strong>Applied in this tab</strong>
        {receipts.map((r,i)=><p key={i}>{r.name} · {r.label} × {r.count}</p>)}
      </div>}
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
      {darkness && state.active && <button type="button" className="btn btn-primary min-h-[44px]" onClick={() => {
        let n = Number(darkness);
        if (darkness === 'D3') {
          try { n = manual ? manualRoll(1,3,'Darkness')[0] : Math.ceil(rollND(1)[0] / 2); }
          catch (err) { if (err.name==='AbortError') return; throw err; }
        }
        advanceDarkness(n); setLog([`Darkness moved ${n} forward.`]);
      }}>Move Darkness {darkness}</button>}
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

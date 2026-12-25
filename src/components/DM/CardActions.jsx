import { useAdventure } from '../../context/AdventureContext';
import React, { useMemo, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { actionLabel, applyAction, KINDS, parseCard, rollTest } from '../../utils/cardEffects';
import { rollND, rollPeril } from '../../utils/diceHelpers';

const idOf = (h) => h.id || h.localId;
const ui = { roll: rollND, peril: rollPeril, promptChoice: (message) => (window.confirm(message) ? 0 : 1) };

// Tap an effect to apply it to the ticked heroes. Rules that stay in play are the DM's.
export default function CardActions({ card }) {
  const { posse, updateHero, getLatestHero } = usePosse();
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  const { state, advanceDarkness } = useAdventure();
  const { tests, actions, darkness } = useMemo(() => parseCard(card), [card]);
  const [off, setOff] = useState([]);
  const [times, setTimes] = useState(1);
  const [log, setLog] = useState([]);
  const [last, setLast] = useState(null);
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
    finally { setLog(lines); setBusy(false); }
  }
  const apply = (action) => run(async (hero) => {
    const count = perSuccess && last ? last.count[idOf(hero)] || 0 : times;
    if (!count) return [`${hero.name}: no successes`];
    const { patch, log: lines } = await applyAction({ hero, action, times: count, ui });
    updateHero({ id: idOf(hero), ...patch });
    return lines;
  });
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
      {darkness && state.active && <button type="button" className="btn btn-primary min-h-[44px]" onClick={() => {
        const n = darkness === 'D3' ? Math.ceil(rollND(1)[0] / 2) : Number(darkness);
        advanceDarkness(n); setLog([`Darkness moved ${n} forward.`]);
      }}>Move Darkness {darkness}</button>}
      {actions.length > 0 && <div className="flex flex-wrap gap-2">{actions.map((a, i) => <button key={i} type="button" className="btn btn-primary min-h-[44px]"
        disabled={!picked.length} onClick={() => apply(a)}>{actionLabel(a)}</button>)}</div>}
      <div className="flex flex-wrap items-center gap-2">
        <span>Something else</span>
        <input aria-label="Amount" className="min-h-[44px] w-20 rounded border px-2" value={custom.amount} onChange={(e) => setCustom({ ...custom, amount: e.target.value })} />
        <select aria-label="Effect" className="min-h-[44px] rounded border px-2" value={custom.kind} onChange={(e) => setCustom({ ...custom, kind: e.target.value })}>
          {Object.entries(KINDS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
        <button type="button" className="btn min-h-[44px]" disabled={!picked.length || !validCustom} onClick={() => apply({ ...custom, amount: custom.amount.trim().toUpperCase() })}>Apply</button>
      </div>
      {log.length > 0 && <div role="status" className="rounded border bg-white p-2">{log.map((l, i) => <p key={i}>{l}</p>)}</div>}
    </fieldset>
  </details>;
}

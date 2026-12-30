import React, { useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { GRAVELY, dishonorPatch, honorAfterMission, honorOf, restorePatch } from '../../utils/honor';

const btn = 'btn min-h-[44px]';
const idOf = (h) => h.id || h.localId;
/** Dishonored: give it, take it away, or roll for it after a Mission (`end` is 'win' or 'lose'). */
export default function HonorPanel({ end = null, open = false }) {
  const { posse, updateHero, getLatestHero } = usePosse();
  const [log, setLog] = useState([]);
  const heroes = (posse || []).filter((h) => (h.rosterStatus ?? 'active') === 'active');
  if (!open && !heroes.some(honorOf)) return null;
  const save = (hero, patch, text) => { if (patch) updateHero({ id: idOf(hero), ...patch }); setLog((l) => [...l, text]); };
  const after = (hero) => {
    const h = getLatestHero(idOf(hero)) || hero, die = 1 + Math.floor(Math.random() * 6), patch = honorAfterMission(h, end === 'win', die);
    save(h, patch, end === 'win' ? `${h.name}: rolled ${die}. ${patch ? 'Honor restored.' : 'Still Dishonored.'}` : patch ? `${h.name} is killed.` : `${h.name} is still Dishonored.`);
  };
  return <section aria-label="Honor" className="rounded border border-amber-700 bg-amber-50 p-3 space-y-2 text-sm text-stone-900">
    <h4 className="font-bold">Honor</h4>
    {heroes.map((h) => { const now = honorOf(h);
      return <div key={idOf(h)} className="flex flex-wrap items-center gap-2"><span className="mr-auto"><b>{h.name}</b>{now ? ` · ${now}` : ''}</span>
        {now && end === 'win' && <button type="button" className={btn} onClick={() => after(h)}>Roll: 4+ restores</button>}
        {now === GRAVELY && end === 'lose' && <button type="button" className={btn} onClick={() => after(h)}>Mission failed: killed</button>}
        {now !== GRAVELY && <button type="button" className={btn} onClick={() => { const l = getLatestHero(idOf(h)) || h; save(l, dishonorPatch(l), `${l.name} becomes ${now ? GRAVELY : 'Dishonored'}.`); }}>{now ? 'Gravely Dishonored' : 'Dishonored'}</button>}
        {now && <button type="button" className={btn} onClick={() => { const l = getLatestHero(idOf(h)) || h; save(l, restorePatch(l), `${l.name}: honor restored.`); }}>Remove</button>}
      </div>; })}
    {log.length > 0 && <div role="status">{log.map((t, i) => <p key={i}>{t}</p>)}</div>}
  </section>;
}

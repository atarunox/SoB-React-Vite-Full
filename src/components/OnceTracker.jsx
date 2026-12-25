import React from 'react';
import { useAdventure } from '../context/AdventureContext';
import { useCombatState } from '../hooks/useCombatState';
import { usePosse } from '../context/PosseContext';
import { isUsed, onceAbilities, scopeStamp } from '../utils/onceLimits';

const LABEL = { turn: 'turn', fight: 'Fight', adventure: 'Adventure', 'town stay': 'Town Stay', travel: 'journey' };

export default function OnceTracker({ hero }) {
  const { state } = useAdventure();
  const { battle: { field } } = useCombatState();
  const { updateHero } = usePosse();
  const list = onceAbilities(hero);
  const bounties = (hero.inventory || []).filter((it) => it?.bounty?.goldOnKill);
  const cashIn = ({ bounty }) => {
    const kills = Math.floor(Number(window.prompt(`Bounty: ${bounty.target}, $${bounty.goldOnKill} each.\nHow many were killed?`, '1')));
    if (kills > 0) updateHero(hero.id || hero.localId, (h) => ({ gold: (Number(h.gold) || 0) + kills * bounty.goldOnKill }));
  };
  if (!list.length && !bounties.length) return null;
  const rows = list.map((a) => { const stamp = scopeStamp(a.scope, { field, adventure: state }); return { ...a, stamp, used: isUsed(hero, a, stamp) }; });
  const set = (a) => updateHero({ id: hero.id || hero.localId, usedOnce: { ...hero.usedOnce, [a.key]: a.used ? null : a.stamp } });
  const posters = bounties.map((it) => <div key={it.id} className="m-4 flex items-center gap-2 rounded border border-amber-700 bg-amber-50 p-3 text-sm text-stone-900">
    <div className="min-w-0 flex-1 break-words"><strong>Bounty: {it.bounty.target}</strong><p>${it.bounty.goldOnKill} for each one killed, until the end of the next Adventure.</p></div>
    <button type="button" className="btn min-h-[44px] shrink-0" onClick={() => cashIn(it)}>Cash in</button>
  </div>);
  if (!list.length) return posters;
  return <>{posters}<details className="m-4 rounded border border-amber-700 bg-amber-50 p-3 text-sm text-stone-900">
    <summary className="min-h-[44px] cursor-pointer py-2 font-semibold">Limited abilities · {rows.filter((r) => r.used).length} used</summary>
    <ul className="space-y-2">{rows.map((a) => <li key={a.key} className="flex items-start gap-2 border-t border-amber-900/20 pt-2">
      <div className="min-w-0 flex-1 break-words"><strong>{a.name}</strong> · once per {LABEL[a.scope]}<p>{a.text}</p></div>
      <button type="button" className="btn min-h-[44px] shrink-0" disabled={a.stamp == null} aria-pressed={a.used} onClick={() => set(a)}>
        {a.stamp == null ? 'Not now' : a.used ? 'Used' : 'Use'}</button>
    </li>)}</ul>
  </details></>;
}

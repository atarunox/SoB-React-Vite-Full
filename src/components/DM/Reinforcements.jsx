import React, { useState } from 'react';
import { useCombatState } from '../../hooks/useCombatState';
import { useEnemyCards } from '../../hooks/useEnemyCards';
import { pendingReinforcements, addReinforcements } from '../../utils/reinforcements';
import { rollND } from '../../utils/diceHelpers';

// The DM rolls, or enters what the table rolled. Placement stays on the board.
export default function Reinforcements({ heroes }) {
  const { battle: { field, commit } } = useCombatState();
  const cards = useEnemyCards();
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState({});
  const [message, setMessage] = useState('');
  const owed = pendingReinforcements(field);
  if (!owed.length && !message) return null;

  async function settle({ key, group, rule }, count, rolls) {
    if (busy) return;
    setBusy(true);
    try {
      let missing = false;
      const saved = await commit(f => {
        const groups = addReinforcements(f.groups, group, rule.name, count, cards, heroes);
        missing = !groups;
        return { ...f, groups: groups ?? f.groups, turn: { ...f.turn, resolved: { ...f.turn.resolved, [key]: true } } };
      });
      if (!saved) return;
      setMessage((rolls ? 'Rolled [' + rolls.join(', ') + ']. ' : '') + (count
        ? count + ' new ' + rule.name + (missing ? ': no sheet in the app, so add them in Enemies.' : ' added. Place adjacent to ' + group.name + '.')
        : 'No new enemies from ' + group.name + '.'));
    } finally { setBusy(false); }
  }

  return <section className="rounded border-2 border-red-300 bg-red-50 text-stone-900 p-3 space-y-3" aria-label="Reinforcements">
    <h3 className="font-bold">End of round · New enemies</h3>
    {owed.map(entry => {
      const { key, group, rule, dice } = entry;
      return <div key={key} className="space-y-2">
        <p className="text-sm break-words"><strong>{group.name}</strong> · {rule.text}</p>
        <div className="flex flex-wrap items-end gap-2">
          <button className="btn btn-primary min-h-[44px]" disabled={busy} onClick={() => {
            const rolls = rollND(dice);
            settle(entry, rolls.filter(r => r >= rule.on).length, rolls);
          }}>Roll {dice} {dice === 1 ? 'die' : 'dice'} · {rule.on}+</button>
          <label className="text-sm">Or enter how many arrived<br />
            <input className="w-20 border rounded p-2 min-h-[44px]" type="number" min="0" max={dice}
              value={counts[key] ?? 0} onChange={e => setCounts({ ...counts, [key]: e.target.value })} /></label>
          <button className="btn min-h-[44px]" disabled={busy}
            onClick={() => settle(entry, Math.max(0, Math.min(dice, Math.floor(Number(counts[key]) || 0))))}>Done</button>
        </div>
      </div>;
    })}
    {message && <p role="status" className="text-sm">{message}
      {!owed.length && <button className="btn ml-2 min-h-[44px]" onClick={() => setMessage('')}>OK</button>}</p>}
  </section>;
}

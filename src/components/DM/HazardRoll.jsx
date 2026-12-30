import React, { useState } from 'react';
import CardActions from './CardActions';
import { hazardFor } from '../../data/charts/townHazards';
import { rollND } from '../../utils/diceHelpers';

const btn = 'btn min-h-[44px]';
/** Roll 2D6 on a Town chart, or enter the total rolled at the table, then carry out the result. */
export default function HazardRoll({ chart, label, mod = 0, modText = '', children }) {
  const [roll, setRoll] = useState(null);
  const result = roll && hazardFor(chart, roll.total);
  const set = (total, dice = null) => setRoll({ total, dice, stamp: Date.now() });
  return <div className="space-y-2 text-sm">
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btn + ' btn-primary'} onClick={() => { const dice = rollND(2); set(dice[0] + dice[1] + mod, dice); }}>Roll {label}</button>
      <label className="flex items-center gap-2">or pick the total
        <select aria-label={label + ' total'} className="min-h-[44px] rounded border px-2" value={roll && !roll.dice ? roll.total : ''} onChange={(e) => e.target.value !== '' && set(Number(e.target.value))}>
          <option value="">–</option>{Array.from({ length: 14 }, (_, n) => <option key={n} value={n}>{n}</option>)}</select></label>
    </div>
    {mod !== 0 && <p>{modText}: {mod > 0 ? '+' : ''}{mod} to the roll.</p>}
    {result && <section className="rounded border-2 border-amber-700 bg-amber-50 p-3 space-y-2 text-stone-900" aria-label={label}>
      <h4 className="font-bold">{roll.dice ? `[${roll.dice.join(', ')}]${mod ? (mod > 0 ? ' +' : ' ') + mod : ''} = ` : ''}{roll.total} · {result.name}</h4>
      {result.flavor && <p className="italic">{result.flavor}</p>}
      <p>{result.effect}</p>
      {!result.none && <CardActions key={roll.stamp} card={result} />}
      {children?.(result, roll.stamp)}
      <button type="button" className={btn} onClick={() => setRoll(null)}>Done</button>
    </section>}
  </div>;
}

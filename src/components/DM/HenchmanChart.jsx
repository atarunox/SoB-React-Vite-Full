import React, { useState } from 'react';
import CardActions from './CardActions';
import { exploreDice } from './exploreDice';
import { ALLIES, GRUESOME_FATES, checkItOut } from '../../data/charts/henchmanChart';

const btn = 'btn min-h-[44px] w-full';
const die = () => 1 + Math.floor(Math.random() * 6);
const Fate = ({ code, stamp, world, manual }) => { const f = GRUESOME_FATES[code];
  return <div className="space-y-2 border-t border-amber-700/40 pt-2"><p><b>{code} · {f.name}</b></p><CardActions key={code + stamp} world={world} manual={manual} card={f} /></div>; };

/** Allies who can "Check it Out!", and what happens to them. */
export default function HenchmanChart({ world, manual }) {
  const [last, setLast] = useState(null);
  const [fate, setFate] = useState(null);
  const two = (label) => (manual ? exploreDice(2, label) : [die(), die()]);
  const check = () => { const d = two('Henchman Exploration Chart'); if (d) { setLast({ roll: d[0] + d[1], at: Date.now() }); setFate(null); } };
  const doom = () => { const d = two('Gruesome Fate: tens, then ones'); if (d) setFate({ code: d[0] * 10 + d[1], at: Date.now() }); };
  const r = last && checkItOut(last.roll);
  return <details className="rounded border border-amber-700 bg-amber-50 text-sm text-stone-900">
    <summary className="flex min-h-[44px] cursor-pointer items-center !px-3 font-bold">Henchmen and Allies</summary>
    <div className="space-y-3 px-3 pb-3">
      <p><b>Check it Out!</b> A Henchman may try to cancel a Depth Event, or a Growing Dread or Darkness card as it is played. No Grit on these rolls.</p>
      <button type="button" className={btn} onClick={check}>Send a Henchman (2D6)</button>
      {r && <div role="status" className="space-y-2 rounded border-2 border-amber-700 p-2">
        <p><b>Rolled {last.roll} · {r.name}</b></p>
        <p><b>{r.cancels ? 'Success: the card or event is canceled.' : 'Failure: it is not canceled.'}</b> {r.text}</p>
        {r.rules && <CardActions key={last.at} world={world} manual={manual} card={r} />}
      </div>}
      <button type="button" className={btn} onClick={doom}>Gruesome Fate (D36)</button>
      {fate && <Fate code={fate.code} stamp={fate.at} {...{ world, manual }} />}
      {ALLIES.map((a) => <details key={a.name}><summary className="min-h-[44px] cursor-pointer py-2 font-bold">{a.name}</summary>
        <div className="space-y-2"><p>{a.kind} · {a.cost}</p><p>{a.stats}</p>{a.rules.map(([n, t]) => <p key={n}><b>{n}.</b> {t}</p>)}</div></details>)}
    </div>
  </details>;
}

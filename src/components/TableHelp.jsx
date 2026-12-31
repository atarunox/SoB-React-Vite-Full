import React, { useEffect, useState } from 'react';
import { tableHelpFor } from '../data/tableHelp';

/** Counts down for a game played by hand. */
function Timer({ seconds }) {
  const [end, setEnd] = useState(null), [now, setNow] = useState(0);
  useEffect(() => {
    if (!end) return undefined;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [end]);
  const left = end ? Math.max(0, Math.ceil((end - Math.max(now, end - seconds * 1000)) / 1000)) : null;
  return <div className="space-y-1">
    <button type="button" className="btn btn-primary min-h-[44px] w-full" onClick={() => { setNow(Date.now()); setEnd(Date.now() + seconds * 1000); }}>{end ? 'Start again' : `Start ${seconds} seconds`}</button>
    {end && <p role="timer" className="text-center text-2xl font-bold">{left ? left : 'Time is up!'}</p>}
  </div>;
}

/** "How to do this at the table": what you need, and the steps. Nothing when the text needs no help. */
export default function TableHelp({ text = '', own = null, title = 'How to do this at the table', open = false }) {
  const list = tableHelpFor(text, own);
  if (!list.length) return null;
  return <details open={open || undefined} className="rounded border border-sky-700 bg-sky-50 px-3 text-sm text-stone-900">
    <summary className="min-h-[44px] cursor-pointer py-3 font-semibold">{title}{list.length > 1 || !own ? `: ${list.map((x) => x.name).join(', ')}` : ''}</summary>
    <div className="space-y-3 pb-3">{list.map((x) => <div key={x.name} className="space-y-1">
      {(list.length > 1 || !own) && <p className="font-bold">{x.name}</p>}
      {x.need?.length > 0 && <><p className="font-semibold">You need</p><ul className="list-disc pl-5">{x.need.map((n) => <li key={n}>{n}</li>)}</ul></>}
      <p className="font-semibold">Do this</p><ol className="list-decimal space-y-1 pl-5">{x.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {x.timer && <Timer seconds={x.timer} />}
    </div>)}</div>
  </details>;
}

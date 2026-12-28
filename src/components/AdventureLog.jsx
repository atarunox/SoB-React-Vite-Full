import React from 'react';
import { useCombatState } from '../hooks/useCombatState';

export default function AdventureLog({mission}) {
  const {battle:{field:{activity}}} = useCombatState();
  if (!mission?.id || activity?.mission !== mission.id) return null;
  return <details className="rounded border border-amber-700 bg-amber-50 px-3 text-stone-900">
    <summary className="min-h-[44px] cursor-pointer py-3 font-bold">Adventure log</summary>
    <ol className="max-h-72 overflow-y-auto text-sm">
      {activity.entries.map(({turn,lines},i)=><li key={i} className="border-t border-amber-700/40 py-2">
        <b>Turn {turn}</b>{lines.map((line,j)=><p key={j}>{line}</p>)}
      </li>)}
    </ol>
  </details>;
}

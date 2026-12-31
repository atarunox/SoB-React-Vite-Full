import React from 'react';
import { rulesFor } from '../../data/rulesCards';

/** How the special rules of this Enemy work, such as Shootout. */
export default function EnemyRules({ group }) {
  const stats = group?.modifiedStats || group?.baseStats || {};
  const cards = rulesFor([...[].concat(stats.abilities || []), ...(group?.eliteAbilityList || [])].map((a) => a?.text ?? a).join('\n'));
  if (!cards.length) return null;
  return <details className="bg-amber-50 p-3 text-sm text-stone-900">
    <summary className="min-h-[44px] cursor-pointer py-2 font-bold">How it works: {cards.map((c) => c.name).join(', ')}</summary>
    {cards.map((c) => <div key={c.name}><p className="font-semibold">{c.name}</p><ul className="list-disc space-y-1 pl-5">{c.text.map((t) => <li key={t}>{t}</li>)}</ul></div>)}
  </details>;
}

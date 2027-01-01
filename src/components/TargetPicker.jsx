import React from 'react';

const WHERE = { here: 'On your tile', next: 'Next tile', far: 'Further away' };

/** Tap the Enemy to attack. `detail(group)` adds what this hit does against that group, or null to leave the group out. */
export default function TargetPicker({ targets, source, figure, choose, detail = () => '' }) {
  const shown = targets.filter((t) => detail(t.group) != null), near = shown.filter((t) => t.reach), far = shown.filter((t) => !t.reach);
  const list = (rows) => {
    const groups = new Map();
    for (const t of rows) { const key = t.groupId + '/' + t.where; groups.set(key, [...(groups.get(key) || []), t]); }
    return [...groups].map(([key, figures]) => <div key={key} className="target-group">
      <strong>{figures[0].number}. {figures[0].group.name} · Defense {figures[0].defense ?? '?'}{detail(figures[0].group)}</strong>
      {figures[0].where && <small>{WHERE[figures[0].where]} · tile {figures[0].on.join(' and ')}</small>}
      <div className="target-list">{figures.map((t) => <button type="button" key={t.index} disabled={!t.hp} aria-pressed={source === t.groupId && figure === String(t.index)}
        onClick={() => choose(t.groupId, String(t.index))}>#{t.index + 1} · {t.hp ?? '?'} HP</button>)}</div>
    </div>);
  };
  return <>
    {list(near)}
    {!near.length && <p>Nobody is in range on the map. Move your Hero on the Map first, or open the list below.</p>}
    {!!far.length && <details className="target-far" open={far.some((t) => source === t.groupId && figure === String(t.index)) || undefined}><summary>Too far on the map · {far.length}</summary>{list(far)}</details>}
  </>;
}

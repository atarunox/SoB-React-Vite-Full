import React, { useState } from 'react';
import TableHits from './TableHits';
import { groupMechanics } from '../../utils/enemyMechanics';
import { figures, survivors, changeFigure, changeMarker, enemyMax } from '../../utils/battle.mjs';

export default function EnemyHealth({ group, setCombatGroups }) {
  const edit = fn => setCombatGroups(groups => groups.map(g => g.id === group.id ? fn(g) : g), true);
  const [hitting, setHitting] = useState(null);
  const alive = survivors(group).length;
  const onDeath = alive < group.count ? groupMechanics(group).onDeath : [];
  return (
    <section className="bg-amber-50 p-3 text-stone-900" aria-label={group.name + ' health'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{alive ? alive + ' of ' + group.count + ' standing' : 'Group defeated'}</strong>
        <label>Max HP <input className="w-16 min-h-[44px] rounded border p-1" type="number" min="1" max="999"
          key={group.id} defaultValue={enemyMax(group) ?? ''}
          onChange={e => {
            const value = e.target.valueAsNumber;
            if (e.target.validity.valid && value > 0) edit(g => ({...g, healthOverride:value}));
          }} /></label>
      </div>
      {onDeath.map(d => <p key={d.text} role="status" className="mt-2 rounded border border-red-300 bg-red-50 p-2 text-sm break-words">When killed · {d.text}</p>)}
      {figures(group).map(f => (
        <div key={f.index} className="border-t border-amber-900/20 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="mr-auto">#{f.index + 1} · {f.hp === null ? 'Set max HP' : f.alive ? f.hp + '/' + f.max + ' HP' : 'Defeated'}</strong>
            <button className="btn btn-primary" disabled={!f.hp} aria-label={'Enter hits on #'+(f.index+1)} onClick={() => setHitting(f.index)}>Hits</button>
            <button className="btn" disabled={!f.hp} onClick={() => edit(g => changeFigure(g,f.index,1))}>Wound</button>
            <button className="btn" disabled={f.hp === f.max} onClick={() => edit(g => changeFigure(g,f.index,-1))}>Heal</button>
          </div>
          {f.hp > 0 && <details className="mt-1">
            <summary className="cursor-pointer">Markers #{f.index+1} {Object.entries(f.markers).filter(([,n]) => n).map(([k,n]) => k + ' ×' + n).join(', ')}</summary>
            {['bleeding','poison','fire'].map(type => (
              <div key={type} className="mt-1 flex items-center gap-2 capitalize">
                <span className="mr-auto">{type} ×{f.markers[type] || 0}</span>
                {[-1,1].map(delta => <button key={delta} className="btn" disabled={delta < 0 ? !f.markers[type] : type === 'fire' && !!f.markers.fire}
                  aria-label={(delta > 0 ? 'Add ' : 'Remove ') + type + ' #' + (f.index+1)}
                  onClick={() => edit(g => changeMarker(g, f.index, type, delta))}>{delta > 0 ? '+' : '−'}</button>)}
              </div>
            ))}
          </details>}
        </div>
      ))}
      {hitting != null && <TableHits groupId={group.id} index={hitting} close={() => setHitting(null)} />}
    </section>
  );
}

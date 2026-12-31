import { eliteStats } from '../../utils/eliteStats';
import React,{useState} from 'react';
import {elitePool,rollEliteAbilities} from '../../utils/threatGroups';

export default function EliteRolls({group,setCombatGroups}) {
  const [busy,setBusy]=useState(false);
  const chart=[group.baseStats?.eliteChart,group.eliteChart,group.baseStats?.eliteAbilities]
    .find(c=>Array.isArray(c) && c.length) || [];
  const active=group.eliteAbilityList || [];
  const extra=group.manualExtraElite || 0;
  if (!chart.length && !active.length) return null;
  const {done,check}=eliteStats(group);
  const available=elitePool(chart,active);
  async function change(pick) {
    if (busy || (!pick && (!extra || !active.length))) return;
    setBusy(true);
    try {
      // Choose once outside the transaction so retries keep the same die.
      await setCombatGroups(groups=>groups.map(g=>g.id!==group.id ? g : {
        ...g, manualExtraElite:extra+(pick?1:-1),
        eliteAbilityList:pick ? [...active,pick] : active.slice(0,-1),
      }));
    } finally {setBusy(false);}
  }
  return <section className="elite-rolls" aria-label={group.name+' elite rolls'}>
    <div role="status">
      <strong>Active elites · {active.length}</strong>
      {active.map((a,i)=>{
        const text=a.text ?? a;
        const roll=a.roll ?? (chart.indexOf(text)+1);
        return <div key={i} className="elite-result">
          <b>{roll ? 'D6 · '+roll : 'Elite'}</b>
          <strong>{text.split(/\s+[–—-]\s/)[0]}</strong>
        </div>;
      })}
      {done.map((d,i)=><p key={'d'+i}>Added for you: {d.text} ({d.title})</p>)}
      {check.map((d,i)=><p key={'c'+i}>Do by hand: {d.title}{d.text ? ' · '+d.text : ' · read its text'}</p>)}
    </div>
    {!!chart.length && <>
      <div className="elite-buttons">
        <button className="btn" disabled={busy || !available.length}
          onClick={()=>change(rollEliteAbilities(chart,1,active)[0])}>+1 Elite · Roll</button>
        <button className="btn" disabled={busy || !extra || !active.length}
          onClick={()=>change(null)}>−1 Elite</button>
      </div>
      {!available.length && <p>This Enemy has every ability on its chart. Extra Elite abilities do nothing.</p>}
      <details>
        <summary>Elite chart · Enter a roll</summary>
        <p>Tap a die result to add that ability manually.</p>
        {chart.map((text,i)=>{
          const used=active.some(a=>(a.text ?? a)===text);
          return <button key={i} className="elite-row" data-active={used}
            disabled={busy || !available.some(a=>a.roll===i+1)}
            onClick={()=>change({roll:i+1,text})}>
            <b>{i+1} {used && '· Active'}</b> {text}
          </button>;
        })}
      </details>
    </>}
  </section>;
}

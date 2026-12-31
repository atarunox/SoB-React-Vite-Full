import { liveStats } from '../utils/eliteStats';
import React, {useEffect,useState} from 'react';
import {survivors} from '../utils/battle.mjs';

import {limited,usedLimit} from '../utils/equippedAttack';

const die = value => value==='Peril' ? 'Peril' : 'D'+value;
function Part({part:p}) {
  const [open,setOpen]=React.useState(false);
  const modifiers=[
    ...p.damageDice, p.damage && (p.damage>0?'+' : '')+p.damage,
    p.critDamage && (p.critDamage>0?'+':'')+p.critDamage+' on crits',
    ...p.critDamageDice.map(d=>d+' on crits'), p.sixDamage && '+'+p.sixDamage+' on 6+',
    p.ignoresDefense && 'Ignores Defense',p.ignoresArmor && 'Ignores Armor',
    p.ignoresTough && 'Ignores Tough and Endurance',
  ].filter(Boolean);
  return <div>
    <button type="button" className="attack-breakdown" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <strong>{p.name} · {open?'Hide details':'Why?'}</strong>
      <span>{p.dice}{die(p.hitDie)} · Hit {p.toHit}+ · {p.canCrit?'Crit '+p.critOn+'+'+(p.critOnOnes?' or 1':''):'No crits'}
        {p.range != null && ' · Range '+p.range}</span>
      <span>Damage {die(p.damageDie)} {modifiers.join(' · ')}</span>
    </button>
    {open && (p.why.length ? p.why.map((w,i)=><p key={i}>{w.label} · {w.change}</p>) : <p>Base hero and weapon values.</p>)}
  </div>;
}

export function AttackFields({options,weapon,choose,groups,source,setSource,figure,setFigure,stats,
  picks,pick,uses,reason,resetScopes,reset,bonusGroups,staged,queue,hit,selectHit,discard}) {
  const pending=!!queue;
  // "No adjacent enemies" stays true for the rest of this attack. "Adjacent" is about one target.
  const [spot,setSpot]=useState({});
  const target=source+'/'+figure;
  const position=pending && (spot.value==='clear' || spot.target===target) ? spot.value : '';
  useEffect(()=>{if (!pending) setSpot({});},[pending]);
  return <>
    {pending ? <>
      <h3>{queue.label} · {queue.hits.length} unassigned</h3>
      <div className="target-list">{queue.hits.map(h=><button key={h.id} type="button"
        aria-pressed={hit.id===h.id} onClick={()=>selectHit(h.id)}>
        Hit {h.id+1} · {h.r}{h.critical?' ★':''}<br/>{queue.profiles[0]?.option.parts[h.index].name}
      </button>)}</div>
      <p>{queue.type==='melee'?'Choose an adjacent enemy.':'Resolve adjacent enemies first. Check range and line of sight on the board.'}</p>
      {groups.map((g,i)=>{
        const part=queue.profiles.find(p=>p.groupId===g.id)?.option.parts[hit.index];
        if (!part || !survivors(g).length) return null;
        const data=liveStats(g);
        return <div key={g.id}>
          <strong>{i+1}. {g.name} · Defense {data.defense ?? '?'}{part.range?' · Range '+part.range:''}</strong>
          <div className="target-list">{survivors(g).map(f=><button type="button" key={f.index}
            disabled={!f.hp} aria-pressed={source===String(g.id) && figure===String(f.index)}
            onClick={()=>{setSource(String(g.id));setFigure(String(f.index));}}>#{f.index+1} · {f.hp ?? '?'} HP</button>)}</div>
        </div>;
      })}
      <button type="button" onClick={discard}>Discard remaining hits</button>
    </> : <>
    <h3>1. {options.some(o=>!o.basic)?'Equipped weapons':'Basic attack'}</h3>
    <div className="weapon-list">
      {options.map(o=><button type="button" key={o.id} className={o.basic && options.length>1?'basic-attack':''} aria-pressed={weapon?.id===o.id}
        disabled={!!o.blocked || !!limited(o,uses)} onClick={()=>choose(o)}>
        <strong>{o.label}</strong>
        {!o.basic && <span>{o.handLabel}</span>}
        <span>{o.type==='melee'?'Melee':'Ranged'} · {o.parts.map(p=>p.dice+die(p.hitDie)+' '+p.toHit+'+').join(' / ')}</span>
        {o.free && <span>Free attack</span>}
        {o.limit && <span>{limited(o,uses)?'Used':'Once'} this {usedLimit(o,uses) || o.limit}</span>}
        {o.blocked && <span>{o.blocked}</span>}
      </button>)}
    </div>
    {resetScopes.map((scope,i)=>{
      const limits=resetScopes.slice(0,i+1);
      return uses.some(u=>u.limit===scope) && <button key={scope} type="button"
        onClick={()=>reset(limits)}>New tabletop {scope}</button>;
    })}
    {options.every(o=>o.basic) && <p>Equip a weapon in Gear to add its attacks.</p>}
    {!weapon && <p>Choose an attack from the cards above.</p>}
    </>}
    {weapon && <>
      {!pending && <>
      <h3>2. Roll to hit</h3>
      {staged ? <p>Roll once, then assign each hit to a figure.</p> : <p>Tabletop attack · Record wounds on the enemy card.</p>}
      {!!bonusGroups.length && <label>Conditional attack dice
        <select value={source} onChange={e=>setSource(e.target.value)}>
          <option value="">Standard roll</option>
          {bonusGroups.map(g=><option value={g.id} key={g.id} disabled={!survivors(g).length}>
            Against {g.name}
          </option>)}
        </select>
      </label>}
      </>}
      {pending && <input type="hidden" name="figure" value={figure}/>}
      {pending && queue.type==='ranged' && <label>Position
        <select name="position" value={position || ''} required onChange={e=>setSpot({value:e.target.value,target})}>
          <option value="" disabled>Check the board</option>
          <option value="near">Target is adjacent</option>
          <option value="clear">No adjacent enemies · in range and visible</option>
        </select>
      </label>}
      {weapon.choices.map(c=>{
        const used=limited(c,uses);
        const label=c.source+' · '+c.label+(c.limit?' · '+(used?'Used':'Once')+' per '+c.limit:'');
        return c.max>1 ? <label key={c.id}>{label}
          <select disabled={!!used} value={picks[c.id] || 0} onChange={e=>pick(c.id,Number(e.target.value))}>
            {Array.from({length:c.max+1},(_,i)=><option key={i}>{i}</option>)}
          </select></label> :
          <button key={c.id} type="button" disabled={!!used} aria-pressed={!!picks[c.id]}
            onClick={()=>pick(c.id,picks[c.id]?0:1)}>{label}</button>;
      })}
      {weapon.parts.map((part,i)=>pending && i!==hit.index ? null : <Part key={weapon.id+i} part={part}/>)}
      {weapon.rollShots.map((r,i)=><p key={i}>Roll {r.die} extra shots for {weapon.parts[r.part].name}.</p>)}
      {weapon.oneHit.map((b,i)=><p key={i}>{b.source} · Applied to this hit.</p>)}
      {weapon.notes.map((note,i)=><p key={i}>{note}</p>)}
      {weapon.warnings.map((warning,i)=><p className="attack-warning" key={i}>{warning}</p>)}
      {!!weapon.targetDefense && <p>Defense modifier {weapon.targetDefense} applied on roll.</p>}
      {!staged && <div className="roll-values">
        <label>Defense<input key={'def'+source} name="defense" type="number" min="0" max="20" required defaultValue={stats.defense ?? ''}/></label>
        <label>Armor (optional)<input key={'armor'+source} name="armor" type="number" min="1" max="6" defaultValue={parseInt(stats.armor,10)||''}/></label>
      </div>}
      {reason && <p role="alert">{reason}</p>}
    </>}
  </>;
}

function Counter({name,label,value,change}) {
  return <div className="hit-counter">
    <span>{label}</span>
    <button type="button" disabled={value<=1} aria-label={'Decrease '+label} onClick={()=>change(value-1)}>−</button>
    <output>{value}</output>
    <button type="button" disabled={value>=99} aria-label={'Increase '+label} onClick={()=>change(value+1)}>+</button>
    <input type="hidden" name={name} value={value}/>
  </div>;
}

export function DefenseFields({kind,setKind,values,setValues,queue,hold,remove,select,selected,stat,groups}) {
  const save=kind==='Physical'?'Defense':'Willpower';
  return <>
    <h3>Pending enemy hits</h3>
    {!queue.length && <p>No hits waiting. Enter a hit below to defend now or hold it for later.</p>}
    {queue.map(entry=><div className="held-hit" key={entry.id}>
      <button type="button" aria-pressed={entry.id===selected} onClick={()=>select(entry)}>
        {entry.source || 'Tabletop'} · {entry.kind} · {entry.hits} × {entry.damage}
      </button>
      <button type="button" onClick={()=>remove(entry.id)}>Discard</button>
    </div>)}
    {selected ? <button type="button" onClick={()=>select(null)}>Enter different hits</button> :
      <div className="damage-types">{['Physical','Horror','Corruption'].map(type=>
        <button type="button" key={type} onClick={()=>setKind(type)} aria-pressed={kind===type}>{type}</button>)}</div>}
    {groups.length>0 && !selected && <label>From
      <select value={values.source} onChange={e=>setValues({...values,source:e.target.value})}>
        <option value="">Tabletop</option>
        {groups.map(g=><option key={g.id}>{g.name}</option>)}
      </select>
    </label>}
    <fieldset disabled={!!selected}>
      <Counter label="Hits" name="hits" value={values.hits} change={hits=>setValues({...values,hits})}/>
      <Counter label="Damage per hit" name="damage" value={values.damage} change={damage=>setValues({...values,damage})}/>
    </fieldset>
    <p className="save-preview">{save} {stat(save)}{kind!=='Corruption' && (kind==='Physical' ?
      ' · Armor '+stat('Armor') : ' · Spirit Armor '+stat('Spirit Armor'))}</p>
    {!selected && <button type="button" onClick={hold}>Hold hits for later</button>}
    <p>Held hits stay on this device until you reload. Enter hits that are still awaiting saves.</p>
  </>;
}

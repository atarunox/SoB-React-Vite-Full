import React from 'react';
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
  picks,pick,uses,reason,resetScopes,reset}) {
  const group=groups.find(g=>String(g.id)===source);
  const figures=survivors(group);
  return <>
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
    {weapon && <>
      <h3>2. Choose a target</h3>
      <label>Enemy group
        <select value={source} onChange={e=>{setSource(e.target.value);setFigure('');}}>
          <option value="">Tabletop target</option>
          {groups.map((g,i)=><option value={g.id} key={g.id} disabled={!survivors(g).length}>
            {i+1}. {g.name} ({survivors(g).length} standing)
          </option>)}
        </select>
      </label>
      {group && <div className="target-list" role="group" aria-label="Target figure">
        {figures.map(f=><button key={f.index} type="button" aria-pressed={figure===String(f.index)}
          disabled={!f.hp} onClick={()=>setFigure(String(f.index))}>#{f.index+1} · {f.hp ?? '?'} HP</button>)}
        <input type="hidden" name="figure" value={figure}/>
      </div>}
      <p>{source ? 'Select a standing figure. Wounds will be applied to it.' : 'Record wounds on the tabletop.'}</p>
      <h3>3. Check the roll</h3>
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
      {weapon.parts.map((part,i)=><Part key={weapon.id+i} part={part}/>)}
      {weapon.rollShots.map((r,i)=><p key={i}>Roll {r.die} extra shots for {weapon.parts[r.part].name}.</p>)}
      {weapon.oneHit.map((b,i)=><p key={i}>{b.source} · Assign to one eligible hit after rolling.</p>)}
      {weapon.notes.map((note,i)=><p key={i}>{note}</p>)}
      {weapon.warnings.map((warning,i)=><p className="attack-warning" key={i}>{warning}</p>)}
      {!!weapon.targetDefense && <p>Defense modifier {weapon.targetDefense} applied on roll.</p>}
      <div className="roll-values">
        <label>Defense<input key={'def'+source} name="defense" type="number" min="0" max="20" required defaultValue={stats.defense ?? ''}/></label>
        <label>Armor (optional)<input key={'armor'+source} name="armor" type="number" min="1" max="6" defaultValue={parseInt(stats.armor,10)||''}/></label>
      </div>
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

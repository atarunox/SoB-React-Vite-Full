import React from 'react';
import {survivors} from '../utils/battle.mjs';

// Replace this fixture with the structured weapon provider when available.
// Stats and inventory text are never parsed to infer weapon properties.
export function sampleAttackOptions(stat) {
  return [
    {id:'knife',name:'Knife',type:'melee',dicePool:Number(stat('Combat')) || 1,toHit:stat('Melee')},
    {id:'revolver',name:'Revolver',type:'ranged',dicePool:2,toHit:stat('Ranged')},
  ];
}

export function AttackFields({options,weapon,choose,groups,source,setSource,figure,setFigure,stats,sample}) {
  const group=groups.find(g=>String(g.id)===source);
  const figures=survivors(group);
  return <>
    <h3>1. Choose a weapon</h3>
    {sample && <p className="sample-hint">Sample weapons only. Check the dice and hit target against your card.</p>}
    <div className="weapon-list">
      {options.map(option=><button type="button" key={option.id} aria-pressed={weapon?.id===option.id}
        onClick={()=>choose(option)}>
        <strong>{option.name}</strong>
        <span>{option.type==='melee'?'Melee':'Ranged'} · {option.dicePool}D6 · {option.toHit}</span>
      </button>)}
    </div>
    {!weapon && <p>Choose a weapon or use Manual entry.</p>}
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
      <div className="roll-values">
        <label>Dice<input key={'dice'+weapon.id} name="dice" type="number" min="1" max="8" required defaultValue={weapon.dicePool}/></label>
        <label>To hit<input key={'hit'+weapon.id} name="target" type="number" min="1" max="6" required defaultValue={parseInt(weapon.toHit,10)||''}/></label>
        <label>Defense<input key={'def'+source} name="defense" type="number" min="0" max="20" required defaultValue={stats.defense ?? ''}/></label>
        <label>Armor (optional)<input key={'armor'+source} name="armor" type="number" min="1" max="6" defaultValue={parseInt(stats.armor,10)||''}/></label>
      </div>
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

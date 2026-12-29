import React, { useEffect, useRef, useState } from 'react';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import TransformCurse from './TransformCurse';
import ChartNews from './ChartNews';
import DMChartPanel from './DM/DMChartPanel';
import { chartEntry, isDead, revivePatch, owedRolls, takeOff, MUTATION_OWED } from '../utils/heroConditions';
import { getConditionRules } from '../utils/conditionRules';
import './ConditionsTab.css';

const labels = {injury:'Injuries',madness:'Madness',mutation:'Mutations',temporary:'Temporary',
  permanent:'Permanent',curse:'Curses',parasite:'Parasites',other:'Other',notes:'Notes'};
const types = {injury:'Injury',madness:'Madness',mutation:'Mutation'};
const legacy = {injury:'injury',injuries:'injury',madness:'madness',mutation:'mutation',
  mutations:'mutation',parasites:'parasite',curses:'curse'};
const list = value => Array.isArray(value) ? value : [];
const signed = value => typeof value==='number' && value>0 ? '+'+value : String(value);

// Retain the original location of each record. Old heroes can have flat lists,
// separate fields, and a copy of the same condition in more than one place.
function records(hero) {
  const rows = [];
  const seen = new Map();
  function add(raw,path,index,bucket) {
    if (!raw) return;
    const note = bucket==='notes';
    const value = typeof raw==='string' ? {name:raw} : typeof raw==='number' ? {roll:raw} : raw;
    if (!note && (value.active===false || value.removed || value.name===MUTATION_OWED)) return;
    const type = String(value.type || '').toLowerCase();
    const group = bucket && bucket!=='other' ? bucket : legacy[type] ||
      (Object.hasOwn(labels,type) && !['other','notes'].includes(type) ? type :
        value.permanent ? 'permanent' : value.temporary || value.duration==='nextAdventure' ? 'temporary':'other');
    const source = {path,index};
    const id = value.id && (note?'note:':'condition:')+value.id;
    if (id && seen.has(id)) {
      seen.get(id).sources.push(source);
      return;
    }
    const chart = types[group] && chartEntry(types[group],value.name,value.roll,value.chart);
    const data = chart ? {...chart,...value,roll:value.roll,name:chart.name,effects:chart.effects,rules:chart.rules,
      effectText:value.effectText || value.effect || chart.effect} : value;
    const title = note && data.kind==='MaxChange'
      ? [data.stat || 'Maximum',signed(data.delta ?? 0),Number.isFinite(data.newMax)?'(now '+data.newMax+')':''].join(' ').trim()
      : data.name || data.kind || (data.roll!=null?'Roll '+data.roll:note?'Note':'Condition');
    const row = {key:id || path.join('.')+'-'+index,raw,group,data,title,sources:[source]};
    rows.push(row);
    if (id) seen.set(id,row);
  }
  const root = hero.conditions ?? hero.status?.conditions;
  const path = hero.conditions==null ? ['status','conditions'] : ['conditions'];
  if (Array.isArray(root)) root.forEach((raw,i)=>add(raw,path,i));
  else for (const [bucket,values] of Object.entries(root || {})) {
    const group = legacy[bucket] || (Object.hasOwn(labels,bucket) && bucket!=='notes' ? bucket : 'other');
    if (group!=='other' || bucket==='other') list(values).forEach((raw,i)=>add(raw,[...path,bucket],i,group));
  }
  for (const [field,group] of Object.entries(legacy)) {
    list(hero[field]).forEach((raw,i)=>add(raw,[field],i,group));
  }
  list(hero.conditionNotes).forEach((raw,i)=>add(raw,['conditionNotes'],i,'notes'));
  return rows;
}

function editAt(obj,[key,...rest],index,replace) {
  if (rest.length) return {...obj,[key]:editAt(obj[key],rest,index,replace)};
  const values = obj[key];
  return {...obj,[key]:replace ? values.map((raw,i)=>i===index ? replace(raw) : raw) : values.filter((_,i)=>i!==index)};
}

function RemoveSheet({row,close,confirm}) {
  const ref = useRef(null);
  useEffect(()=>{
    const node = ref.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  const revive = row.group==='revive';
  return <dialog className="condition-sheet" aria-label={revive?'Confirm resurrection':'Confirm removal'} ref={ref} onCancel={close}>
    <h3>{revive?'Record resurrection for '+row.title+'?':'Remove '+row.title+'?'}</h3>
    {row.data?.surgeryLocked && <strong className="condition-tag">This overrides the surgery lock.</strong>}
    {row.data?.exorcismLocked && <strong className="condition-tag">This overrides the exorcism lock.</strong>}
    <p>{revive?'Only after resurrection has been resolved in play. This restores 1 Health and clears the fatal result.':row.group==='notes'?'This only removes the note. It leaves the stat change in place.':
      'This removes the condition. Gear stays in Inventory and separately recorded changes remain.'}</p>
    <div className="condition-row">
      <button onClick={close}>Cancel</button>
      <button className="condition-danger" onClick={confirm}>{revive?'Record resurrection':'Remove'}</button>
    </div>
  </dialog>;
}

function Card({row,remove,changeSlot}) {
  const {data:c,group,title} = row;
  const effects = Object.entries(c.effects || {}).filter(([,v])=>v!=null && v!==0 && typeof v!=='object');
  const slots = c.rules?.forbidOneOf;
  const text = c.effectText || c.effect || c.description || c.reason || c.text || c.notes || c.note;
  const tags = [c.surgeryLocked && 'Surgery locked', c.exorcismLocked && 'Exorcism locked',
    c.duration==='nextAdventure'?'Next adventure':c.duration || (c.temporary && group!=='temporary' && 'Temporary'),
    typeof c.gritCap==='number' && 'Grit cap '+c.gritCap,
    c.rules?.forbidSlots?.length && 'Blocked · '+c.rules.forbidSlots.join(', ')].filter(Boolean);
  return <article aria-label={title} className="condition-card">
    <div className="condition-row"><h4>{title}</h4>{c.roll!=null && <small>Roll {c.roll}</small>}</div>
    {!!tags.length && <strong className="condition-tag">{tags.join(' · ')}</strong>}
    {text && <p>{String(text)}</p>}
    {!!effects.length && <strong>{effects.map(([k,v])=>k+' '+signed(v)).join(' · ')}</strong>}
    {Array.isArray(slots) && <label>Blocked slot
      <select value={c.resolvedForbid?.[0] || ''} onChange={e=>changeSlot(e.target.value)}>
        <option value="">Choose a slot</option>
        {slots.map(s=><option key={s}>{s}</option>)}
      </select>
      <small>Equipped gear in that slot returns to Inventory.</small>
    </label>}
    <div className="condition-row">
      <small>{[c.source,c.ts && new Date(c.ts).toLocaleString()].filter(Boolean).join(' · ')}</small>
      <button className="condition-danger" aria-label={'Remove '+title} onClick={remove}>Remove</button>
    </div>
  </article>;
}

function Conditions({hero}) {
  const {updateHero,getLatestHero} = usePosse();
  const playerCharts = useAdventure()?.state?.playerCharts;
  const id = hero.id || hero.localId;
  const owed = owedRolls(hero);
  const [open,setOpen] = useState(owed.length>0);
  const [filter,setFilter] = useState('all');
  const [target,setTarget] = useState(null);
  const [message,setMessage] = useState('');
  const rows = records(hero);
  const groups = Object.keys(labels).filter(k=>rows.some(r=>r.group===k));
  const current = groups.length>1 && groups.includes(filter)?filter:'all';
  const count = rows.filter(r=>r.group!=='notes').length;

  function edit(row,slot) {
    const latest = getLatestHero(id);
    if (row.group==='revive') {
      if (latest && isDead(latest)) { updateHero(id,revivePatch(latest,1)); setMessage("Resurrection recorded."); }
      return;
    }
    const found = latest && records(latest).find(r=>r.key===row.key && JSON.stringify(r.raw)===JSON.stringify(row.raw));
    if (!found) {
      setMessage('The record changed. Review the current list and try again.');
      return;
    }
    // A legacy roll may be a number, or a condition may be stored by name alone.
    const replace = slot===undefined ? null : raw=>({
      ...(typeof raw==='number'?{roll:raw}:typeof raw==='string'?{name:raw}:raw),
      resolvedForbid:slot?[slot]:[]
    });
    let next = latest;
    for (const src of [...found.sources].reverse()) next=editAt(next,src.path,src.index,replace);
    const patch = Object.fromEntries(found.sources.map(({path})=>[path[0],next[path[0]]]));
    if (replace) Object.assign(patch,takeOff(next,getConditionRules(next).forbidSlots));
    updateHero(id,patch);
    setMessage(replace ? (slot?slot+' blocked.':'Slot cleared.') : row.title+' removed.');
  }

  return <div className="conditions-page">
    <div className="condition-row"><h2>Conditions</h2><b>{count} active</b></div>
    {isDead(hero) && <div className="condition-warning">
      <strong role="alert">This hero is dead.</strong>
      <button onClick={()=>setTarget({group:'revive',title:hero.name || 'this hero'})}>Record resurrection</button>
    </div>}
    <ChartNews hero={hero}/>
    {playerCharts ? <div className="condition-charts">
      <button className="condition-open" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <span>Roll on a chart</span><span aria-hidden="true">{open?'−':'+'}</span>
        <small>{owed.length ? owed.length+' owed · '+owed.map(o=>o.type).join(', '):'Injury, Madness or Mutation'}</small>
      </button>
      <div hidden={!open}><DMChartPanel hero={hero} embedded player/></div>
    </div> : <div className={owed.length?'condition-warning':'condition-secret'}>
      <strong>{owed.length ? owed.length+' chart '+(owed.length===1?'roll':'rolls')+' owed · '+owed.map(o=>o.type).join(', ') : 'Injury, Madness and Mutation'}</strong>
      <p>The DM rolls these in secret. The result appears here when it is sent.</p>
    </div>}
    {!hero.isAlly && <TransformCurse hero={hero}/>}
    {message && <p role="status">{message}</p>}
    {groups.length>1 && <nav aria-label="Filter conditions">
      <button aria-pressed={current==='all'} onClick={()=>setFilter('all')}>All</button>
      {groups.map(k=><button key={k} aria-pressed={current===k} onClick={()=>setFilter(k)}>
        {labels[k]} · {rows.filter(r=>r.group===k).length}
      </button>)}
    </nav>}
    {!count && <p>No active conditions.</p>}
    {groups.filter(k=>current==='all' || current===k).map(k=><section key={k}>
      <h3>{k==='notes'?'Permanent modifiers & notes':labels[k]}</h3>
      {rows.filter(r=>r.group===k).map(row=><Card key={row.key} row={row}
        remove={()=>setTarget(row)} changeSlot={slot=>edit(row,slot)}/>)}
    </section>)}
    {target && <RemoveSheet row={target} close={()=>setTarget(null)} confirm={()=>{edit(target);setTarget(null);}}/>}
  </div>;
}

export default function ConditionsTab({hero}) {
  return <Conditions key={hero.id || hero.localId} hero={hero}/>;
}

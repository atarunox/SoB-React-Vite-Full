import React, { useRef, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { useAdventure } from '../../context/AdventureContext';
import { applyConditionMax, chartResult, inflictPatch, owedRolls, rollChart } from '../../utils/heroConditions';
import { getConditionRules } from '../../utils/conditionRules';
import '../ConditionsTab.css';

const valid = value => /^[1-6]{2}$/.test(value);
const idOf = hero => hero?.id || hero?.localId;
const nameOf = hero => hero.name || hero.heroName || hero.heroClass || 'Hero';

export default function DMChartPanel({ hero:fixedHero, embedded=false, player=false }) {
  const {posse,updateHero,getLatestHero} = usePosse();
  const playerCharts = useAdventure()?.state?.playerCharts;
  const [picked,setPicked] = useState('');
  const id = idOf(fixedHero) || picked;
  const hero = (posse || []).find(h=>idOf(h)===id);
  const [type,setType] = useState(()=>owedRolls(fixedHero)[0]?.type || 'Injury');
  const [rolls,setRolls] = useState(['']);
  const [resolved,setResolved] = useState(null);
  const [confirm,setConfirm] = useState(null);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const applied = useRef(false);
  const owed = (fixedHero ? [hero] : posse || []).filter(Boolean)
    .flatMap(h=>owedRolls(h).map(o=>({...o,id:idOf(h),name:nameOf(h)})));
  const lowRoll = getConditionRules(hero || {}).lowRolls.has(type);
  const duplicate = rolls.length===2 && rolls[0]===rolls[1] && valid(rolls[0]);
  const results = resolved?.results || rolls.map((roll,i)=>valid(roll) && !(i===1 && duplicate)
    ? chartResult(hero || {},type,Number(roll)) : null);

  function reset() {
    setRolls(['']);
    setError('');
    setResolved(null);
    setConfirm(null);
    applied.current=false;
  }
  function enter(index,value) {
    setConfirm(null);
    setRolls(prev=>prev.map((r,i)=>i===index?value:r));
  }
  function roll(index) {
    let value = String(rollChart(hero,type));
    for (let i=0;i<12 && value===rolls[1-index];i++) value=String(rollChart(hero,type));
    enter(index,value);
  }
  async function apply(index) {
    const result = results[index];
    const latest = getLatestHero(id);
    if (!latest || !result || applied.current) return;
    const current = chartResult(latest,type,Number(rolls[index]));
    if (current?.entry.roll!==result.entry.roll || current?.twice!==result.twice) {
      setConfirm(null);
      return;
    }
    if ((result.twice || result.entry.rules?.heroDead) && confirm!==index) {
      setConfirm(index);
      return;
    }
    applied.current=true;
    setConfirm(null);
    setSaving(true);
    setError('');
    const notice = {id:globalThis.crypto?.randomUUID?.() ?? String(Date.now()),type,
      name:current.entry.name,effect:current.entry.effect || ''};
    const saved = await updateHero(id,h=>{
      const patch = inflictPatch(h,type,current.entry,notice.id);
      const next = applyConditionMax(h,{...h,...patch});
      if (!player) next.chartNews=[...(h.chartNews || []),notice];
      return Object.fromEntries(Object.entries(next).filter(([key,value])=>value!==h[key]));
    },{atomic:true,expected:{conditions:latest.conditions,chartRolls:latest.chartRolls,mutations:latest.mutations}});
    setSaving(false);
    if (saved) setResolved({index,results});
    else {
      applied.current=false;
      setError('Result not saved. Check the hero and connection before retrying.');
    }
  }

  return <div className={'condition-panel'+(fixedHero?'':' dm-tool chart-tool')}>
    {error && <p role="alert">{error}</p>}
    <fieldset disabled={saving} style={{minWidth:0, display:'contents'}}>
    {!embedded && <h2>{fixedHero?'Roll on a chart':'Condition charts'}</h2>}
    {!player && !playerCharts && <p>Only you see this until you send it.</p>}
    {owed.length>0 && <section className="condition-warning" aria-label="Chart rolls owed">
      <strong>Chart rolls owed</strong>
      {owed.map((o,i)=><button key={i} onClick={()=>{setPicked(o.id);setType(o.type);reset();}}>
        {fixedHero?'':o.name+' · '}{o.type} · from {o.source}
      </button>)}
    </section>}
    {!fixedHero && <label>Hero
      <select aria-label="Hero" value={picked} onChange={e=>{setPicked(e.target.value);reset();}}>
        <option value="">Select Hero</option>
        {(posse || []).filter(idOf).map(h=><option key={idOf(h)} value={idOf(h)}>{nameOf(h)}</option>)}
      </select>
    </label>}
    <label>Chart
      <select aria-label="Chart" value={type} onChange={e=>{setType(e.target.value);reset();}}>
        <option>Injury</option><option>Madness</option><option>Mutation</option>
      </select>
    </label>
    <small>{type!=='Mutation' && 'Hexcrawl chart. For 2D6, use your printed chart. '}Enter the tens die first, then the ones die.</small>
    {lowRoll && <strong>Active condition · Roll two D3s for this chart.</strong>}
    {rolls.map((value,i)=><div key={i}>
      <div className="condition-roll">
        <input type="text" inputMode="numeric" aria-label={i?'Second D66':'First D66'} placeholder={i?'Second D66':'Enter D66'}
          value={value} disabled={!!resolved} onChange={e=>enter(i,e.target.value)}/>
        <button disabled={!!resolved} onClick={()=>roll(i)}>{lowRoll?'Roll two D3s':'Roll D66'}</button>
      </div>
      {value && !valid(value) && <small role="status">Use two digits from 1 to 6.</small>}
      {i===1 && duplicate && <small role="status">Choose a different second roll.</small>}
    </div>)}
    {!resolved && (rolls.length===2 ?
      <button onClick={()=>{setRolls([rolls[0]]);setConfirm(null);}}>Clear second roll</button> :
      results[0] && <button onClick={()=>{setRolls([rolls[0],'']);setConfirm(null);}}>Add second roll</button>)}
    {rolls.length===2 && !resolved && <small>Use a second roll only when allowed. Choose one result to apply.</small>}
    {resolved && <button onClick={reset}>Roll again</button>}
    {results.map((result,index)=>{
      if (!result) return null;
      const {entry,twice,moved} = result;
      const fatal = twice || entry.rules?.heroDead;
      const chosen = resolved?.index===index;
      const effects = Object.entries(entry.effects || {}).filter(([,v])=>v);
      return <article key={index} className={'condition-result'+(chosen?' applied':'')}>
        <div className="condition-row"><h3>{entry.name}</h3><b>Roll {rolls[index]}</b></div>
        {entry.flavor && <small><i>{entry.flavor}</i></small>}
        <p>{entry.effect}</p>
        {moved && <p>Already has {moved}. The next result above it applies.</p>}
        {!!effects.length && <strong>{effects.map(([k,v])=>k+' '+(v>0?'+':'')+v).join(' · ')}</strong>}
        {twice && <strong className="condition-tag">A second copy of this Mutation kills the hero.</strong>}
        {resolved ? <b role="status">{chosen?(player?'Applied to ':'Sent to ')+nameOf(hero || {}):'Not chosen'}</b> :
          confirm===index && fatal && hero ? <div className="condition-warning">
            <strong>This result kills {nameOf(hero)}. Apply it?</strong>
            <div className="condition-row"><button onClick={()=>setConfirm(null)}>Cancel</button>
              <button className="condition-danger" onClick={()=>apply(index)}>Confirm death</button></div>
          </div> :
          <button className="condition-primary" disabled={!hero} onClick={()=>apply(index)}>
            {!hero?'Choose a hero first':player?'Apply '+entry.name:'Send to '+nameOf(hero)}
          </button>}
      </article>;
    })}
    </fieldset>
  </div>;
}

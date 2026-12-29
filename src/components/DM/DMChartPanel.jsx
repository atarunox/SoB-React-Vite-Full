import React, { useRef, useState } from 'react';
import { usePosse } from '../../context/PosseContext';
import { useAdventure } from '../../context/AdventureContext';
import { chartSet, setHouseRule, useHouseRules } from '../../utils/houseRules';
import { applyConditionMax, chartResult, inflictPatch, owedRolls, rollChart } from '../../utils/heroConditions';
import { insteadOfMutation, mutationPatch, FORMS, curseOf } from '../../utils/transformCurses';
import { getConditionRules } from '../../utils/conditionRules';
import '../ConditionsTab.css';

const idOf = hero => hero?.id || hero?.localId;
const nameOf = hero => hero.name || hero.heroName || hero.heroClass || 'Hero';

export default function DMChartPanel({ hero:fixedHero, embedded=false, player=false }) {
  const {posse,updateHero,getLatestHero} = usePosse();
  const adventure = useAdventure();
  const playerCharts = adventure?.state?.playerCharts;
  const [picked,setPicked] = useState('');
  const id = idOf(fixedHero) || picked;
  const hero = (posse || []).find(h=>idOf(h)===id);
  const [type,setType] = useState(()=>owedRolls(fixedHero)[0]?.type || 'Injury');
  const rules = useHouseRules();
  const printed = type!=='Mutation' && chartSet(rules, adventure?.state)==='2d6';
  const valid = value => printed ? /^([1-9]|1[0-2])$/.test(value) : /^[1-6]{2}$/.test(value);
  const dice = printed ? '2D6' : 'D66';
  const [rolls,setRolls] = useState(['']);
  const [resolved,setResolved] = useState(null);
  const [confirm,setConfirm] = useState(null);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [curseDone,setCurseDone] = useState('');
  const applied = useRef(false);
  const owed = (fixedHero ? [hero] : posse || []).filter(Boolean)
    .flatMap(h=>owedRolls(h).map(o=>({...o,id:idOf(h),name:nameOf(h)})));
  const lowRoll = getConditionRules(hero || {}).lowRolls.has(type);
  const duplicate = rolls.length===2 && rolls[0]===rolls[1] && valid(rolls[0]);
  const results = resolved?.results || rolls.map((roll,i)=>valid(roll) && !(i===1 && duplicate)
    ? chartResult(hero || {},type,Number(roll),printed) : null);

  const instead = type==='Mutation' ? insteadOfMutation(hero) : null;
  const form = instead==='turn' && FORMS[curseOf(hero).transform].name;
  async function cursed() {
    const lost = instead==='sanity' ? 1+Math.floor(Math.random()*3) : 0;
    const notice = {id:globalThis.crypto?.randomUUID?.() ?? String(Date.now()),type:'Mutation',name:form || 'Curse of the Werewolf',
      effect:form ? FORMS[curseOf(hero).transform].effectText : 'You lose '+lost+' Sanity permanently instead of a Mutation.'};
    setSaving(true);
    setError('');
    const saved = await updateHero(id,h=>{
      const patch = mutationPatch(h,lost);
      return patch && {...patch,...(player?{}:{chartNews:[...(h.chartNews || []),notice]})};
    },{atomic:true,requirePatch:true});
    setSaving(false);
    setError(saved ? '' : 'Result not saved. Check the hero and connection before retrying.');
    if (saved) setCurseDone(notice.name+' · '+nameOf(hero));
  }

  function reset() {
    setCurseDone('');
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
    let value = String(rollChart(hero,type,Math.random,printed));
    for (let i=0;i<12 && value===rolls[1-index];i++) value=String(rollChart(hero,type,Math.random,printed));
    enter(index,value);
  }
  async function apply(index) {
    const result = results[index];
    const latest = getLatestHero(id);
    if (!latest || !result || applied.current) return;
    const current = chartResult(latest,type,Number(rolls[index]),printed);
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
    {type!=='Mutation' && !player && <div role="group" aria-label="Which chart" className="condition-row">
      {[['2d6','Printed · 2D6'],['d66','Hexcrawl · D66']].map(([k,label])=><button key={k} type="button" aria-pressed={printed===(k==='2d6')} disabled={!!resolved}
        className={printed===(k==='2d6')?'condition-primary':''} onClick={()=>{setHouseRule('conditionCharts',k);adventure?.updateAdventure?.({conditionCharts:k});reset();}}>{printed===(k==='2d6')?'✓ ':''}{label}</button>)}
    </div>}
    {curseDone && <b role="status">{curseDone}</b>}
    {instead ? <section className="condition-result" aria-label="Transformation Curse">
      <h3>{form ? 'No Mutation roll' : 'Curse of the Werewolf'}</h3>
      <p>{form ? nameOf(hero)+' has '+curseOf(hero).name+', so they become a '+form+' instead.' : 'Instead of a Mutation, '+nameOf(hero)+' loses D3 Sanity permanently.'}</p>
      <button className="condition-primary" onClick={cursed}>{form ? 'Become a '+form : 'Roll D3 and lose Sanity'}</button>
    </section> : <>
    <small>{printed ? 'Enter the total. If told to roll a single D6, enter that number.' : 'Enter the tens die first, then the ones die.'}</small>
    {lowRoll && <strong>Active condition · {printed ? 'Roll a single D6' : 'Roll two D3s'} for this chart.</strong>}
    {rolls.map((value,i)=><div key={i}>
      <div className="condition-roll">
        <input type="text" inputMode="numeric" aria-label={(i?'Second ':'First ')+dice} placeholder={(i?'Second ':'Enter ')+dice}
          value={value} disabled={!!resolved} onChange={e=>enter(i,e.target.value)}/>
        <button disabled={!!resolved} onClick={()=>roll(i)}>{lowRoll?(printed?'Roll a D6':'Roll two D3s'):'Roll '+dice}</button>
      </div>
      {value && !valid(value) && <small role="status">{printed?'Use a number from 1 to 12.':'Use two digits from 1 to 6.'}</small>}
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
    </>}
    </fieldset>
  </div>;
}

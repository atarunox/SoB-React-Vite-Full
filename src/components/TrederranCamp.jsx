import React,{useState} from 'react';
import {useAdventure} from '../context/AdventureContext';
import {campEdit,hazards,locations} from '../utils/trederranCamp';
import PackPages,{PageButton} from './PackPages';

export default function TrederranCamp({hero,dm=false}) {
  const {state,editOverland}=useAdventure();
  const camp=state.overland?.camp;
  const [manual,setManual]=useState(false);
  const [input,setInput]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const id=hero?.id || hero?.localId;
  async function send(action){
    if(busy) return;
    setBusy(true);
    const ok=await editOverland(map=>campEdit(map,camp,action));
    setBusy(false);
    setError(ok?'':'Camp changed or could not save. Check the latest day.');
    if(ok)setInput('');
  }
  function roll(){
    const count=camp.event?camp.night+1:2;
    const dice=manual?input.replace(/[ ,]+/g,'').split('').map(Number):Array.from({length:count},()=>Math.floor(Math.random()*6)+1);
    if(dice.length!==count||dice.some(d=>!(d>=1&&d<=6))) return setError('Enter '+count+' dice from 1 to 6.');
    send(camp.event?{type:'night',dice}:{type:'event',roll:dice[0]*10+dice[1]});
  }
  const visit=camp?.visits?.[id];
  const page=[31,33,35,37,42][locations.indexOf(visit)];
  return <details className="pack-hand">
    <summary>Trederran Camp {camp && (camp.ended?'· ended':'· night track '+camp.night)}</summary>
    <div><PageButton number={39}>Camp map</PageButton><PageButton number={41}>Rules & hazards</PageButton></div>
    {camp?.last && <p>Last night · {camp.last.dice.join(', ')}. {camp.last.doubles.map(n=>hazards[n-1]).join(' · ')||'No doubles'}</p>}
    {(!camp || camp.ended) ? dm && <button disabled={busy} onClick={()=>send({type:'start'})}>Start camp stay</button> : <>
      {camp.event ? <p>Daily Event {camp.event} · Resolve in the Adventure Book before visiting.</p> : <p>Waiting for the DM’s Daily Event.</p>}
      {dm && <>
        <p>{Object.keys(camp.visits).length} {Object.keys(camp.visits).length===1?'visit':'visits'} today</p>
        <button onClick={()=>setManual(!manual)}>Dice · {manual?'Manual':'Auto'}</button>
        {manual && <input aria-label="Camp dice" value={input} onChange={e=>setInput(e.target.value)} inputMode="numeric" placeholder="Enter dice in order"/>}
        <button disabled={busy} onClick={roll}>{camp.event?'End camp day · '+(camp.night+1)+'D6':'Daily Event · D36'}</button>
        <button disabled={busy} onClick={()=>window.confirm('End the camp stay?') && send({type:'leave'})}>Leave camp</button>
      </>}
      {id && !!camp.event && (visit?<div><PageButton number={page}>{visit} 1</PageButton><PageButton number={page+1}>{visit} 2</PageButton></div>:
        <label>One visit today<select disabled={busy} value="" onChange={e=>{if(e.target.value && window.confirm('Visit '+e.target.value+' today?')) send({type:'visit',hero:id,place:e.target.value})}}>
          <option value="">Choose a location</option>{locations.map(n=><option key={n}>{n}</option>)}
        </select></label>)}
    </>}
    {error && <p role="alert">{error}</p>}
    <PackPages group="Trederran Camp"/>
  </details>;
}

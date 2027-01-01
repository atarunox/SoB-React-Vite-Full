import React, {useState} from 'react';
import {useAdventure} from '../../context/AdventureContext';
import {usePosse} from '../../context/PosseContext';
import {useWorld} from '../../context/WorldContext';
import {camps, campAction, spaces, eventPage} from '../../utils/expeditionCamp';
import {TOWN_KINDS, townKind, noTown} from '../../utils/townTypes';
import {pages} from '../../data/packPages';
import PackPages, {PageButton} from '../PackPages';

const shopName = n => pages[n-1].title.split(' · ')[0];
const idOf = h => h.id || h.localId;

export default function ExpeditionCamp({kind,dm=false,heroId}) {
  const town = useAdventure(), {world} = useWorld();
  const {posse,commitInventory} = usePosse();
  const [busy,setBusy] = useState(false), [error,setError] = useState('');
  const [manual,setManual] = useState('');
  const config = camps[kind], name = TOWN_KINDS[kind];
  const camp = town.state.expeditionCamps?.[kind];
  const phase = camp?.phase, open = camp && phase!=='ended';
  const visited = camp?.visits[heroId];
  async function act(type, count=0, shop=null, by=0) {
    const dice = count && manual.trim() ? manual.replace(/[ ,]/g,'').split('').map(Number)
      : Array.from({length:count},()=>Math.floor(Math.random()*6)+1);
    if (dice.length!==count || dice.some(n=>!Number.isInteger(n)||n<1||n>6)) {
      setError('Enter '+count+' dice from 1 to 6.'); return;
    }
    const action = {type,dice,shop,by,hero:heroId,id:Date.now()+'-'+Math.random()};
    setBusy(true);
    try {
      const saved = await commitInventory([],(_,latest)=>{
        if (townKind(latest,world)!==kind) return null;
        const next = campAction(kind,camp,latest.expeditionCamps?.[kind],action);
        return next && {heroes:[],town:{expeditionCamps:{...latest.expeditionCamps,[kind]:next}}};
      },town);
      setError(saved?'':'Camp changed or could not be saved. Check the current day and try again.');
      if (saved && count) setManual('');
    } finally { setBusy(false); }
  }
  return <section className="dm-town">
    <fieldset disabled={busy} className="town-box grid gap-2 min-w-0">
      <h3>{name}{camp && ' · Day '+camp.day+(open?'':' · Stay ended')}</h3>
      {dm && <label>Which Town <select className="min-h-[44px] max-w-full" value={town.state.townKind || ''}
        onChange={e=>town.updateAdventure({...noTown,townDaily:null,townKind:e.target.value||null})}>
        <option value="">Follow the Mission</option>
        {Object.entries(TOWN_KINDS).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select></label>}
      {error && <p role="alert">{error}</p>}
      {open && <div>Dark of Night · {spaces[camp.space]} · No Grit or Ambition</div>}
      <PageButton number={config.rules}>Camp rules &amp; hazards</PageButton>
      {camp?.night && <div role="status">Night roll · {camp.night.dice.join(', ')||'No dice'}<br/>
        {camp.night.hazards.length?'Resolve even if the stay ended: '+camp.night.hazards.join(', '):'No hazards'}</div>}
      {!open && (dm?<button className="btn" onClick={()=>act('start')}>Start new Camp stay</button>:<p>Waiting for the DM to start a stay.</p>)}
      {dm && open && <>
        <label>Manual dice <input className="min-h-[44px] w-32" inputMode="numeric" placeholder="Blank to roll" value={manual} onChange={e=>setManual(e.target.value)}/></label>
        <div className="flex gap-2"><button className="btn" disabled={!camp.space} onClick={()=>act('move',0,null,-1)}>−1 space</button>
          <button className="btn" onClick={()=>act('move',0,null,1)}>+1 space</button></div>
      </>}
      {phase==='event' && (dm?<button className="btn" onClick={()=>act('event',2)}>Roll Daily Event · D36</button>:<p>Waiting for the Daily Event.</p>)}
      {camp?.event && <PageButton number={eventPage(kind,camp.event)}>Daily Event {camp.event} · Read &amp; resolve at the table</PageButton>}
      {phase==='visits' && <div>{posse.filter(h=>(h.rosterStatus||'active')==='active').map(h=>
        <p key={idOf(h)}>{h.name||h.heroClass} · {camp.visits[idOf(h)]?shopName(camp.visits[idOf(h)]):'No visit yet'}</p>)}</div>}
      {open && config.shops.map(n=><div key={n} className="grid gap-1 border rounded p-2">
        <strong>{shopName(n)}{camp.wrecks.includes(n)?' · Wrecked':camp.damage[n]?' · Damage '+camp.damage[n]:''}</strong>
        <div className="flex gap-2 flex-wrap"><PageButton number={n}>Side 1</PageButton><PageButton number={n+1}>Side 2</PageButton>
        {dm && camp.wrecks.includes(n) && phase==='event' && camp.day===1 &&
          <button className="btn" onClick={()=>act('repair',0,n)}>Mark repaired after paying $150 per Hero</button>}
        {phase==='visits' && !camp.wrecks.includes(n) && (dm?
          <button className="btn" onClick={()=>act('damage',1,n)}>+1 Damage · D6</button>:
          heroId && !visited && <button className="btn" onClick={()=>act('visit',0,n)}>Visit {shopName(n)}</button>)}
        </div>{camp.lastDamage?.shop===n && <small>Last damage roll · {camp.lastDamage.die}</small>}
      </div>)}
      {dm && phase==='visits' && <button className="btn" onClick={()=>act('night',Math.max(0,camp.space-1))}>End Day · Roll {Math.max(0,camp.space-1)}D6</button>}
      {dm && phase==='night' && <button className="btn" onClick={()=>act('next')}>Next Day</button>}
      {dm && open && <details><summary>Leave Camp</summary><button className="btn" onClick={()=>act('end')}>End stay</button></details>}
    </fieldset>
    <PackPages group={name}/>
  </section>;
}

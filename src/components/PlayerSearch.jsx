import React,{useState} from 'react';
import {isKO} from '../utils/knockedOut';
import {isDead} from '../utils/heroConditions';
import HeroSheet from './HeroSheet';
import {useAdventure} from '../context/AdventureContext';
import {usePosse} from '../context/PosseContext';
import {useWorld} from '../context/WorldContext';
import {setupFor} from '../data/packPages';
import {worldOf} from '../utils/heroWorlds';
import {FORTRESS,NORSE,SPANISH,homeDeck,scavengeDeckFor} from '../utils/homeDecks';
import {VALLEY} from '../utils/themes';
import {oneShotOn} from '../utils/oneShot';
import {ONE_SHOT_SCAVENGE} from '../data/oneShot';
import {scavengeHelp} from '../utils/allies';
import {placeOf} from '../utils/positions';
import {claimStartingBag,searchBlock,searchPatch} from '../utils/playerSearch';

function startingTokens(hero,home) {
  const setup=setupFor(hero.heroClass);
  const origin=worldOf(hero.heroClass);
  if (setup) return ['Bandages','Whiskey','Tonic',setup.bag];
  if ((origin || home)===FORTRESS) return ['Bandages','Sake','Bomb','Tonic'];
  if (/^Viking/i.test(hero.heroClass) || home===NORSE) return ['Bandages','Throwing Axe','Tonic','Ale'];
  if (/^(Conquistador|Jaguar)/i.test(hero.heroClass) || home===SPANISH) return ['Bandages','Rum','Bomb','Tonic'];
  return ['Bandages','Whiskey','Dynamite','Tonic'];
}

export default function PlayerSearch({hero,party,fighting,manual}) {
  const {state,editMap}=useAdventure();
  const {updateHero}=usePosse();
  const {world}=useWorld() || {};
  const id=hero.id || hero.localId, mission=state.mission?.id;
  const home=homeDeck(world,state);
  const [open,show]=useState(false), [busy,setBusy]=useState(false);
  const [error,say]=useState(''), [physical,setPhysical]=useState(manual);
  const [count,setCount]=useState(3), [picked,choose]=useState(null), [faces,setFaces]=useState([]);
  const places=placeOf(state,id), tile=places.includes(picked)?picked:places[0];
  const last=state['search:'+id];
  const result=last?.mission===mission ? last : null;
  const [history,review]=useState(false);
  const due=mission && hero.startingBagDue===mission && !hero.startingBagChoice;
  const available=mission && places.length && !fighting && !state.recordOnly && !isKO(hero) && !isDead(hero);
  const blocked=searchBlock(state,id,tile,party);
  const dog=scavengeHelp(party);
  async function claim(token) {
    setBusy(true);
    try {
      const saved=await updateHero(id,h=>claimStartingBag(h,mission,token),{atomic:true,requirePatch:true});
      say(saved?'':'Check the Side Bag capacity and connection.');
    } finally { setBusy(false); }
  }
  async function roll() {
    if (busy || blocked || !available) return;
    const dice=physical ? faces : Array.from({length:count},()=>1+Math.floor(Math.random()*6));
    const deck=oneShotOn(state)?ONE_SHOT_SCAVENGE:scavengeDeckFor(home);
    const cards=dice.filter(n=>n===6).map(()=>{
      const {name,effect}=deck[Math.floor(Math.random()*deck.length)];
      return {name,effect:effect+(world===VALLEY?' Also gain $10.':'')};
    });
    const attempt={turn:state.turn,mission,tile,dice,cards};
    setBusy(true);
    try {
      if (await editMap(state,latest=>searchPatch(latest,id,party,attempt))) review(true);
      else say('Search not saved. Check the tile and current turn.');
    } finally {setBusy(false);}
  }
  function start(past) {
    choose(null); setCount(3); setFaces([]); setPhysical(manual); say(''); review(past); show(true);
  }
  if (!due && !available && !result) return null;
  return <div className="player-search">
    {due && <details open><summary>{hero.name} · Choose a starting Side Bag token</summary>
      <div className="player-search">{startingTokens(hero,home).map(token=>
        <button className="btn" key={token} disabled={busy || !claimStartingBag(hero,mission,token)}
          onClick={()=>claim(token)}>{token==='Javelin'?'2 Javelins':token}</button>)}
        <button className="btn" disabled={busy} onClick={()=>claim(null)}>Already taken</button>
      </div><small>One choice per hero. If your bag is full, make room in Gear.</small>
    </details>}
    {available && <button className="btn" onClick={()=>start(result?.turn===state.turn)}>Scavenge</button>}
    {result && (!available || result.turn!==state.turn) && <button className="btn" onClick={()=>start(true)}>Last search</button>}
    {!open && error && <p role="alert">{error}</p>}
    {open && <HeroSheet title={'Scavenge · '+hero.name} close={()=>show(false)} busy={busy}>
      {result && (history || result.turn===state.turn) ? <>
        <p>Turn {result.turn} · Tile {result.tile} · Rolled {result.dice.join(', ')}</p>
        {!result.cards.length ? <p>No sixes. The tile is still searchable next turn.</p> : <>
          <p>Tile marked. Apply each card once at the table.</p>
          {result.cards.map((c,i)=><section key={i}><strong>{i+1}. {c.name}</strong><p>{c.effect}</p></section>)}
        </>}
      </> : <>
        {places.map(n=><button className="btn" key={n} disabled={busy} aria-pressed={tile===n} onClick={()=>choose(n)}>Tile {n} · {state.mission.tiles[n-1].name}</button>)}
        {blocked || !available ? <p>{blocked || 'Search unavailable.'}</p> : <>
          {dog && <p>{dog.text}</p>}
          <p>One attempt per turn. Draw a card for each 6.</p>
          <div className="player-search">{['Digital','Physical'].map((label,i)=>
            <button className="btn" key={label} disabled={busy} aria-pressed={physical===!!i} onClick={()=>setPhysical(!!i)}>{label}</button>)}</div>
          <label>Scavenge dice <select className="btn" value={count} disabled={busy} onChange={e=>{setFaces([]);setCount(Number(e.target.value));}}>
            {Array.from({length:10},(_,i)=><option key={i} value={i+1}>{i+1}D6</option>)}</select></label>
          {physical && <><p>Enter each die · {faces.join(', ') || 'None yet'}</p><div className="player-search">
            {[1,2,3,4,5,6].map(n=><button className="btn" style={{minWidth:44}} key={n} disabled={busy || faces.length>=count} onClick={()=>setFaces([...faces,n])}>{n}</button>)}
            <button className="btn" disabled={busy || !faces.length} onClick={()=>setFaces(faces.slice(0,-1))}>Undo die</button>
          </div></>}
          <button className="btn btn-primary" disabled={busy || (physical && faces.length!==count)} onClick={roll}>{physical?'Use dice':'Roll '+count+'D6'}</button>
        </>}
      </>}
      {error && <p role="alert">{error}</p>}
    </HeroSheet>}
  </div>;
}

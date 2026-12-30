import React,{useEffect,useState,useSyncExternalStore} from 'react';
import HeroSheet from './HeroSheet';
import {usePosse} from '../context/PosseContext';
import {useAdventure} from '../context/AdventureContext';
import {useCombatState} from '../hooks/useCombatState';
import {useWorld} from '../context/WorldContext';
import {campaign,named} from '../utils/campaignStorage';
import {cores,originalSlot,localSlots,sharedSlots,saveCopy,startCampaign,switchCampaign} from '../utils/campaigns';
import {pendingCount,subscribe} from '../utils/saveStatus';
import './Campaigns.css';

export default function Campaigns({beforeOpen,compact=false,held=false}) {
  const [open,setOpen]=useState(false);
  return <>
    <button className={compact?'campaign-chip':'btn campaign-entry'} aria-haspopup="dialog"
      onClick={()=>{beforeOpen?.();setOpen(true);}}>
      {compact?campaign.name:<><b>Campaigns</b><small>{campaign.name} · Switch or start new</small></>}
    </button>
    {open && <CampaignMenu held={held} close={()=>setOpen(false)}/>}
  </>;
}

function CampaignMenu({close,held}){
  const {posse,ready,connection,saveError}=usePosse();
  const {state,storageError,connection:track}=useAdventure();
  const {world}=useWorld();
  const {handError,battle:{field,mode,connection:battle}}=useCombatState();
  const pending=useSyncExternalStore(subscribe,pendingCount,pendingCount);
  const [page,setPage]=useState('list');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [local,setLocal]=useState(localSlots);
  const [shared,setShared]=useState([]);
  const [cloud,setCloud]=useState(originalSlot.local?'disabled':'loading');
  const [form,setForm]=useState({name:'',core:'fortress',local:true,dice:'auto',
    crossWorldHeroes:false,crossThemes:false,recordOnly:false,playerCharts:false,conditionCharts:'2d6'});
  const change=patch=>setForm(old=>({...old,...patch}));
  const blocked=!!pending || [connection,track,battle].some(x=>['Saving','Unsynced'].includes(x));
  const saveFailed=saveError || storageError || handError;
  const canCopy=ready && !saveFailed && (mode==='local'||[connection,track,battle].every(x=>x==='Live'));
  const slots=[originalSlot,...local,...shared];
  useEffect(()=>{
    if(originalSlot.local)return;
    let gone=false;
    sharedSlots().then(rows=>{if(!gone){setShared(rows);setCloud('ready');}})
      .catch(()=>{if(!gone)setCloud('blocked');});
    return ()=>{gone=true;};
  },[]);
  function show(view){setError('');setNotice('');setPage(view);}
  async function run(fn){
    if(busy || blocked)return;
    setBusy(true);setError('');
    try {await fn();}
    catch(e){setError(e.code==='permission-denied'?'Shared campaign access is unavailable. Choose This device or check the campaign rules.':e.message || 'Could not open this save.');}
    finally {setBusy(false);}
  }
  function canLeave(){
    if(saveFailed && !window.confirm('Some changes could not be saved. Leave this campaign anyway?'))return false;
    return !held || window.confirm('Unresolved manual hits on this phone will be cleared. Switch anyway?');
  }
  function submit(e){
    e.preventDefault();
    const name=form.name.trim();
    if(!name || slots.some(s=>s.name.trim().toLowerCase()===name.toLowerCase() || name===campaign.name))
      return setError('Choose a different campaign name.');
    run(async()=>{
      if(page==='copy'){
        const slot=saveCopy(name,{posse,state,field,world});
        setLocal(localSlots());show('list');setNotice('Saved '+slot.name+' on this device. Your current game is still open.');
      }else if(canLeave())switchCampaign(await startCampaign(form));
    });
  }
  const option=(key,label)=><label className="slot-toggle"><input type="checkbox" checked={form[key]}
    onChange={e=>change({[key]:e.target.checked})}/>{label}</label>;
  const title={list:'Campaigns',new:'Start new campaign',copy:'Save a copy'}[page];
  return <HeroSheet {...{title,close,busy}}>
    <div className="campaign-menu">
      {page==='list'?<>
        <section className="slot-current">
          <small>Playing · {(named?campaign:originalSlot).local?'This device':'Shared'}</small>
          <h3>{campaign.name}</h3>
          <p>{world} · {posse.length} {posse.length===1?'hero':'heroes'}{state.active?' · Turn '+state.turn:''}</p>
        </section>
        <button className="btn btn-primary" onClick={()=>{change({name:''});show('new');}}>Start new campaign</button>
        <button className="btn" disabled={!canCopy || blocked} onClick={()=>{change({name:(campaign.name+' copy').slice(0,48)});show('copy');}}>Save a copy</button>
        {!canCopy && <p>{saveFailed?'Check the save warning before making a copy.':'Wait for all game data to sync before making a copy.'}</p>}
        <p>Games autosave separately. Switching reopens the app on this phone only. Finish any unsaved forms first.</p>
        {notice && <p role="status">{notice}</p>}
        <h3>Switch campaign</h3>
        {slots.length===1 && !named && <p>No other saves yet.</p>}
        {slots.filter(s=>s.id!==campaign.id).map(s=><button key={s.id} disabled={busy||blocked}
          className="slot-choice" onClick={()=>run(()=>canLeave() && switchCampaign(s))}>
          <span><b>{s.name}</b><small>{s.local?'This device':'Shared'}{s.core?' · '+cores[s.core]:''}</small></span>Open ›</button>)}
        {cloud==='loading' && <p>Checking shared campaigns…</p>}
        {cloud==='blocked' && <p>Additional shared slots are unavailable. Check access and campaign rules. The original game still uses its existing paths.</p>}
      </>:<form onSubmit={submit}>
        <label>Campaign name<input required maxLength={48} value={form.name} placeholder="e.g. Sunday Samurai" onChange={e=>change({name:e.target.value})}/></label>
        {page==='new'?<>
          <label>Core set<select value={form.core} onChange={e=>change({core:e.target.value})}>
            {Object.entries(cores).map(([id,label])=><option value={id} key={id}>{label}</option>)}
          </select></label>
          <div className={'slot-art '+form.core}>
            <b>{cores[form.core]}</b>
            <small>{form.core==='fortress'?'Feudal Japan · Fortress decks':'Mines · Western decks'}</small>
          </div>
          {form.core!=='fortress' && <p>Western sets share the Mines decks. Your core heroes are listed first. Expansions stay available.</p>}
          <label>Save location<select value={form.local?'device':'cloud'} onChange={e=>change({local:e.target.value==='device'})}>
            <option value="device">This device only</option>
            {cloud==='ready' && <option value="cloud">Shared with all enrolled phones</option>}
          </select></label>
          <p>{form.local?'A separate game in this browser. Clearing its storage removes local games.':'Other phones can open this game from Campaigns.'}</p>
          <label>Starting dice mode<select value={form.dice} onChange={e=>change({dice:e.target.value})}>
            <option value="auto">Automatic</option><option value="manual">Manual</option>
          </select></label>
          <label>Condition charts<select value={form.conditionCharts} onChange={e=>change({conditionCharts:e.target.value})}>
            <option value="2d6">Printed · 2D6</option><option value="d66">Hexcrawl · D66</option>
          </select></label>
          {option('crossWorldHeroes','Allow heroes from both settings')}
          {option('crossThemes','Allow theme crossover')}
          {option('recordOnly','Player phones only keep records')}
          {option('playerCharts','Players roll their own condition charts')}
          <p>Start with an empty posse. Your current campaign stays saved.</p>
        </>:<p>Save a separate playable copy on this device, including the roster, map, combat and Town. Copies autosave when played. Open forms and unrolled manual hits are excluded.</p>}
        <button type="submit" className="btn btn-primary" disabled={busy||blocked||!form.name.trim()||page==='copy'&&!canCopy}>
          {busy?'Saving…':page==='copy'?'Save copy':'Create campaign'}</button>
        <button type="button" className="btn" disabled={busy} onClick={()=>show('list')}>Back</button>
      </form>}
      {blocked && <p role="status">Waiting for pending saves…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </HeroSheet>;
}

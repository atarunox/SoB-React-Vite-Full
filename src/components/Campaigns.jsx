import ThreatDeckSetting from './ThreatDeckSetting';
import {WORLD_CARDS} from '../data/worldCards';
import {MISSIONS} from '../data/missions';
import React,{useRef,useEffect,useState,useSyncExternalStore} from 'react';
import HeroSheet from './HeroSheet';
import {usePosse} from '../context/PosseContext';
import {useAdventure} from '../context/AdventureContext';
import {useCombatState} from '../hooks/useCombatState';
import {useWorld} from '../context/WorldContext';
import {campaignStorage,campaign,named} from '../utils/campaignStorage';
import {manageSlot,snapshot,autoKey,storageBytes,checkedBackup,importCopy,cores,originalSlot,localSlots,watchSharedSlots,saveCopy,startCampaign,switchCampaign} from '../utils/campaigns';
import {pendingCount,subscribe} from '../utils/saveStatus';
import {Invite} from './InvitePlayers';
import {inviteLater} from '../utils/joinLink';
import './Campaigns.css';

// One previous turn per campaign per browser.
export function AutoCheckpoint(){
  const {posse,ready,connection,saveError}=usePosse();
  const {state,connection:track}=useAdventure();
  const {world}=useWorld();
  const {drawers,dmHand,darknessDeck,growingDreadDeck,battle:{field,mode,connection:battle}}=useCombatState();
  const previous=useRef(null);
  const [failed,setFailed]=useState(false);
  // Capture device deck effects after their storage mirror has been written.
  useEffect(()=>{
    if(!ready||saveError||mode!=='local'&&![connection,track,battle].every(x=>x==='Live'))return;
    const key=JSON.stringify([state.active,state.mission?.id,state.turn,field.turn?.round]);
    try{
      if(previous.current?.data && previous.current.key!==key){
        campaignStorage.setItem(autoKey,JSON.stringify(previous.current.data));
        setFailed(false);
      }
      const row={key};
      previous.current=row;
      queueMicrotask(()=>{
        if(previous.current===row){
          try{row.data=snapshot({posse,state,world,field});}catch{setFailed(true);}
        }
      });
    }catch{setFailed(true);}
  },[posse,state,world,field,mode,ready,saveError,connection,track,battle,drawers,dmHand,darknessDeck,growingDreadDeck]);
  return failed?<p role="alert">Automatic checkpoint failed. Export your campaign and free browser storage.</p>:null;
}

export default function Campaigns({beforeOpen,compact=false,held=false,dmList=false}) {
  const [open,setOpen]=useState(false);
  return <>
    <button className={compact?'campaign-chip':'btn campaign-entry'} aria-haspopup="dialog"
      onClick={()=>{beforeOpen?.();setOpen(true);}}>
      {compact?campaign.name:<><b>Campaigns</b><small>{dmList?'Switch, delete or restore saves':campaign.name+' · Switch or start new'}</small></>}
    </button>
    {open && <CampaignMenu dmList={dmList} held={held} close={()=>setOpen(false)}/>}
  </>;
}

function CampaignMenu({close,held,dmList}){
  const {posse,ready,connection,saveError}=usePosse();
  const {state,storageError,connection:track}=useAdventure();
  const {world}=useWorld();
  const {handError,battle:{field,mode,connection:battle}}=useCombatState();
  const pending=useSyncExternalStore(subscribe,pendingCount,pendingCount);
  const [selected,select]=useState(null);
  const [edit,setEdit]=useState('');
  const [incoming,setIncoming]=useState(null);
  const [automatic]=useState(()=>{try{return checkedBackup(JSON.parse(campaignStorage.getItem(autoKey)));}catch{return null;}});
  const [page,setPage]=useState('list');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [local,setLocal]=useState(localSlots);
  const used=React.useMemo(storageBytes,[local]);
  const [shared,setShared]=useState([]);
  const [cloud,setCloud]=useState(originalSlot.local?'disabled':'loading');
  const [form,setForm]=useState({name:'',excluded:[],core:'fortress',oneShot:false,local:true,dice:'auto',
    crossWorldHeroes:false,crossThemes:false,recordOnly:false,playerCharts:false,conditionCharts:'2d6'});
  const change=patch=>setForm(old=>({...old,...patch}));
  const blocked=!!pending || [connection,track,battle].some(x=>['Saving','Unsynced'].includes(x));
  const saveFailed=saveError || storageError || handError;
  const canCopy=ready && !saveFailed && (mode==='local'||[connection,track,battle].every(x=>x==='Live'));
  const slots=[originalSlot,...local,...shared];
  const current=slots.find(s=>s.id===campaign.id) || campaign;
  useEffect(()=>{
    if(originalSlot.local)return;
    return watchSharedSlots(rows=>{setShared(rows);setCloud('ready');},()=>setCloud('blocked'));
  },[]);
  // Shared is the usual choice. Keep what the DM picked if the list arrives later.
  const picked=useRef(false);
  useEffect(()=>{if(cloud==='ready'&&!picked.current)setForm(old=>({...old,local:false}));},[cloud]);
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
  const validTarget=s=>s.id!==campaign.id && s.id!==originalSlot.id;
  function manage(action){
    run(async()=>{
      if(action==='rename' && slots.some(s=>s.id!==selected.id&&s.name.toLowerCase()===edit.trim().toLowerCase()))throw Error('Choose a different name.');
      await manageSlot(selected,action,edit);
      if(selected.local)setLocal(localSlots());
      show('list');
      setNotice(action==='delete' ? selected.name+(selected.local?' deleted from this device.':' moved to Trash for everyone.') : 'Campaign list updated.');
    });
  }
  function download(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot({posse,state,world,field}))],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download=campaign.name.replace(/[^a-z0-9 -]/gi,'_')+'-'+Date.now()+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function prepare(data){
    setIncoming(checkedBackup(data));
    change({name:data.name.slice(0,37)+' recovered'});show('restore');
  }
  function submit(e){
    e.preventDefault();
    const name=form.name.trim();
    if(page==='copy' && !canCopy)return setError('Wait for all game data to sync before making a copy.');
    if(page==='new' && !form.local && cloud!=='ready')return setError('Shared campaigns are unavailable. Choose This device or reconnect.');
    if(page==='new' && (['Targa Plateau','Jargono','Caverns of Cynder','Derelict Ship','Blasted Wastes'].every(k=>form.excluded.includes(k)) ||
      ['Forest of the Dead','Belly of the Beast'].every(k=>form.excluded.includes(k))))return setError('Keep at least one OtherWorld per setting for random draws.');
    if(!name || slots.some(s=>s.name.trim().toLowerCase()===name.toLowerCase() || name===campaign.name))
      return setError('Choose a different campaign name.');
    run(async()=>{
      if(page==='copy'||page==='restore'){
        const slot=page==='restore'?importCopy(name,incoming):saveCopy(name,{posse,state,field,world});
        setLocal(localSlots());show('list');setNotice('Saved '+slot.name+' on this device. Your current game is still open.');
      }else if(canLeave()){
        const slot=await startCampaign(form);
        if(!slot.local)inviteLater(slot.id);
        switchCampaign(slot);
      }
    });
  }
  function source(key,label){
    return <label className="slot-toggle" key={key}><input type="checkbox" checked={!form.excluded.includes(key)}
      onChange={e=>change({excluded:e.target.checked?form.excluded.filter(k=>k!==key):[...form.excluded,key]})}/>{label}</label>;
  }
  const option=(key,label)=><label className="slot-toggle"><input type="checkbox" checked={form[key]}
    onChange={e=>change({[key]:e.target.checked})}/>{label}</label>;
  const title={invite:'Invite players',manage:'Manage campaign',delete:'Delete campaign',list:'Campaigns',new:'Start new campaign',copy:'Save a copy',restore:'Recover campaign'}[page];
  const otherGames=slots.filter(s=>s.id!==campaign.id&&!s.archived&&!s.deleted);
  const archivedGames=slots.filter(s=>validTarget(s)&&(s.archived||s.deleted));
  const manageable=slots.filter(s=>validTarget(s)&&(!dmList || (!s.archived&&!s.deleted)));
  const choices=otherGames.map(s=><div key={s.id} className="campaign-row">
    <button disabled={busy||blocked} className="slot-choice" onClick={()=>run(()=>canLeave() && switchCampaign(s))}>
      <span><b>{s.name}</b><small>{s.local?'This device':'Shared'}{s.core?' · '+cores[s.core]:''}</small></span>Open ›</button>
    {dmList && validTarget(s) && <button className="btn campaign-delete" aria-label={'Delete '+s.name}
      disabled={busy||blocked} onClick={()=>{select(s);setEdit('');show('delete');}}>Delete</button>}
  </div>);
  const confirmation=selected && <>
    <p>{selected.local?'Permanently removes this device save and its history. Close other tabs and export first.':'This moves the shared campaign to Trash for everyone. You can restore it later.'}</p>
    <label>Type the campaign name to confirm<input autoComplete="off" value={edit} onChange={e=>setEdit(e.target.value)}/></label>
    <button className="btn campaign-delete" disabled={busy||blocked||edit!==selected.name} onClick={()=>manage('delete')}>{selected.local?'Delete permanently':'Move to Trash'}</button>
  </>;
  return <HeroSheet {...{title,close,busy}}>
    <div className="campaign-menu">
      {page==='list'?<>
        <section className="slot-current">
          <small>Playing · {(named?campaign:originalSlot).local?'This device':'Shared'}</small>
          <h3>{current.name}</h3>
          {current.archived && <p role="alert">This campaign is {current.deleted?'in Trash':'archived'}. Switch to another campaign to restore it.</p>}
          <p>{world} · {posse.length} {posse.length===1?'hero':'heroes'}{state.active?' · Turn '+state.turn:''}</p>
        </section>
        {dmList && <>
          {notice && <p role="status">{notice}</p>}
          <h3>Other campaigns</h3>
          <p>Switch games before deleting the one open here. The original campaign is protected.</p>
          {choices.length ? choices : cloud!=='loading' && <p>No other active campaigns.</p>}
          {!!archivedGames.length && <details>
            <summary>Trash &amp; archives ({archivedGames.length})</summary>
            {archivedGames.map(s=><button key={s.id} className="btn" onClick={()=>{select(s);setEdit('');show('manage');}}>
              {s.name} · {s.local?'This device':'Shared'} · {s.deleted?'Trash':'Archived'}</button>)}
          </details>}
        </>}
        {!(named?campaign:originalSlot).local && !current.archived && <button className="btn" onClick={()=>show('invite')}>Invite players · QR code</button>}
        <button className="btn btn-primary" onClick={()=>{change({name:'',local:cloud!=='ready'});picked.current=false;show('new');}}>Start new campaign</button>
        <button className="btn" disabled={busy||!canCopy || blocked} onClick={()=>{change({name:current.name.slice(0,43)+' copy'});show('copy');}}>Save a copy</button>
        {!canCopy && <p>{saveFailed?'Check the save warning before making a copy.':'Wait for all game data to sync before making a copy.'}</p>}
        <p>Games autosave separately. Switching reopens the app on this phone only. Finish any unsaved forms first.</p>
        {!dmList && notice && <p role="status">{notice}</p>}
        <details open={used>4000000}>
          <summary>Backups · {(used/1048576).toFixed(1)} MB in this browser</summary>
          {used>4000000 && <p role="alert">Browser storage may be running low. Download a backup before making more copies.</p>}
          <p>Includes this device’s decks and hidden DM cards. Keep the file private. Excludes scans, photos and unsaved actions.</p>
          <button className="btn" disabled={busy||blocked||!canCopy} onClick={download}>Export campaign</button>
          <label>Import campaign<input type="file" accept=".json,application/json" onChange={e=>{
            const file=e.target.files?.[0];e.target.value='';
            if(file)run(async()=>{
              if(file.size>12000000)throw Error('File too large for browser storage.');
              try{prepare(JSON.parse(await file.text()));}catch{throw Error('Choose a valid campaign backup file.');}
            });
          }}/></label>
          {automatic?<button className="btn" onClick={()=>prepare(automatic)}>Recover checkpoint · {new Date(automatic.time).toLocaleString()}</button>:<p>The previous turn is saved when the turn, combat round or adventure changes.</p>}
        </details>
        {!dmList && <>
          <h3>Switch campaign</h3>
          {slots.length===1 && !named && <p>No other saves yet.</p>}
          {choices}
        </>}
        {!!manageable.length && <details>
          <summary>{dmList?'Rename or archive':'Manage campaigns & archives'}</summary>
          {!dmList && <p>Switch to another game before editing the active one. Original campaign is protected.</p>}
          {manageable.map(s=><button key={s.id} className="btn" onClick={()=>{select(s);setEdit(s.archived?'':s.name);show('manage');}}>
            Manage {s.name} · {s.local?'Device':'Shared'}{s.deleted?' · Trash':s.archived?' · Archived':''}</button>)}
        </details>}
        {cloud==='loading' && <p>Checking shared campaigns…</p>}
        {cloud==='blocked' && <p>Additional shared slots are unavailable. Check access and campaign rules. The original game still uses its existing paths.</p>}
      </>:page==='delete'?<>
        <h3>{selected.name}</h3>
        <p>{selected.local?'This device':'Shared'} · {cores[selected.core]}</p>
        {confirmation}
        <button className="btn" disabled={busy} onClick={()=>show('list')}>Cancel</button>
      </>:page==='invite'?<><Invite/><button className="btn" onClick={()=>show('list')}>Back</button></>:page==='manage'?<>
        <h3>{selected.name}</h3>
        {!selected.local && <p>Changes apply to all enrolled phones. Shared games moved to Trash can be restored here.</p>}
        {selected.archived?<><button className="btn" onClick={()=>manage('restore')}>Restore campaign</button>
          {!selected.deleted && confirmation}
        </>:<>
          <label>New name<input value={edit} maxLength={48} onChange={e=>setEdit(e.target.value)}/></label>
          <button className="btn" disabled={!edit.trim()||edit.trim()===selected.name} onClick={()=>manage('rename')}>Rename</button>
          <button className="btn" onClick={()=>manage('archive')}>Archive campaign</button>
        </>}
        <button className="btn" onClick={()=>show('list')}>Back</button>
      </>:<form onSubmit={submit}>
        <label>Campaign name<input required maxLength={48} value={form.name} placeholder="e.g. Sunday Samurai" onChange={e=>change({name:e.target.value})}/></label>
        {page==='new'?<>
          <label>Game type<select value={form.oneShot?'oneShot':'campaign'} onChange={e=>change({oneShot:e.target.value==='oneShot'})}>
            <option value="campaign">Campaign</option>
            <option value="oneShot">One Shot</option>
          </select></label>
          {form.oneShot && <p>Starts with One Shot selected for your first Adventure. Use special Loot and Scavenge decks and buy temporary Bonus Upgrades.</p>}
          <label>Core set<select value={form.core} onChange={e=>change({core:e.target.value})}>
            {Object.entries(cores).map(([id,label])=><option value={id} key={id}>{label}</option>)}
          </select></label>
          <div className={'slot-art '+form.core}>
            <b>{cores[form.core]}</b>
            <small>{form.core==='fortress'?'Feudal Japan · Fortress decks':form.core==='spanish'?'Conquistadors · Spanish Fort decks':form.core==='norse'?'Vikings · Norse decks':'Mines · Western decks'}</small>
          </div>
          {!['fortress','spanish','norse'].includes(form.core) && <p>Western sets share the Mines decks. Your core heroes are listed first. Expansions stay available.</p>}
          <details>
            <summary>Expansions · {form.excluded.length?form.excluded.length+' excluded':'All included'}</summary>
            <p>Keep at least one OtherWorld per setting for random draws. Choose World cards, their Artifact draws and optional mission packs. Cards without a printed source stay available. These choices are fixed for this campaign.</p>
            <button type="button" className="btn" onClick={()=>change({excluded:[]})}>Include all</button>
            <h3>Worlds</h3>
            {WORLD_CARDS.filter(c=>!['Mines','Forbidden Fortress','Spanish Fort','Norse Lands','Hexcrawl'].includes(c.name)).map(c=>source(c.name,c.name))}
            <details><summary>Mission packs</summary>
              {[...new Set(MISSIONS.map(m=>m.pack))].sort().filter(p=>!WORLD_CARDS.some(c=>c.name===p)&&!p.startsWith('Forbidden Fortress')).map(p=>source('pack:'+p,p))}
            </details>
          </details>
          <label>Save location<select value={form.local?'device':'cloud'} onChange={e=>{picked.current=true;change({local:e.target.value==='device'});}}>
            <option value="device">This device only</option>
            {cloud==='ready' && <option value="cloud">Shared with all enrolled phones</option>}
          </select></label>
          <p>{form.local?'A separate game in this browser. Clearing its storage removes local games.':'You get a QR code for the players when it opens.'}</p>
          <label>Starting dice mode<select value={form.dice} onChange={e=>change({dice:e.target.value})}>
            <option value="auto">Automatic</option><option value="manual">Manual</option>
          </select></label>
          <label>Condition charts<select value={form.conditionCharts} onChange={e=>change({conditionCharts:e.target.value})}>
            <option value="2d6">Printed · 2D6</option><option value="d66">Hexcrawl · D66</option>
          </select></label>
          {(!['fortress','spanish','norse'].includes(form.core) || form.crossThemes) && <ThreatDeckSetting deck={form.minesThreats} onChange={minesThreats=>change({minesThreats})}/>}
          {option('crossWorldHeroes','Allow heroes from both settings')}
          {option('crossThemes','Allow theme crossover')}
          {option('recordOnly','Player phones only keep records')}
          {option('playerCharts','Players roll their own condition charts')}
          <p>Start with an empty posse. Your current campaign stays saved.</p>
        </>:page==='restore'?<p>Recover {incoming.name} as a separate device save. Your current game stays open.</p>:<p>Save a separate playable copy on this device, including the roster, map, combat and Town. Copies autosave when played. Open forms and unrolled manual hits are excluded.</p>}
        <button type="submit" className="btn btn-primary" disabled={busy||blocked||!form.name.trim()||page==='copy'&&!canCopy}>
          {busy?'Saving…':page==='restore'?'Recover as copy':page==='copy'?'Save copy':'Create campaign'}</button>
        <button type="button" className="btn" disabled={busy} onClick={()=>show('list')}>Back</button>
      </form>}
      {blocked && <p role="status">Waiting for pending saves…</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </HeroSheet>;
}

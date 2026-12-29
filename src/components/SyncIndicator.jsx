import React,{useEffect,useState,useSyncExternalStore} from 'react';
import HeroSheet from './HeroSheet';
import {pendingCount,subscribe,syncLabel} from '../utils/saveStatus';

export default function SyncIndicator({roster,track,battle,mode,saveError,battleError}) {
  const [online,setOnline]=useState(()=>navigator.onLine!==false);
  const [open,setOpen]=useState(false);
  const count=useSyncExternalStore(subscribe,pendingCount,pendingCount);
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine!==false);
    window.addEventListener('online',update);
    window.addEventListener('offline',update);
    update();
    return ()=>{
      window.removeEventListener('online',update);
      window.removeEventListener('offline',update);
    };
  },[]);
  const local=mode==='local';
  const rows={
    Heroes:saveError?'Check sync':roster,
    Adventure:track,
    Battlefield:mode==='blocked' || battleError?'Check sync':battle
  };
  const statuses=Object.values(rows);
  const label=syncLabel(statuses,online,local,count);
  const saving=count>0 || statuses.includes('Saving') || statuses.includes('Unsynced');
  const warning=!['Live','Local','Saving','Connecting'].includes(label);
  const message=local ? 'This game is saved on this device only.' :
    !online ? 'This device is offline. Pause play until the connection returns.' :
    label==='Live' ? 'Heroes, adventure and battlefield are connected.' :
    label==='Check sync' ? 'Check the affected screen and confirm the latest state before retrying.' :
    'Waiting for confirmation from the server.';
  return <>
    <button className="sync-status" data-sync={label} data-warning={warning}
      aria-label={'Sync details · '+label} onClick={()=>setOpen(true)}>
      <span aria-live="polite">{warning?'⚠ ':''}{label}{warning && saving && label!=='Unsynced'?' · Pending':''}</span>
    </button>
    {open && <HeroSheet title="Sync details" close={()=>setOpen(false)}>
      <p>{message}</p>
      {saving && <p className="font-bold">Changes pending. Keep this page open until saving finishes.</p>}
      {!local && Object.entries(rows).map(([name,value])=><p key={name}><b>{name}</b> · {online?value:'Offline'}</p>)}
      {saveError && <p>{saveError}</p>}
      {battleError && <p>{battleError}</p>}
    </HeroSheet>}
  </>;
}

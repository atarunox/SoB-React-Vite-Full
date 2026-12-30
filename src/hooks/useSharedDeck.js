import {useEffect,useRef,useState} from 'react';
import {onSnapshot,runTransaction} from 'firebase/firestore';
import {db,doc,localMode} from '../firebase/campaignDb';
import {named} from '../utils/campaignStorage';
import {trackTransaction} from '../utils/saveStatus';

// New shared slots only. Never publish a legacy game's private hand on upgrade.
const shared=named&&!localMode;
const read=snap=>snap.exists()?{rev:snap.data().rev,value:JSON.parse(snap.data().state)}:null;
export function useSharedDeck(id,initial,apply,merge){
  const [warning,warn]=useState('');
  const [ready,setReady]=useState(!shared);
  const receive=useRef(apply);
  receive.current=apply;
  const sync=useRef({latest:null,pending:0,queue:Promise.resolve()}).current;
  const accept=data=>{
    if(data && data.rev>(sync.latest?.rev||0))sync.latest=data;
    if(!sync.pending && sync.latest)receive.current(sync.latest.value);
  };
  useEffect(()=>{
    if(!shared)return;
    const ref=doc(db,'gameState',id);
    let gone=false;
    const timeout=setTimeout(()=>{if(!gone&&!sync.latest)warn('Still waiting for shared cards. Check the connection.');},12000);
    function fail(){if(!gone)warn('Cannot sync campaign decks. Check access and reload before drawing.');}
    const stop=onSnapshot(ref,{includeMetadataChanges:true},snap=>{
      if(gone||snap.metadata?.hasPendingWrites||snap.metadata?.fromCache)return;
      try{
        const data=read(snap);
        if(data){if(!sync.latest)warn('');accept(data);setReady(true);}
        else if(!sync.latest)trackTransaction(runTransaction,db,async tx=>{
          const saved=read(await tx.get(ref));
          if(saved)return saved;
          tx.set(ref,{rev:1,state:JSON.stringify(initial)});
          return {rev:1,value:initial};
        }).then(row=>{if(!gone){accept(row);setReady(true);}}).catch(fail);
      }catch{fail();}
    },fail);
    return ()=>{gone=true;clearTimeout(timeout);stop();};
  },[id]);
  function save(before,after){
    if(!shared || !ready)return;
    const ref=doc(db,'gameState',id);
    sync.pending++;
    const prior=sync.queue;
    sync.queue=trackTransaction(async()=>{
      await prior;
      try{
        const next=await runTransaction(db,async tx=>{
          const current=read(await tx.get(ref));
          if(!current)throw Error('Missing shared deck. Reload before drawing.');
          const value=merge(current.value,before,after);
          const rev=current.rev+1;
          tx.set(ref,{rev,state:JSON.stringify(value)});
          return {value,rev};
        });
        accept(next);
      }catch(err){warn(err.code?'Deck sync failed. Review the latest cards before continuing.':err.message);}
      finally{sync.pending--;if(!sync.pending)accept(sync.latest);}
    });
  }
  return {save,ready,warning,clear:()=>warn('')};
}

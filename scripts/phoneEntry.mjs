import {campaign,campaignStorage} from '../src/utils/campaignStorage.js';
import {doc as gameDoc, collection as gameCollection} from '../src/firebase/campaignDb.js';
import {db,localMode} from '../src/firebase/firebaseConfig';
import {doc,collection,onSnapshot} from 'firebase/firestore';
const room=__PLAYTEST_ROOM__;
const key='sob:trialRoom';
const root=document.getElementById('root');
if (localMode || doc(db,'shared','world').path!=='playtests/'+room+'/shared/world' ||
    collection(db,'heroes').path!=='playtests/'+room+'/heroes') throw Error('Trial isolation failed');
if (localStorage.length && localStorage.getItem(key)!==room) {
  root.textContent='This browser already has a different save. Open a fresh private window for the test.';
} else {
  localStorage.setItem(key,room);
  const role=new URLSearchParams(location.search).get('role');
  if (role==='DM' || role==='Player') {
    localStorage.setItem('sob:deviceMode',role);
    history.replaceState(null,'','/');
  }
  const badge=document.createElement('div');
  badge.style.cssText='background:#5b2616;color:white;font:bold 14px/24px system-ui;text-align:center';
  document.body.prepend(badge);
  const css=document.createElement('style');
  css.textContent='.tracker {height:calc(100dvh - 24px)!important} #root>div {min-height:0}';
  document.head.append(css);
  const status=['Connecting','Connecting','Connecting'];
  let started=false;
  function render(){
    const state=status.includes('Blocked')?'Access blocked':status.find(s=>s!=='Live') || 'Live';
    badge.textContent='TEST '+room.slice(0,6)+' · Firebase · '+state;
    badge.style.background=state==='Live'?'#285037':'#862419';
    if(!started && state==='Live'){
      started=true;
      import('../src/main.jsx');
    }
  }
  if(campaign.local){
    badge.textContent='TEST '+room.slice(0,6)+' · This device only';
    import('../src/main.jsx');
  }else{
    render();
    const refs=[gameCollection(db,'heroes'),gameDoc(db,'gameState','battlefield'),gameDoc(db,'gameState','adventure')];
    refs.forEach((ref,i)=>{
      onSnapshot(ref,{includeMetadataChanges:true},snap=>{
        // Seed only the isolated trial cache before mounting providers. A
        // previous session's adventure must not win the first snapshot race.
        if(i===2 && !started && !snap.metadata.fromCache){
          if(snap.exists()) campaignStorage.setItem('sob_adventure_state',JSON.stringify(snap.data()));
          else campaignStorage.removeItem('sob_adventure_state');
        }
        status[i]=snap.metadata.fromCache?'Waiting for server':snap.metadata.hasPendingWrites?'Saving':'Live';
        render();
      },()=>{status[i]='Blocked';render()});
    });
  }
}

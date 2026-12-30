import {collection,doc,getDocs,runTransaction} from 'firebase/firestore';
import {db,localMode} from '../firebase/firebaseConfig';
import {activeKey,campaign,campaignStorage,original,prefixFor,slotKey,validSlot} from './campaignStorage';
import {ROSTER,TRACK} from './saveHistory.mjs';
import {themeOf,FORTRESS} from './themes';
import {PRINTED_TRACK} from './depthTrack';
import {pendingCount} from './saveStatus';

export const cores={
  fortress:'Forbidden Fortress',city:'City of the Ancients',swamps:'Swamps of Death',western:'Combined Western'
};
export const originalSlot={...original,local:localMode};
export function localSlots(){
  return Object.keys(localStorage).filter(k=>k.startsWith(slotKey(''))).flatMap(key=>{
    try {
      const slot=JSON.parse(localStorage.getItem(key));
      return validSlot(slot) && slot.local && key===slotKey(slot.id)?[slot]:[];
    } catch {return [];}
  });
}
export async function sharedSlots(){
  if(localMode)return [];
  const result=await getDocs(collection(db,'campaigns'));
  return result.docs.map(d=>({...d.data(),id:d.id,local:false})).filter(validSlot);
}
function makeSlot(name,core,local){
  name=name.trim();
  if(!name || name.length>48)throw Error('Enter a campaign name up to 48 characters.');
  const uid=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
  return {id:(local?'local-':'shared-')+uid,name,local,core,createdAt:Date.now()};
}
function writeSlot(slot,values){
  // Publish the index entry last. A quota failure cannot replace an existing save.
  const keys=[];
  try{
    for(const [key,value] of Object.entries(values)){
      const path=prefixFor(slot.id)+key;
      localStorage.setItem(path,value);
      keys.push(path);
    }
    localStorage.setItem(slotKey(slot.id),JSON.stringify(slot));
  } catch {
    for(const key of keys) localStorage.removeItem(key);
    throw Error('Not enough device storage. Your current campaign is unchanged.');
  }
}
export async function startCampaign({name,core,local,crossThemes,crossWorldHeroes,recordOnly,playerCharts,conditionCharts,dice}){
  const slot=makeSlot(name,core,local);
  const fortress=core==='fortress';
  const world=fortress?'Forbidden Fortress':'Mines';
  const track={...PRINTED_TRACK,depth:0,turn:1,darkness:PRINTED_TRACK.trackLength,active:false,
    heroWorld:fortress?'Forbidden Fortress':'Western',crossThemes,crossWorldHeroes,recordOnly,playerCharts,conditionCharts};
  slot.dice=dice;
  if(local){
    writeSlot(slot,{[TRACK]:JSON.stringify(track),sob_world:world,[ROSTER]:'[]',sob_rollMode:dice});
  }else{
    if(localMode)throw Error('Shared games need Firebase.');
    await runTransaction(db,async tx=>{
      const ref=doc(db,'campaigns',slot.id);
      if((await tx.get(ref)).exists())throw Error('Please retry with a new campaign.');
      tx.set(ref,slot);
      tx.set(doc(db,'campaigns',slot.id,'shared','world'),{name:world});
      tx.set(doc(db,'campaigns',slot.id,'gameState','adventure'),track);
    });
  }
  return slot;
}
const copyKeys=['sob_combat_state_v4','sob_town_state_v3','activeHeroId','sob_last_arrival',
  'sob:hexcrawlState','sob:posseBuffs','sob:posseItems','sob:treasurePool','sob_card_icons_v1',
  'activeModifiers','sob:houseRules','dm_auto_loot','sob_rollMode','dm_campaigns','sob:drawPiles'];
export function saveCopy(name,{posse,state,world,field}){
  const slot=makeSlot(name,campaign.core || (themeOf(world)===FORTRESS?'fortress':'western'),true);
  const values={[TRACK]:JSON.stringify(state),[ROSTER]:JSON.stringify(posse),sob_world:world,sob_field_v1:JSON.stringify(field)};
  for(const key of [...copyKeys,...campaignStorage.keys().filter(k=>k.startsWith('sob_mapDrawerState_'))]){
    const value=campaignStorage.getItem(key);
    if(value!==null)values[key]=value;
  }
  writeSlot(slot,values);
  return slot;
}
export function switchCampaign(slot){
  if(pendingCount())throw Error('A save is still in progress. Try again when it finishes.');
  if(slot.id===original.id)localStorage.removeItem(activeKey);
  else {
    if(!validSlot(slot))throw Error('Invalid campaign.');
    const key=prefixFor(slot.id)+'sob_rollMode';
    if(!localStorage.getItem(key))localStorage.setItem(key,slot.dice==='manual'?'manual':'auto');
    localStorage.setItem(activeKey,JSON.stringify(slot));
  }
  window.location.reload();
}

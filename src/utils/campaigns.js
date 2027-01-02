import {collection,doc,onSnapshot,runTransaction} from 'firebase/firestore';
import {db,localMode} from '../firebase/firebaseConfig';
import {activeKey,campaign,campaignStorage,original,prefixFor,slotKey,validSlot} from './campaignStorage';
import {ROSTER,TRACK,validSave} from './saveHistory.mjs';
import {themeOf,FORTRESS} from './themes';
import {PRINTED_TRACK} from './depthTrack';
import {pendingCount} from './saveStatus';

export const cores={
  fortress:'Forbidden Fortress',spanish:'Spanish Fort',norse:'Norse Lands',city:'City of the Ancients',swamps:'Swamps of Death',western:'Combined Western'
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
export function watchSharedSlots(receive, onError){
  return onSnapshot(collection(db,'campaigns'), result=>{
    receive(result.docs.map(d=>({...d.data(),id:d.id,local:false})).filter(validSlot));
  },onError);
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
export async function startCampaign({name,core,local,oneShot=false,minesThreats=null,crossThemes,crossWorldHeroes,recordOnly,playerCharts,conditionCharts,dice,excluded=[]}){
  const slot=makeSlot(name,core,local);
  const fortress=core==='fortress';
  const world=fortress?'Forbidden Fortress':core==='spanish'?'Spanish Fort':core==='norse'?'Norse Lands':'Mines';
  const track={...PRINTED_TRACK,depth:0,turn:1,darkness:PRINTED_TRACK.trackLength,active:false,
    ...(oneShot ? { startOneShot:true } : {}),
    minesThreats,heroWorld:fortress?'Forbidden Fortress':'Western',crossThemes,crossWorldHeroes,recordOnly,playerCharts,conditionCharts};
  slot.dice=dice;
  slot.excluded=excluded;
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
export function snapshot({posse,state,world,field}){
  const values={[TRACK]:JSON.stringify(state),[ROSTER]:JSON.stringify(posse),sob_world:world,sob_field_v1:JSON.stringify(field)};
  for(const key of [...copyKeys,...campaignStorage.keys().filter(k=>k.startsWith('sob_mapDrawerState_'))]){
    const value=campaignStorage.getItem(key);
    if(value!==null)values[key]=value;
  }
  return {format:'sob-campaign',version:1,time:Date.now(),name:campaign.name,excluded:campaign.excluded||[],
    core:campaign.core || ({[FORTRESS]:'fortress','Spanish Fort':'spanish','Norse Lands':'norse'}[themeOf(world)]||'western'),values};
}
export function checkedBackup(data){
  const bad=()=>{throw Error('Invalid or unsupported campaign backup. No save was changed.');};
  if(data?.format!=='sob-campaign'||data.version!==1||!Object.hasOwn(cores,data.core)||!data.values||typeof data.name!=='string')bad();
  if(data.excluded!==undefined&&(!Array.isArray(data.excluded)||data.excluded.some(x=>typeof x!=='string')))bad();
  const allowed=[...copyKeys,TRACK,ROSTER,'sob_world','sob_field_v1'];
  for(const [key,value] of Object.entries(data.values)){
    if(typeof value!=='string'||!allowed.includes(key)&&!key.startsWith('sob_mapDrawerState_'))bad();
    if(value.startsWith('{')||value.startsWith('['))JSON.parse(value);
  }
  const v=data.values, heroes=JSON.parse(v[ROSTER]), track=JSON.parse(v[TRACK]),field=JSON.parse(v.sob_field_v1);
  const hand=JSON.parse(v.sob_combat_state_v4||'{}');
  for(const key of ['dmHand','darknessDeck','darknessHeld','darknessQueue','darknessActive','growingDreadDeck','growingDreadHand','growingDreadActive']){
    if(hand[key]!==undefined&&!Array.isArray(hand[key]))bad();
  }
  // Nested cards are serialized again inside the track. Validate before
  // publishing the slot so opening Explore can't strand a recovered game.
  const object = v => !!v && typeof v==='object' && !Array.isArray(v);
  const card = raw => { if (raw!=null && (typeof raw!=='string' || !object(JSON.parse(raw)))) bad(); };
  const m=track?.mission;
  if(m){
    if(!Array.isArray(m.tiles)||!m.tiles.every(object)||!Array.isArray(m.encounters)||!m.encounters.every(object))bad();
    for(const e of m.encounters)card(e.activeCard);
    if(m.pending){
      if(!object(m.pending)||!Array.isArray(m.pending.also ?? [])||!Array.isArray(m.pending.rolls ?? []))bad();
      card(m.pending.card);
      for(const e of m.pending.also || []){if(!object(e))bad();card(e.card);}
    }
  }
  if(!object(hand) || !object(field) || !object(field.turn) || !object(field.healed ?? {}))bad();
  if(!validSave(ROSTER,heroes)||!validSave(TRACK,track)||!v.sob_world?.trim()||
    !Array.isArray(field?.groups)||!Array.isArray(field.loot)||!Array.isArray(field.turn?.done)||
    !field.groups.every(object)||!field.loot.every(object)||
    new Set(heroes.map(h=>h.id||h.localId)).size!==heroes.length ||
    heroes.some(h=>typeof (h.id||h.localId)!=='string'||typeof h.name!=='string'))bad();
  return data;
}
export function importCopy(name,data){
  const {core,values}=checkedBackup(data);
  const slot=makeSlot(name,core,true);
  slot.excluded=data.excluded||[];
  writeSlot(slot,values);
  return slot;
}
export const saveCopy=(name,game)=>importCopy(name,snapshot(game));
export const autoKey='sob:automaticBackup';
export function storageBytes(){
  return Object.keys(localStorage).reduce((total,k)=>total+2*(k.length+localStorage.getItem(k).length),0);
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

export async function manageSlot(slot,action,name){
  if(!validSlot(slot)||slot.id===campaign.id)throw Error('Switch away from this campaign first.');
  const check=current=>{
    if(!current || current.name!==slot.name || current.archived!==slot.archived || current.deleted!==slot.deleted)
      throw Error('Campaign changed. Reopen Campaigns to refresh.');
    if(action==='rename' && name.trim() && name.length<=48)return {name:name.trim()};
    if(action==='archive')return {archived:true};
    if(action==='restore')return {archived:false,deleted:false};
    // Shared Trash is one transaction, including when deleting directly from the DM list.
    if(action==='delete' && !current.deleted && name===slot.name)return {archived:true,deleted:true};
    throw Error('Check the campaign name and try again.');
  };
  if(slot.local){
    const key=slotKey(slot.id);
    const current=JSON.parse(localStorage.getItem(key));
    const patch=check(current);
    if(patch.deleted){
      if(JSON.parse(localStorage.getItem(activeKey))?.id===slot.id)throw Error('This campaign is open.');
      const prefix=prefixFor(slot.id);
      for(const k of Object.keys(localStorage))if(k.startsWith(prefix))localStorage.removeItem(k);
      localStorage.removeItem(key);
    }else localStorage.setItem(key,JSON.stringify({...current,...patch}));
  }else{
    if(localMode)throw Error('Shared games need Firebase.');
    const ref=doc(db,'campaigns',slot.id);
    await runTransaction(db,async tx=>tx.update(ref,check((await tx.get(ref)).data())));
  }
}

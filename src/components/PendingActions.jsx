import React,{useState} from 'react';
import HeroSheet from './HeroSheet';
import {victory} from '../utils/battle.mjs';
import {isDead,owedRolls} from '../utils/heroConditions';
import {ballots,promptOf,recordOnly,tally} from '../utils/encounterVote';
import {holdDue} from '../utils/holdDue';
import {encounterKey} from '../utils/encounterReceipts.mjs';

const idOf=h=>h.id || h.localId;

// Count tasks, not individual dice. Only the DM sees other heroes' chart debts.
export default function PendingActions({dm,active,hero,state,field,heldHits,go}) {
  const [open,setOpen]=useState(false);
  const items=[];
  const add=(label,target)=>items.push({label,target});
  const mine=hero && idOf(hero);
  const p=state.active && state.mission?.pending;
  const ids=active.filter(h=>!isDead(h)).map(idOf);
  if (p?.card && !p.rolls?.length && !field.encounterJournal?.[encounterKey(state.mission)]?.applied) {
    const prompt=promptOf(state);
    if (prompt && (prompt.choices.length || (ids.length>1 && prompt.who==='one'))) {
      const missing=ids.length-tally(state,prompt,ids).cast;
      if (dm && missing>0) add('Encounter votes remaining · '+missing,'encounters');
      if (!dm && !recordOnly(state) && ids.includes(mine) && ballots(state,prompt)[mine]==null)
        add('Vote on encounter','vote');
    }
  }
  for (const h of dm ? active : hero ? [hero] : []) {
    const id=idOf(h);
    const prefix=dm ? h.name+' · ' : '';
    const incoming=heldHits.filter(hit=>hit.heroId===id).length;
    if (incoming && !dm) add('Defend · '+incoming+' pending','Stats');
    const hits=field.attacks?.[id]?.hits?.length;
    if (hits) add(prefix+'Assign hits · '+hits,dm?'battle':'Stats');
    const owed=owedRolls(h);
    if (owed.length) add(prefix+'Chart rolls owed · '+owed.length,dm?'charts':'Conditions');
  }
  if (dm && holdDue(state,field)) add('New turn · Hold Back the Darkness','map');
  if (dm && victory(field.groups) && !field.rewards) add('Review fight rewards','results');
  const loot=field.loot.filter(c=>!c.claimedBy).length;
  if (loot) add('Unclaimed loot · '+loot,dm?'loot':null);
  return <>
    {!!items.length && <button className="pending-count" aria-label={'Pending actions · '+items.length} onClick={()=>setOpen(true)}>! {items.length}</button>}
    {open && <HeroSheet title="Pending actions" close={()=>setOpen(false)}>
      {!items.length && <p>All caught up.</p>}
      {items.map(({label,target},i)=>target ?
        <button key={i} className="btn task-link" onClick={()=>{setOpen(false);go(target);}}>{label} →</button> :
        <p key={i}>{label} · The DM distributes it in Rewards.</p>)}
    </HeroSheet>}
  </>;
}

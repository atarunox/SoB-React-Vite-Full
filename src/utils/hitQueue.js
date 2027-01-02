import {getAttackOptions,applyChoices} from './attackOptions.js';
import {survivors,changeFigure} from './battle.mjs';

// Freeze the attack profile at roll time. Each target keeps its own damage
// modifiers, while costs, extra shots and usage limits are paid just once.
export function queueAttack(hero,groups,option,picks,result,help) {
  if (!result.hits.length) return null;
  const profiles=groups.filter(g=>survivors(g).length).map(group=>{
    const variant=getAttackOptions(hero,group,help).find(o=>o.id===option.id);
    if (!variant || variant.blocked) return null;
    const ready=applyChoices(variant,picks);
    return {groupId:group.id,option:{
      id:option.id,type:option.type,label:option.label,parts:ready.parts,
      targetDefense:ready.targetDefense,choices:variant.choices.filter(c=>c.perHit),
      notes:ready.notes,warnings:ready.warnings,cost:{},limit:null,free:false,
    }};
  }).filter(Boolean);
  return {label:option.label,type:option.type,hits:result.hits,profiles,log:result.log,spent:[]};
}

export function saveRoll(field,id,attack) {
  if (field.attacks?.[id] || field.rewards) throw Error('Review the current attack.');
  return {...field,attacks:{...field.attacks,[id]:attack}};
}

/** The hits it took to bring the target down. Any left over can go to another Enemy. */
export function usedHits(dealt,hp) {
  let left=hp;
  return dealt.filter(h=>{ const use=left>0; left-=h.wounds; return use; }).map(h=>h.id);
}

// hitId is one id, or the list of hits rolled together.
export function applyHit(field,id,hitId,groupId,index,result,spent) {
  const queue=field.attacks?.[id];
  const ids=[].concat(hitId);
  const group=field.groups.find(g=>g.id===groupId);
  if (field.rewards || !ids.length || !ids.every(i=>queue?.hits.some(h=>h.id===i)) ||
      !survivors(group).some(f=>f.index===index && f.hp)) throw Error('Review the current attack.');
  const groups=field.groups.map(g=>g.id===groupId ? changeFigure(g,index,result.totalWounds,undefined,id) : g);
  const hits=queue.hits.filter(h=>!ids.includes(h.id));
  const next=hits.length && groups.some(g=>survivors(g).length) ?
    {...queue,hits,spent:[...queue.spent,...spent],log:result.log} : null;
  return {...field,groups,attacks:{...field.attacks,[id]:next}};
}

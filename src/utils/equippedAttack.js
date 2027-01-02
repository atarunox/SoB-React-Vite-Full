import {withVitals} from './heroVitals.js';
import {applyChoices} from './attackOptions.js';
import {heroPool} from './heroPools.js';
import {defensesFor} from './enemyDefense.js';
import {MAX_ATTACK_DICE, getDamageReduction, getEndurance,
  parsePlusTarget, resolveCorruptionHits} from './combatResolution.js';

export function scopesFor(field,adventure) {
  const mission = adventure?.active && adventure.mission?.id || 'table';
  const fight = field?.groups?.length ? field.fightId || 'legacy' : 'table';
  return {adventure:mission, fight:mission+'/'+fight, turn:mission+'/'+fight+'/'+(field?.turn?.round || 1)};
}

export function currentUses(hero,scopes) {
  return (hero?.attackUses || []).filter(use=>use.scope===scopes[use.limit] ||
    (use.limit==='turn' && use.scope?.startsWith(scopes.turn+'/')));
}

const freeUse={id:'free-attack',limit:'turn'};
function useId(item) {
  const weapon=item.parts?.[0]?.weaponId;
  return weapon ? 'weapon:'+weapon : item.id;
}
export function usedLimit(item,uses) {
  if (item.limit && uses.some(u=>u.id===useId(item) && u.limit===item.limit)) return item.limit;
  if (item.free && uses.some(u=>u.id===freeUse.id)) return 'turn';
}
export function limited(item,uses) {
  return !!usedLimit(item,uses);
}

const resources = {grit:'currentGrit',darkStone:'darkStone',fury:'currentFury',ki:'currentKi',mana:'currentMana',favor:'currentFavor',honor:'currentHonor',strike:'currentStrike',rage:'currentRage',ambition:'currentAmbition'};
export function costText(cost) {
  const labels={grit:'Grit',darkStone:'Dark Stone',fury:'Fury',ki:'Ki',mana:'Mana',favor:'Favor',honor:'Honor',strike:'Strike',rage:'Rage',ambition:'Ambition',corruptionHits:'Corruption hits',wounds:'Wounds'};
  return Object.entries(cost).map(([key,n])=>n+' '+labels[key]).join(' · ');
}
function balance(hero,key) {
  // Mana and Honor are full until some is spent.
  const pool={mana:'Mana',honor:'Honor'}[key];
  if (pool) return heroPool(hero)?.name===pool ? heroPool(hero).value : 0;
  return Number(hero[resources[key]] ?? hero[key]) || 0;
}
export function unavailable(option,hero,uses,picks={}) {
  if (option.blocked) return option.blocked;
  if (option.parts.some(p=>!p.toHit && p.dice)) return 'Missing To Hit. Use Manual entry.';
  const spent=[option,...option.choices.filter(c=>picks[c.id])].find(i=>limited(i,uses));
  if (spent) return 'Already used this '+usedLimit(spent,uses)+'.';
  for (const key of Object.keys(resources)) {
    if (option.cost[key]>balance(hero,key)) return 'Requires '+costText({[key]:option.cost[key]})+' ('+balance(hero,key)+' available).';
  }
}

// Resolve against a snapshot. Only the caller commits, after all rolls and choices succeed.
export async function equippedAttack({option,picks,scopes,hero,enemy,ui,getStat,heroId,updateHero,rollOnly=false,assignedHit}) {
  const ready=applyChoices(option,picks);
  const uses=currentUses(hero,scopes);
  const reason=unavailable(ready,hero,uses,picks);
  if (reason) throw Error(reason);
  const log=[], hits=[], paid={...picks};
  const abilities=enemy.abilities || [];
  const rules=rollOnly ? {} : await defensesFor(enemy,ready.type,ui);
  const {immune,cover}=rules;
  const cap=rules.endurance ?? getEndurance(abilities);
  const reduction=rules.damageReduction ?? getDamageReduction(abilities);
  const defense=Math.max(0,(Number(enemy.defense)||0)+ready.targetDefense);
  const armor=parsePlusTarget(enemy.armor ?? rules.armor);
  let grit=balance(hero,'grit')-(ready.cost.grit || 0);
  const startingGrit=grit;
  async function reroll(label,dice) {
    if (!ui.gritDice || !dice.length || grit<1) return;
    const selected=await ui.gritDice(label,dice,grit);
    if (!selected?.length) return;
    for (const i of new Set(selected)) {
      const d=dice[i];
      d.value=await die(d.spec,d.label+' Grit reroll');
    }
    grit--;
    log.push(label+' · 1 Grit reroll → ['+dice.map(d=>d.value).join(', ')+']');
  }
  async function die(spec,label) {
    if (spec==='Peril') return ui.peril(label);
    return (await ui.roll(1,Number(String(spec).replace(/^D/,'')),label))[0];
  }
  // One saved hit, or several aimed at the same Enemy and rolled together.
  const assigned=assignedHit ? [].concat(assignedHit) : [];
  if (assignedHit) {
    for (const h of assigned) hits.push({...h,p:ready.parts[h.index],bonuses:[]});
  } else {
    for (const extra of ready.rollShots) {
      const n=await die(extra.die,extra.source+' extra shots');
      ready.parts[extra.part].dice+=n;
      log.push(extra.source+' added '+n+' shots.');
    }
    const parts=ready.parts;
    if (parts.reduce((n,p)=>n+p.dice,0)>MAX_ATTACK_DICE) {
      const first=parts[0],second=parts[1];
      const min=Math.max(0,MAX_ATTACK_DICE-(second?.dice || 0));
      const max=Math.min(MAX_ATTACK_DICE,first.dice);
      first.dice=second && min<max && ui.splitDice ? await ui.splitDice(first,second,min,max) : max;
      if (!Number.isInteger(first.dice) || first.dice<min || first.dice>max) throw Error('Invalid dice split');
      if (second) second.dice=MAX_ATTACK_DICE-first.dice;
      log.push('8 dice maximum · '+parts.map(p=>p.name+' '+p.dice).join(' / '));
    }
    const attackRolls=[];
    for (const [index,p] of parts.entries()) {
      if (!p.dice) continue;
      const rolls=await ui.roll(p.dice,p.hitDie,p.name+' to hit '+p.toHit+'+');
      log.push(p.name+' to hit ['+rolls.join(', ')+'] vs '+p.toHit+'+');
      for (const value of rolls) attackRolls.push({p,index,value,spec:p.hitDie,label:p.name+' '+p.toHit+'+'});
    }
    await reroll('To hit',attackRolls);
    for (const {p,index,value:r} of attackRolls) {
      const critical=p.canCrit && (r>=p.critOn || (r===1 && p.critOnOnes));
      if (r>=p.toHit || (critical && (!immune || p.ignoresTough))) hits.push({index,p,r,critical,bonuses:[]});
    }
    // Elemental Blast: each Hit counts as D3 Hits.
    for (const h of [...hits]) if (h.p.hitsEach) {
      const n=h.p.hitsEach==='2|3' ? h.r>=6 ? 3 : 2 : await die(h.p.hitsEach,h.p.name+' Hits');
      log.push(h.p.name+(h.p.hitsEach==='2|3' ? '' : ' '+h.p.hitsEach+' ['+n+']')+' · '+n+' Hits');
      hits.splice(hits.indexOf(h),1,...Array.from({length:n},()=>({...h,bonuses:[]})));
    }
  }
  if (cover && hits.length) {
    const saves=await ui.roll(hits.length,6,'Cover '+cover.target+'+ in hit order');
    log.push('Cover '+cover.target+'+ ['+saves.join(', ')+'] · '+saves.filter(r=>r>=cover.target).length+' hits blocked.');
    for (let i=hits.length-1;i>=0;i--) if (saves[i]>=cover.target) hits.splice(i,1);
  }
  // A selected one-hit effect is paid for only when it can be assigned.
  const choices=option.choices.filter(c=>c.perHit && picks[c.id]);
  for (const [i,bonus] of ready.oneHit.entries()) {
    const eligible=hits.filter(h=>bonus.parts.includes(h.index));
    if (!eligible.length) {
      delete paid[choices[i].id];
      log.push(bonus.source+' unused. No eligible hit.');
      continue;
    }
    const which=eligible.length===1 ? 0 : await ui.chooseHit(bonus.source,eligible.map(h=>h.p.name+' · rolled '+h.r));
    eligible[which].bonuses.push(bonus);
    log.push(bonus.source+' applied to hit '+(hits.indexOf(eligible[which])+1)+'.');
  }
  const {cost}=applyChoices(option,paid);
  const patch={};
  for (const [key,field] of Object.entries(resources)) {
    if (cost[key]) patch[field]=balance(hero,key)-cost[key];
  }
  if (grit!==startingGrit) patch.currentGrit=balance(hero,'grit')-(cost.grit || 0)-(startingGrit-grit);
  if (cost.wounds) {
    const n=cost.wounds==='D3+1' ? await die(3,'Wound cost')+1 : Number(cost.wounds);
    if (!Number.isFinite(n)) throw Error('Unknown wound cost');
    patch.currentHealth=Math.max(0,withVitals(hero).currentHealth-n);
    log.push('Took '+n+' wounds.');
  }
  if (costText(cost)) log.push('Cost · '+costText(cost));
  if (cost.corruptionHits) {
    const saves=await resolveCorruptionHits({ui,hero:{...hero,...patch},heroId,getStat,hits:cost.corruptionHits,
      updateHero:(_,values)=>Object.assign(patch,values)});
    log.push(...saves.log);
  }
  for (const c of option.choices) if (paid[c.id] && c.discards) {
    patch.gear=Object.fromEntries(Object.entries(hero.gear || {}).filter(([,i])=>i?.id!==c.discards));
    patch.inventory=(hero.inventory || []).filter(i=>i?.id!==c.discards);
    log.push(c.source+' discarded.');
  }
  const spent=[option,...option.choices.filter(c=>paid[c.id])].filter(c=>c.limit);
  if (option.free) spent.push(freeUse);
  if (spent.length) patch.attackUses=[...uses,...spent.map(item=>({id:useId(item),limit:item.limit,scope:scopes[item.limit]}))];

  if (rollOnly) {
    if (Object.keys(patch).length) updateHero(heroId,patch);
    log.push(hits.length+(hits.length===1?' hit.':' hits.'));
    return {log,hits:hits.map(({index,r,critical},id)=>({id,index,r,critical}))};
  }
  const damageGroups=[];
  grit=patch.currentGrit ?? balance(hero,'grit');
  const beforeDamage=grit;
  for (const [i,{id,p,r,critical,bonuses}] of hits.entries()) {
    const bypass=p.ignoresTough || bonuses.some(b=>b.ignoresTough);
    const crit=critical && (!immune || bypass);
    const ignore=p.ignoresDefense || bonuses.some(b=>b.ignoresDefense);
    const label=p.name+' hit '+(i+1)+(crit?' (critical)':'');
    const dice=[crit && p.critDamageDie || p.damageDie,...p.damageDice,...(crit?p.critDamageDice:[]),...bonuses.flatMap(b=>b.damageDice)];
    const diceRolled=[];
    for (const spec of dice) diceRolled.push({spec,label,value:await die(spec,label+' damage')});
    damageGroups.push({id,diceRolled,p,r,crit,ignore,bypass,bonuses,label});
  }
  await reroll('Damage',damageGroups.flatMap(g=>g.diceRolled));
  if (grit!==beforeDamage) patch.currentGrit=grit;
  let totalWounds=0;
  const byHit={};
  for (const {id,diceRolled,p,r,crit,ignore,bypass,bonuses,label} of damageGroups) {
    const rolls=diceRolled.map(d=>d.value);
    const floor=rules.critDefense==='half' ? Math.floor(defense/2) : rules.critDefense ?? 0;
    const applied=ignore ? 0 : crit ? Math.min(defense,floor) : defense;
    const damage=rolls.reduce((a,b)=>a+b,0)+p.damage+(crit?p.critDamage:0)+(r>=6?p.sixDamage:0)
      +bonuses.reduce((n,b)=>n+b.damage,0);
    let wounds=Math.max(0,damage-applied);
    if (wounds && reduction) wounds=Math.max(1,wounds-reduction);
    if (!bypass && cap!=null) wounds=Math.min(cap,wounds);
    log.push(label+' ['+rolls.join(', ')+'] = '+damage+' damage · '+(applied?'Defense '+applied:'no Defense')+' → '+wounds+' wounds.');
    async function save(target,name) {
      if (!wounds || !Number.isFinite(target)) return;
      const saves=await ui.roll(wounds,6,name+' '+target+'+');
      wounds-=saves.filter(n=>n>=target).length;
      log.push(name+' ['+saves.join(', ')+'] → '+wounds+' wounds left.');
    }
    if (!(crit && p.critIgnoresArmor) && !p.ignoresArmor && !bonuses.some(b=>b.ignoresArmor)) await save(armor,'Armor');
    totalWounds+=wounds;
    byHit[id]=wounds;
  }
  if (Object.keys(patch).length) updateHero(heroId,patch);
  log.push('Total wounds dealt: '+totalWounds);
  return {totalWounds,log,dealt:assigned.map(h=>({id:h.id,wounds:byHit[h.id] || 0})),spent:Object.keys(paid).filter(id=>paid[id])};
}

// Keep older callers on the same hit, save and damage path as equipped attacks.
export function resolveHeroAttack(args) {
  const {weapon,dicePool,offHand,conditionRules,critDamageDelta}=args;
  const type=weapon.type || 'melee';
  const parts=[weapon,offHand].filter(Boolean).map((w,i)=>({
    name:w.name || (i?'Off Hand':'Main Hand'),
    dice:Math.max(0,Math.floor(i ? w.dicePool ?? dicePool/2 : dicePool)),
    toHit:i ? Math.min(6,parsePlusTarget(w.toHit)+1) : parsePlusTarget(w.toHit),
    hitDie:w.hitDie || 6,damageDie:w.damageDie || 6,damage:Number(w.damage)||0,damageDice:[],
    critOn:w.critOn || 6,canCrit:!offHand && !conditionRules?.noCrit?.all && !conditionRules?.noCrit?.[type],
    critDamage:critDamageDelta ?? conditionRules?.critDamageDelta ?? 0,critDamageDice:[],sixDamage:0,
    ignoresDefense:w.ignoresDefense,ignoresArmor:w.ignoresArmor,why:[],
  }));
  return equippedAttack({hero:{},scopes:{},...args,picks:{},
    option:{type,parts,cost:{},choices:[],targetDefense:0}});
}

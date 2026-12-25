import {applyChoices} from './attackOptions.js';
import {MAX_ATTACK_DICE, getCover, getDamageReduction, getEndurance, isTough,
  parsePlusTarget, resolveCorruptionHits} from './combatResolution.js';

export function scopesFor(field,adventure) {
  const mission = adventure?.active && adventure.mission?.id || 'table';
  const fight = field?.groups?.length ? field.fightId || 'legacy' : 'table';
  return {adventure:mission, fight:mission+'/'+fight, turn:mission+'/'+fight+'/'+(field?.turn?.round || 1)+'/'+(field?.turn?.done?.length || 0)};
}

export function currentUses(hero,scopes) {
  return (hero?.attackUses || []).filter(use=>use.scope===scopes[use.limit]);
}

export function limited(item,uses) {
  return item.limit && uses.some(u=>u.id===item.id && u.limit===item.limit);
}

const resources = {grit:'currentGrit',darkStone:'darkStone',fury:'currentFury'};
export function costText(cost) {
  const labels={grit:'Grit',darkStone:'Dark Stone',fury:'Fury',corruptionHits:'Corruption hits',wounds:'Wounds'};
  return Object.entries(cost).map(([key,n])=>n+' '+labels[key]).join(' · ');
}
function balance(hero,key) {
  return Number(hero[resources[key]] ?? hero[key] ?? (key==='fury' ? hero.fury ?? hero.special ?? hero.stats?.Fury ?? hero.stats?.Special : 0)) || 0;
}
export function unavailable(option,hero,uses,picks={}) {
  if (option.blocked) return option.blocked;
  if (option.parts.some(p=>!p.toHit && p.dice)) return 'Missing To Hit. Use Manual entry.';
  const spent=[option,...option.choices.filter(c=>picks[c.id])].find(i=>limited(i,uses));
  if (spent) return 'Already used this '+spent.limit+'.';
  for (const key of Object.keys(resources)) {
    if (option.cost[key]>balance(hero,key)) return 'Requires '+costText({[key]:option.cost[key]})+' ('+balance(hero,key)+' available).';
  }
}

// Resolve against a snapshot. Only the caller commits, after all rolls and choices succeed.
export async function equippedAttack({option,picks,scopes,hero,enemy,ui,getStat,heroId,updateHero}) {
  const ready=applyChoices(option,picks);
  const uses=currentUses(hero,scopes);
  const reason=unavailable(ready,hero,uses,picks);
  if (reason) throw Error(reason);
  const log=[], hits=[], paid={...picks};
  const abilities=enemy.abilities || [];
  const tough=isTough(abilities);
  const ranged=ready.type==='ranged';
  const immune=ranged && abilities.some(a=>/immune to critical hits from ranged attacks/i.test(a));
  const cover=ranged && getCover(abilities.filter(a=>!/against explosives/i.test(a)));
  const cap=getEndurance(abilities), reduction=getDamageReduction(abilities);
  const defense=Math.max(0,Number(enemy.defense)+ready.targetDefense);
  const armor=parsePlusTarget(enemy.armor);
  async function die(spec,label) {
    if (spec==='Peril') return ui.peril(label);
    return (await ui.roll(1,Number(String(spec).replace(/^D/,'')),label))[0];
  }
  for (const extra of ready.rollShots) {
    const n=await die(extra.die,extra.source+' extra shots');
    ready.parts[extra.part].dice+=n;
    log.push(extra.source+' added '+n+' shots.');
  }
  for (const [index,p] of ready.parts.entries()) {
    if (!p.dice) continue;
    const count=Math.min(MAX_ATTACK_DICE,p.dice);
    if (count<p.dice) log.push(p.name+' capped at '+count+' dice.');
    const rolls=await ui.roll(count,p.hitDie,p.name+' to hit '+p.toHit+'+');
    log.push(p.name+' to hit ['+rolls.join(', ')+'] vs '+p.toHit+'+');
    for (const r of rolls) {
      const critical=p.canCrit && !immune && (r>=p.critOn || (r===1 && p.critOnOnes));
      if (r>=p.toHit || (critical && (!tough || p.ignoresTough))) hits.push({index,p,r,critical,bonuses:[]});
    }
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
  if (cost.wounds) {
    const n=cost.wounds==='D3+1' ? await die(3,'Wound cost')+1 : Number(cost.wounds);
    if (!Number.isFinite(n)) throw Error('Unknown wound cost');
    patch.currentHealth=Math.max(0,(hero.currentHealth ?? hero.maxHealth ?? 10)-n);
    log.push('Took '+n+' wounds.');
  }
  if (costText(cost)) log.push('Cost · '+costText(cost));
  if (cost.corruptionHits) {
    const saves=await resolveCorruptionHits({ui,hero:{...hero,...patch},heroId,getStat,hits:cost.corruptionHits,
      updateHero:(_,values)=>Object.assign(patch,values)});
    log.push(...saves.log);
  }
  const spent=[option,...option.choices.filter(c=>paid[c.id])].filter(c=>c.limit);
  if (spent.length) patch.attackUses=[...uses,...spent.map(({id,limit})=>({id,limit,scope:scopes[limit]}))];

  let totalWounds=0;
  for (const [i,{p,r,critical,bonuses}] of hits.entries()) {
    const bypass=p.ignoresTough || bonuses.some(b=>b.ignoresTough);
    const crit=critical && (!tough || bypass);
    const ignore=crit || p.ignoresDefense || bonuses.some(b=>b.ignoresDefense);
    const label=p.name+' hit '+(i+1)+(crit?' (critical)':'');
    const dice=[p.damageDie,...p.damageDice,...(crit?p.critDamageDice:[]),...bonuses.flatMap(b=>b.damageDice)];
    const rolls=[];
    for (const spec of dice) rolls.push(await die(spec,label+' damage'));
    const damage=rolls.reduce((a,b)=>a+b,0)+p.damage+(crit?p.critDamage:0)+(r>=6?p.sixDamage:0)
      +bonuses.reduce((n,b)=>n+b.damage,0);
    let wounds=Math.max(0,damage-(ignore?0:defense));
    if (wounds && reduction) wounds=Math.max(1,wounds-reduction);
    if (!bypass && cap!=null) wounds=Math.min(cap,wounds);
    log.push(label+' ['+rolls.join(', ')+'] = '+damage+' damage · '+(ignore?'ignores Defense':'Defense '+defense)+' → '+wounds+' wounds.');
    async function save(target,name) {
      if (!wounds || !Number.isFinite(target)) return;
      const saves=await ui.roll(wounds,6,name+' '+target+'+');
      wounds-=saves.filter(n=>n>=target).length;
      log.push(name+' ['+saves.join(', ')+'] → '+wounds+' wounds left.');
    }
    if (cover) await save(cover.target,'Cover');
    if (!p.ignoresArmor && !bonuses.some(b=>b.ignoresArmor)) await save(armor,'Armor');
    totalWounds+=wounds;
  }
  if (Object.keys(patch).length) updateHero(heroId,patch);
  log.push('Total wounds dealt: '+totalWounds);
  return {totalWounds,log};
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {getAttackOptions} from '../src/utils/attackOptions.js';
import {scopesFor,currentUses,equippedAttack} from '../src/utils/equippedAttack.js';

const field={groups:[{}],fightId:'fight1',turn:{round:1,done:[]}};
const mission={active:true,mission:{id:'first'}};
const scopes=scopesFor(field,mission);
const gun=id=>({id,name:id});
function fighter(main,extra={}) {
  return {id:'cowboy',currentGrit:2,currentHealth:8,stats:{Combat:1,'Ranged To-Hit':'4+','Melee To-Hit':'4+'},
    gear:{'Main Hand':gun(main)},...extra};
}
async function run(hero,id,rolls,{enemy={},select=[],chooseHit,peril,patch={},ui={}}={}) {
  const option=getAttackOptions(hero,enemy).find(o=>o.id===id);
  const picks=Object.fromEntries(select.map(i=>[option.choices[i].id,1]));
  const result=await equippedAttack({hero,heroId:hero.id,option,picks,scopes,enemy:{defense:0,...enemy},
    ui:{roll(n,s){
      const [sides,...values]=rolls.shift();
      assert.equal(s,sides);
      assert.equal(n,values.length);
      return values;
    },chooseHit,peril,...ui},getStat:()=>5,updateHero:(_,p)=>Object.assign(patch,p)});
  assert.equal(rolls.length,0);
  return {...result,patch};
}
test('dual guns roll separate dice and apply off-hand penalty once without critical hits',async()=>{
  const hero=fighter('pistol',{gear:{'Main Hand':gun('pistol'),'Off Hand':gun('sawed_off_shotgun')}});
  const result=await run(hero,'ranged:both',[[6,6,1],[8,5],[6,4],[8,7]],{enemy:{defense:3}});
  assert.equal(result.totalWounds,5);
});
test('pay Grit once for rolled bonus shots, with no payment on cancellation or insufficient Grit',async()=>{
  const hero=fighter('riders_rifle');
  const action='ranged:Main Hand';
  const result=await run(hero,action,[[3,2],[6,1,1,1,1]],{select:[0]});
  assert.equal(result.patch.currentGrit,1);
  const patch={};
  await assert.rejects(run({...hero,currentGrit:0},action,[],{select:[0],patch}),/Requires/);
  await assert.rejects(run(hero,action,[{[Symbol.iterator](){throw Error('cancel');}}],{select:[0],patch}),/cancel/);
  assert.deepEqual(patch,{});
});
test('a free dagger uses Peril, rolls Willpower and refreshes only in a new fight',async()=>{
  const hero=fighter('mine_phase_dagger');
  const id='melee:Main Hand';
  for (const save of [1,5]) {
    const result=await run(hero,id,[[6,4],[6,save]],{peril:()=>5,enemy:{defense:6}});
    assert.equal(result.totalWounds,5);
    assert.equal(result.patch.currentCorruption ?? 0,save===1?1:0);
    const spent={...hero,...result.patch};
    await assert.rejects(run(spent,id,[]),/Already used/);
    assert.equal(currentUses(spent,scopesFor({...field,turn:{round:2}},mission)).length,1);
    assert.equal(currentUses(spent,scopesFor({...field,fightId:'next'},mission)).length,0);
  }
});
test('assign a single bonus to a specific gun hit and skip its payment on misses',async()=>{
  const hero=fighter('pistol',{selectedClassCard:{name:'Liberation Army'}});
  const args={select:[0],enemy:{defense:4,armor:'2+'},chooseHit:()=>1};
  const result=await run(hero,'ranged:Main Hand',[[6,4,5],[3,2],[6,4],[6,3],[6,2],[6,1]],args);
  assert.equal(result.totalWounds,1);
  assert.equal(result.patch.currentHealth,5);
  const miss=await run(hero,'ranged:Main Hand',[[6,1,2]],args);
  assert.deepEqual(miss.patch,{});
});
test('turn, fight and adventure limits refresh independently',()=>{
  const hero={attackUses:Object.entries(scopes).map(([limit,scope])=>({limit,scope}))};
  const check=(f,a)=>currentUses(hero,scopesFor(f,a)).map(u=>u.limit);
  assert.deepEqual(check({...field,turn:{round:1,done:['a']}},mission),['adventure','fight','turn']);
  assert.deepEqual(check({...field,turn:{round:2}},mission),['adventure','fight']);
  assert.deepEqual(check({...field,fightId:'new'},mission),['adventure']);
  assert.deepEqual(check(field,{active:true,mission:{id:'second'}}),[]);
});

test('pay Dark Stone and Fury for blade bonuses and roll an extra Peril die for Void Assembly',async()=>{
  const hero=fighter('',{gear:{'Main Hand':{id:'mine_black_fang_hatchet',name:'Hatchet',slot:'Hand Weapon',tags:['Blade']}},
    darkStone:1,currentFury:5,upgradeTree:[{name:'Power Discipline'}]});
  const blade=await run(hero,'melee',[[6,4],[6,3],[6,4]],{select:[0,1]});
  assert.equal(blade.totalWounds,10);
  assert.equal(blade.patch.darkStone,0);
  assert.equal(blade.patch.currentFury,0);
  const pistol=fighter('pistol');
  pistol.gear['Main Hand'].upgrades=[{name:'Void Assembly'}];
  const ranged=await run(pistol,'ranged:Main Hand',[[6,1,5],[6,2]],{select:[0],peril:()=>4});
  assert.equal(ranged.totalWounds,6);
});

test('paired guns share an eight-die pool and the player can allocate it',async()=>{
  const gunA={id:'custom::1',name:'A',range:5,shots:6};
  const hero=fighter('',{gear:{'Main Hand':gunA,'Off Hand':{...gunA,id:'custom::2'}}});
  const result=await run(hero,'ranged:both',[[6,1,1,1],[6,1,1,1,1,1]],{ui:{splitDice:()=>3}});
  assert.match(result.log[0],/8 dice/);
});
test('free attacks share a turn, fight limits follow individual copies across hands',async()=>{
  const hero=fighter('hold_out_pistol::a');
  const {patch}=await run(hero,'ranged:Main Hand',[[6,1]]);
  const swapped={...hero,...patch,gear:{'Off Hand':hero.gear['Main Hand'],'Main Hand':gun('hold_out_pistol::b')}};
  await assert.rejects(run(swapped,'ranged:Main Hand',[]),/this turn/);
  swapped.attackUses=currentUses(swapped,scopesFor({...field,turn:{round:2}},mission));
  await assert.rejects(run(swapped,'ranged:Off Hand',[]),/this fight/);
  await run(swapped,'ranged:Main Hand',[[6,1]]);
});
test('Cover cancels a whole hit before damage. Armor tests surviving wounds',async()=>{
  const hero=fighter('pistol');
  const enemy={abilities:['Cover 4+','Shell – Armor 5+'],defense:3};
  const result=await run(hero,'ranged:Main Hand',[[6,6,4],[6,5,1],[6,5],[6,1,6]],{enemy});
  assert.equal(result.totalWounds,1);
  const conditional={abilities:['Take Cover – While adjacent to a wall, gains Cover 4+ against Ranged Attacks.']};
  assert.equal((await run(hero,'ranged:Main Hand',[[6,4,1],[6,5]],{enemy:conditional})).totalWounds,5);
  assert.equal((await run(hero,'ranged:Main Hand',[[6,4,1],[6,5]],{enemy:conditional,ui:{confirmRule:()=>true}})).totalWounds,0);
});
test('critical defense, immunity, adjacency, and Tough Hide are distinct',async()=>{
  for (const [text,expected,adjacent] of [
    ['Chiton – Critical Hits only reduce this Enemy’s Defense to 2.',4],
    ['Gritty – Critical Hits only reduce a Lost Marshal to Defense 2.',4],
    ['Shield – Immune to Critical Hits.',2],
    ['Tough Hide – Reduce all damage by 1 (minimum 1).',5],
    ['Tough Crew – Immune to Critical Hits unless the attacker is adjacent.',6,true],
    ['Tough Crew – Immune to Critical Hits unless the attacker is adjacent.',2,false],
  ]) {
    const enemy={abilities:[text],defense:4,adjacent};
    assert.equal((await run(fighter('pistol'),'melee',[[6,6],[6,6]],{enemy})).totalWounds,expected,text);
  }
});
test('Grit rerolls selected hero dice once per pool and never enemy saves',async()=>{
  const seen=[];
  const result=await run(fighter('pistol'),'ranged:Main Hand',
    [[6,1,5],[6,6],[6,1],[6,2],[6,3],[6,4],[6,6,6,6],[6,6,6,6,6]],{
      enemy:{armor:'6+'},ui:{gritDice(label,dice,grit){
        seen.push([label,grit]);
        return label==='To hit'?[0,0]:[0,1];
      }}
    });
  assert.deepEqual(seen,[['To hit',2],['Damage',1]]);
  assert.equal(result.patch.currentGrit,0);
  assert.equal(result.totalWounds,0);
});

test('legacy attacks share critical defense and Cover handling with equipped attacks',async()=>{
  const {resolveHeroAttack,isTough,getCover}=await import('../src/utils/combatResolution.js');
  assert.equal(isTough(['Tough Hide – Reduce all damage by 1']),false);
  assert.equal(isTough(['Phase Jitter – Immune to Critical Hits']),true);
  assert.equal(getCover(['Cover 4+ against Explosives']),null);
  const rolls=[[6,6],[5,1],[6]];
  const result=await resolveHeroAttack({
    weapon:{type:'melee',toHit:'4+'},dicePool:2,
    enemy:{defense:5,abilities:['Cover 5+','Critical Hits only reduce Defense to 3.']},
    ui:{roll(n){const dice=rolls.shift();assert.equal(dice.length,n);return dice;}},
  });
  assert.equal(result.totalWounds,3);
  assert.equal(rolls.length,0);
});

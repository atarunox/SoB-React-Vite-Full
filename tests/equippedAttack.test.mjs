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
async function run(hero,id,rolls,{enemy={},select=[],chooseHit,peril,patch={}}={}) {
  const option=getAttackOptions(hero,enemy).find(o=>o.id===id);
  const picks=Object.fromEntries(select.map(i=>[option.choices[i].id,1]));
  const result=await equippedAttack({hero,heroId:hero.id,option,picks,scopes,enemy:{defense:0,...enemy},
    ui:{roll(n,s){
      const [sides,...values]=rolls.shift();
      assert.equal(s,sides);
      assert.equal(n,values.length);
      return values;
    },chooseHit,peril},getStat:()=>5,updateHero:(_,p)=>Object.assign(patch,p)});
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
  const result=await run(hero,'ranged:Main Hand',[[6,4,5],[3,2],[6,4],[6,3],[6,2]],args);
  assert.equal(result.totalWounds,5);
  assert.equal(result.patch.currentHealth,5);
  const miss=await run(hero,'ranged:Main Hand',[[6,1,2]],args);
  assert.deepEqual(miss.patch,{});
});
test('turn, fight and adventure limits refresh independently',()=>{
  const hero={attackUses:Object.entries(scopes).map(([limit,scope])=>({limit,scope}))};
  const check=(f,a)=>currentUses(hero,scopesFor(f,a)).map(u=>u.limit);
  assert.deepEqual(check({...field,turn:{round:1,done:['a']}},mission),['adventure','fight']);
  assert.deepEqual(check({...field,fightId:'new'},mission),['adventure']);
  assert.deepEqual(check(field,{active:true,mission:{id:'second'}}),[]);
});

test('pay Dark Stone and Fury for blade bonuses and roll an extra Peril die for Void Assembly',async()=>{
  const hero=fighter('',{gear:{'Main Hand':{id:'mine_black_fang_hatchet',name:'Hatchet',slot:'Hand Weapon',tags:['Blade']}},
    darkStone:1,special:5,upgradeTree:[{name:'Power Discipline'}]});
  const blade=await run(hero,'melee',[[6,4],[6,3],[6,4]],{select:[0,1]});
  assert.equal(blade.totalWounds,10);
  assert.equal(blade.patch.darkStone,0);
  assert.equal(blade.patch.currentFury,0);
  const pistol=fighter('pistol');
  pistol.gear['Main Hand'].upgrades=[{name:'Void Assembly'}];
  const ranged=await run(pistol,'ranged:Main Hand',[[6,1,5],[6,2]],{select:[0],peril:()=>4});
  assert.equal(ranged.totalWounds,6);
});

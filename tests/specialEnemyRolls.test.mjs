import test from 'node:test';
import assert from 'node:assert/strict';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {normalizeEnemyData} from '../src/utils/enemyUtils.js';
import {combatPool,removeNamedDice} from '../src/utils/enemyAttack.js';
import {resolveFullEnemyAttack,resolveEnemyHitGeneration} from '../src/utils/combatResolution.js';

const stats=(name,brutal=false)=>normalizeEnemyData(officialEnemies.find(e=>e.name===name),brutal,3);
function attack(name,rolls,ui={}){
  const enemy=stats(name);
  return resolveFullEnemyAttack({hero:{id:'a',health:40,sanity:10,currentGrit:0},heroId:'a',
    attack:{...enemy,type:'melee',toHit:enemy.melee.toHit,combat:rolls.length},
    getStat:(_,k)=>k==='Defense'?'4+':k==='Armor'?'2+':'-',
    ui:{roll:(n,s,label)=>label.startsWith('Enemy Attack')?rolls:Array(n).fill(label.startsWith('Armor')?6:1),...ui}});
}

test('Combat dice roll separately per Flesh Mite, including Peril',async()=>{
  for(const brutal of [false,true]){
    const draws=[3,5], next=()=>draws.shift();
    const result=await resolveEnemyHitGeneration({attack:{combat:stats('Flesh Mites',brutal).combat,toHit:4,damage:3},count:2,
      ui:{peril:next,roll:n=>n===1?[next()]:Array(n).fill(4)}});
    assert.equal(result.hits,8);
  }
});

test('target and party size determine starred Combat values',()=>{
  const score=(name,brutal=false)=>combatPool('*',stats(name,brutal).abilities,3,2,4);
  assert.equal(score('Spectral Horde'),6);
  assert.equal(score('Spectral Horde',true),7);
  assert.equal(score('Goryu'),3);
  assert.equal(score('Werewolf Feral Kin'),2);
  assert.equal(score('Goliath',true),4);
});

test('Vicious Weapons uses each landed die and ignores Armor',async()=>{
  const r=await attack('Dread Inquisitors',[2,4,6]);
  assert.equal(r.physicalWounds,10);
});

test('Blind Master removes matching numbers until a miss then multiplies matching damage',async()=>{
  const names=[1,2,5];
  const r=await attack('Tengu Blind Master',[1,3,3,5],{nameFace:()=>names.shift(),roll:(n,s,label)=>label.startsWith('Enemy Attack')?[1,3,3,5]:Array(n).fill(1)});
  assert.equal(r.physicalWounds,10);
  assert.deepEqual(names,[5]);
});

test('Kraken asks separately per Hit, and a cancelled marker cancels the attack',async()=>{
  const markers=['Entangle','Spit Acid'];
  const r=await attack('Sand Kraken',[4,5],{krakenMarker:()=>markers.shift()});
  assert.equal(r.physicalWounds,1);
  assert.equal(markers.length,0);
  await assert.rejects(attack('Sand Kraken',[5],{krakenMarker:()=>null}),{name:'AbortError'});
});

test('Killer Instinct limits Blind Master to three successful guesses',async()=>{
  let guesses=0;
  const left=await removeNamedDice([1,2,3,4],{nameFace:()=>++guesses},[stats('Tengu Blind Master').eliteAbilities[0]]);
  assert.deepEqual(left,[4]);
  assert.equal(guesses,3);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {withVitals,recoverPools} from '../src/utils/heroVitals.js';
import {corruptionPatch,MUTATION_OWED} from '../src/utils/heroConditions.js';
import {healPatch} from '../src/utils/healing.js';
import {resolvePostCombatHealing,resolveFullEnemyAttack} from '../src/utils/combatResolution.js';

test('printed, legacy and explicitly depleted pools keep their values through healing',async()=>{
  const h={health:{max:14,current:0}, sanity:8};
  assert.deepEqual(recoverPools(h,3,0),{currentHealth:3,currentSanity:8});
  assert.deepEqual(healPatch({health:13,currentHealth:11,sanity:7},{},{health:4}),{currentHealth:13,currentSanity:7});
  assert.equal(withVitals({maxHealth:13,health:10}).currentHealth,13);
  assert.equal(withVitals({maxHealth:13,currentHealth:0}).currentHealth,0);
  const r=await resolvePostCombatHealing({hero:{health:14,sanity:7,currentSanity:5},ui:{roll:()=>[3]},heroId:'h',updateHero:()=>{}});
  assert.equal(r.healedSanity,2);
  assert.equal(r.healedWounds,0);
});

test('a fresh hero takes Horror damage up to their actual Sanity without changing the input',async()=>{
  const hero=Object.freeze({health:12,sanity:7,currentGrit:0});
  const result=await resolveFullEnemyAttack({hero,heroId:'h',ui:{roll:n=>Array(n).fill(1)},
    getStat:(_,k)=>k==='Willpower'?'5+':'-',attack:{combat:1,toHit:'5+',damage:1},horror:{hits:4,damagePerHit:2}});
  assert.equal(result.sanityWounds,7);
  assert.equal(hero.currentSanity,undefined);
});

test('DM corruption keeps existing mutations and records each overflow once',()=>{
  const hero={maxCorruption:5,mutations:[{name:'Existing'}]};
  const patch=corruptionPatch(hero,11);
  assert.equal(patch.currentCorruption,1);
  assert.deepEqual(patch.mutations.map(m=>m.name),['Existing',MUTATION_OWED,MUTATION_OWED]);
  assert.deepEqual(corruptionPatch({...hero,...patch},1),{currentCorruption:1});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {encounterKey, recordEncounter, planAwards} from '../src/utils/encounterReceipts.mjs';

test('track recovery keeps draw identity, including older cards without draw IDs', () => {
  const mission = {id:'m',tiles:[{}],pending:{entry:{key:'card'}}};
  const legacy = encounterKey(mission);
  mission.pending.rolls = [{id:'h',xp:25}];
  assert.equal(encounterKey(mission),legacy);
  mission.pending.drawId = 'a';
  const key = encounterKey(mission);
  assert.notEqual(key,legacy);
  const field = recordEncounter({},key,{effects:[{id:'h',label:'Wound'}]});
  const after = recordEncounter(field,key,{paid:{h:25}});
  assert.equal(after.encounterJournal[encounterKey(structuredClone(mission))].effects.length,1);
  assert.equal(field.encounterJournal[key].paid,undefined);
  mission.pending.drawId = 'b';
  assert.equal(after.encounterJournal[encounterKey(mission)],undefined);
});

test('only outstanding heroes earn XP, including a hero benched after rolling', () => {
  const rolls = ['paid','bench','bench','missing'].map(id=>({id,xp:25}));
  const heroes = [{id:'paid',xp:125},{localId:'bench',xp:100,rosterStatus:'benched'}];
  const paid = {paid:25};
  const plan = planAwards(rolls,heroes,paid);
  assert.deepEqual(plan.patches,[{id:'bench',xp:125}]);
  assert.deepEqual(plan.missing,[rolls[3]]);
  assert.deepEqual(paid,{paid:25});
  assert.deepEqual(planAwards(rolls,heroes,plan.payments).patches,[]);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawCard, newMission, progress, journeyChange, rollCheck, tableResult} from '../src/utils/mission.mjs';
import {mineEncounters} from '../src/data/encounters/mineEncounters.js';
import {blastedWastesEncounters} from '../src/data/encounters/wastesEncounters.js';

const mine = id => mineEncounters.find(c => c.id === id);

test('route draws exhaust a world before recycling its cards', () => {
  const deck = [{name:'A'},{name:'B'}];
  const history = [drawCard(deck, [], 'Mines').entry];
  history.push(drawCard(deck, history, 'Mines').entry);
  assert.notEqual(history[0].name,history[1].name);
  assert.equal(drawCard(deck, history, 'Mines').entry.cycle,1);
  assert.equal(drawCard(deck, history, 'Canyons').entry.cycle,0);
});

test('objective progress advances the revision without rewriting unrelated tracks', () => {
  const mission = newMission({goal:'tiles',target:2});
  const {patch} = journeyChange({state:{mission,darkness:4}}, {tiles:[{name:'A'}]}, {depth:1});
  assert.equal(progress(patch.mission),1);
  assert.equal(patch.mission.rev,1);
  assert.equal(progress(mission),0);
  assert.equal(patch.darkness,undefined);
});

test('apply only explicit XP and require threat on failed checks', () => {
  assert.equal(rollCheck(mine('dark_stranger'),[5,6]).xp,25);
  assert.equal(rollCheck(mine('hell_pit'),[1,5,6]).xp,40);
  assert.equal(rollCheck(mine('lucky_find'),[5]).attack,true);
  assert.equal(rollCheck(mine('lucky_find'),[6]).attack,false);
  assert.equal(rollCheck(mine('stirring_in_the_deep'),[1]).manual.length,1);
  assert.equal(rollCheck(blastedWastesEncounters[0],[6]).xp,25);
});

test('table ranges include both endpoints and skip unlisted results', () => {
  assert.equal(tableResult(mine('void_lair'),2).name,'Venom Burst');
  assert.equal(tableResult(mine('void_lair'),3).name,'Hatching');
  assert.equal(tableResult(mine('gateway_to_another_world'),6).effect,'No listed effect');
});

test('every Mine Encounter has a name, an id of its own and something to do', () => {
  assert.equal(new Set(mineEncounters.map(c=>c.id)).size,mineEncounters.length);
  for (const c of mineEncounters) {
    assert.ok(c.test || c.effects?.length || c.choices?.length || c.rollTable || c.followUp, c.name);
    for (const x of c.choices || []) assert.ok(x.label && (x.effects?.length || x.test || x.effect), c.name);
  }
  assert.equal(mineEncounters.length,92);
});

test('map cards come up as often as the printed deck holds them', async () => {
  const deck = [{ id: 'a', copies: 2 }, { id: 'b' }];
  const history = [];
  for (let i = 0; i < 6; i++) history.push(drawCard(deck, history, 'Mines').entry);
  for (const cycle of [0, 1]) assert.deepEqual(history.filter(r => r.cycle === cycle).map(r => r.key).sort(), ['a', 'a', 'b']);
});

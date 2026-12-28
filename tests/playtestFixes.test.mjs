import { sameSavedValue } from '../src/utils/sameSavedValue.js';
import { counterStep } from '../src/utils/heroCounter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { missionById } from '../src/data/missions.js';
import { missionStart, resizeTrack, shortSpace, trackForLength, PRINTED_TRACK } from '../src/utils/depthTrack.js';
import { extraDecks, themeThreat, themeGroups, outlawGroups } from '../src/utils/adventureModes.js';

test('custom tracks preserve the printed starting space, special spaces and endpoints',()=>{
  const wanted = missionById('wanted_undead_or_alive');
  assert.deepEqual(missionStart(wanted,2,10),{depth:5});
  assert.deepEqual(trackForLength(16),PRINTED_TRACK);
  const track = {...trackForLength(10),depth:5,darkness:10,mission:{rev:1,tiles:[{depth:5}]}};
  assert.deepEqual(track.bloodSpatterSpaces.map(n=>shortSpace(n,10)),['8','4','2']);
  const expanded = resizeTrack(track,16);
  assert.equal(expanded.depth,11);
  assert.equal(expanded.darkness,16);
  assert.equal(expanded.mission.tiles[0].depth,11);
  assert.equal(resizeTrack({...track,depth:1},7),null);
  assert.equal(resizeTrack(track,7.5),null);
});

test('optional modes use entered dice without replacing random card selection',()=>{
  const mission={modes:{hellfire:{on:true},lostArmy:{on:true},justice:{on:true}}};
  const dice=[6,1];
  assert.deepEqual(extraDecks(mission,()=>0,()=>dice.shift()).map(d=>d.name),['Justice','Lost Army']);
  assert.equal(themeThreat(mission,'low',()=>0,()=>6).card,null);
  const group={name:'Hellfire Succubi',baseStats:{keywords:[]},traits:[]};
  assert.equal(themeGroups([group],mission,()=>0,()=>6)[0].traits.length,0);
  assert.equal(outlawGroups([group],mission,()=>0,()=>6)[0].traits[0].name,'On the Run');
  assert.throws(()=>extraDecks(mission,Math.random,()=>{throw new DOMException('Cancelled','AbortError')}),{name:'AbortError'});
});


test('sync guards ignore map key order but detect changes and reordered arrays',()=>{
  const tile = {spin:1,shut:[1,2]};
  assert.equal(sameSavedValue({tile},{tile:{shut:[1,2],spin:1}}),true);
  assert.equal(sameSavedValue(tile,{...tile,spin:2}),false);
  assert.equal(sameSavedValue(tile,{...tile,shut:[2,1]}),false);
});


test('counter taps use committed values, respect caps and preserve other mutations',()=>{
  assert.equal(counterStep({currentHealth:10},'currentHealth',9,1,10),null);
  assert.deepEqual(counterStep({gold:3},'gold',20,-10),{before:{gold:3},after:{gold:0}});
  assert.deepEqual(counterStep({},'currentFortune',3,-1,3),{before:{currentFortune:3},after:{currentFortune:2}});
  const hero={currentCorruption:4,mutations:[{name:'Existing'}]};
  const step=counterStep(hero,'currentCorruption',3,1,5);
  assert.deepEqual(step.before,hero);
  assert.deepEqual(step.after,{currentCorruption:0,mutations:[{name:'Existing'},{name:'Mutation — Roll Needed'}]});
  assert.equal(hero.mutations.length,1);
});

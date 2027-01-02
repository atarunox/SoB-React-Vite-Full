import test from 'node:test';
import assert from 'node:assert/strict';
import {claimStartingBag,searchPatch} from '../src/utils/playerSearch.js';
import {startAdventure} from '../src/utils/adventureEffects.js';

const tile={name:'Cross Passage',key:'cross_passage',world:'Mines'};
const state={active:true,mission:{id:'abc',tiles:[tile,tile]},turn:1,'at:a':[1],'at:b':[1]};
const attempt={mission:'abc',tile:1,turn:1,dice:[6,2,6],cards:[{},{}]};
const party=[{id:'a'},{id:'b'}];
test('A hero claims the starting token once, with room in the bag',()=>{
  const h={id:'a',startingBagDue:'abc',sidebags:{capacity:1,items:[]}};
  assert.equal(claimStartingBag(h,'abc','Javelin'),null);
  assert.equal(claimStartingBag(h,'stale','Tonic'),null);
  const saved={...h,...claimStartingBag(h,'abc','Tonic')};
  assert.equal(saved.sidebags.items[0].qty,1);
  assert.equal(claimStartingBag(saved,'abc','Bandages'),null);
  assert.equal(startAdventure(saved,{},'next').patch.startingBagDue,undefined);
});
test('Two sixes draw two cards but only one marker. No extra search on the same turn or full tile',()=>{
  const next={...state,...searchPatch(state,'a',party,attempt)};
  assert.equal(next['fit:1'].scav,1);
  assert.equal(next['search:a'].cards.length,2);
  assert.throws(()=>searchPatch(next,'b',party,attempt));
  assert.throws(()=>searchPatch({...next,'at:a':[2]},'a',party,{...attempt,tile:2}));
});
test('Unsuccessful search costs the attempt, leaves the tile available and cannot follow a move',()=>{
  const fail={...attempt,dice:[3,4,5],cards:[]};
  const next={...state,...searchPatch(state,'a',party,fail)};
  assert.ok(!next['fit:1']);
  assert.throws(()=>searchPatch(next,'a',party,attempt));
  assert.throws(()=>searchPatch({...state,'at:a':[2]},'a',party,attempt));
  assert.throws(()=>searchPatch({...state,turn:2},'a',party,attempt));
  assert.ok(searchPatch(next,'b',party,attempt)['fit:1']);
});

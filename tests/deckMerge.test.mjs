import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeDecks,mergePiles} from '../src/utils/deckMerge.js';
import {included} from '../src/utils/expansions.js';

test('concurrent additions merge, stale hand edits and double draws fail atomically',()=>{
  const a={_handId:'a'}, b={_handId:'b'};
  const before={dmHand:[],darknessDeck:[1,2],darknessHeld:[]};
  const remote=mergeDecks(before,before,{...before,dmHand:[a],darknessDeck:[2]});
  assert.deepEqual(mergeDecks(remote,before,{...before,dmHand:[b]}).dmHand,[a,b]);
  assert.throws(()=>mergeDecks(remote,before,{...before,darknessDeck:[2],darknessHeld:[1]}));
  assert.deepEqual(remote.darknessHeld,[]);
  assert.throws(()=>mergeDecks({dmHand:[{...a,hidden:true}]},{dmHand:[a]},{dmHand:[]}));
});
test('gear and artifacts keep separate consumption and reject stale copies',()=>{
  assert.deepEqual(mergePiles({gear:[['a',1]]},{gear:[]},{gear:[['b',1]]}),{gear:[['a',1],['b',1]]});
  assert.throws(()=>mergePiles({mine:[['c',1]]},{mine:[]},{mine:[['c',1]]}));
  assert.deepEqual(mergePiles({mine:[['c',1]]},{mine:[['c',1]]},{mine:[]}),{mine:[]});
});
test('world filters resolve printed aliases and leave old games unrestricted',()=>{
  assert.ok(included('Targa'));
  assert.ok(!included('Cynder',['Caverns of Cynder']));
  assert.ok(!included('Swamps of Jargono',['Jargono']));
  assert.ok(!included('Targa',['Targa Plateau']));
});
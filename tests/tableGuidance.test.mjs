import test from 'node:test';
import assert from 'node:assert/strict';
import {exploreStep} from '../src/utils/tableGuidance.js';
import {snapshotStatus,syncLabel,trackTransaction,pendingCount} from '../src/utils/saveStatus.js';

test('Explore guidance respects unresolved cards, tiles and the active screen',()=>{
  const mission={goal:'clues',clues:1,target:1,tiles:[{}],encounters:[],pending:{card:'hidden'}};
  const state={active:true,mission,darkness:16};
  assert.equal(exploreStep(state,'adventure')[1],'encounters');
  assert.equal(exploreStep(state,'encounters'),null);
  mission.pending={};
  assert.equal(exploreStep(state,'encounters')[1],'map');
  mission.pending=null;
  assert.equal(exploreStep(state,'map')[1],'adventure');
  mission.clues=0;
  assert.equal(exploreStep(state,'map'),null);
  state.darkness=0;
  assert.equal(exploreStep(state,'map')[1],'adventure');
});
test('cached writes and offline cloud play never report live',()=>{
  assert.equal(snapshotStatus({fromCache:true,hasPendingWrites:true}),'Unsynced');
  assert.equal(syncLabel(['Live'],false,false,0),'Offline');
  assert.equal(syncLabel(['Live'],false,true,0),'Local');
  assert.equal(syncLabel(['Live','Check sync'],true,false,1),'Check sync');
});
test('one rejected write does not hide another in-flight transaction',async()=>{
  let finish;
  const first=trackTransaction(()=>new Promise(resolve=>{finish=resolve;}));
  await assert.rejects(trackTransaction(async()=>{throw Error('offline')}));
  assert.equal(pendingCount(),1);
  assert.equal(syncLabel(['Live'],true,false,pendingCount()),'Saving');
  finish(3);
  assert.equal(await first,3);
  assert.equal(pendingCount(),0);
});

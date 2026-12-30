import test from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp,deleteApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { scopedRefs } from '../scripts/playtestFirestore.mjs';
import { levelPatch } from '../src/components/levelPatch.mjs';

test('phone trial isolates every collection and rejects missing or nested IDs without network access',async()=>{
  const app=initializeApp({projectId:'demo-offline'},'ref-test');
  try {
    const db=getFirestore(app);
    const room='a'.repeat(32);
    const refs=scopedRefs(room);
    for(const name of ['heroes','gameState','shared','config','scannedCards','scannedEnemies']){
      assert.equal(refs.collection(db,name).path,'playtests/'+room+'/'+name);
      assert.equal(refs.doc(db,name,'abc').path,'playtests/'+room+'/'+name+'/abc');
    }
    const slot='shared-'+'b'.repeat(32);
    const prefix='playtests/'+room+'/campaigns';
    assert.equal(refs.collection(db,'campaigns').path,prefix);
    assert.equal(refs.doc(db,'campaigns',slot).path,prefix+'/'+slot);
    for(const kind of ['heroes','shared','gameState']){
      assert.equal(refs.collection(db,'campaigns',slot,kind).path,prefix+'/'+slot+'/'+kind);
      assert.equal(refs.doc(db,'campaigns',slot,kind,'abc').path,prefix+'/'+slot+'/'+kind+'/abc');
    }
    assert.throws(()=>refs.doc(db,'campaigns',slot,'members','abc'));
    assert.throws(()=>refs.doc(db,'campaigns',slot,'heroes','a/b'));
    assert.throws(()=>refs.doc(db,'campaigns','local-'+'b'.repeat(32)));
    assert.throws(()=>scopedRefs(''));
    assert.throws(()=>refs.doc(db,'heroes','other/path'));
    assert.throws(()=>refs.doc(db,'members','abc'));
  } finally {await deleteApp(app);}
});

test('retrying a level uses the latest health maximum, preserves other fields and recovers only once',()=>{
  const hero={level:1,heroClass:'Bandida',gold:43,maxHealth:11,maxSanity:10,currentHealth:4,currentSanity:7,
    stats:{Grit:2},currentGrit:0,levelTrack:{},levelBonuses:{}};
  const build=h=>h.level===1 ? {leveledTo:2,levelTrack:{5:true},levelBonuses:{5:{v:2,level:2,effects:{Health:2}}}} : null;
  const patch=levelPatch(hero,build);
  assert.equal(patch.currentHealth,13);
  assert.equal(patch.currentSanity,10);
  assert.equal(patch.currentGrit,1);
  assert.ok(!('gold' in patch));
  assert.equal(levelPatch({...hero,...patch},build),null);
});

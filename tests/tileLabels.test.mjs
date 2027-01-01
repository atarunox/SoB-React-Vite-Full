import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP_DECKS} from '../src/data/maps/index.js';
import {tileLabels,labelsFor} from '../src/data/maps/tileLabels.js';
import {tileImage} from '../src/utils/tileCards.js';

test('Every built-in map image has a sticker and paired faces point back to each other',()=>{
  const all=Object.values(MAP_DECKS).flat();
  assert.equal(all.length,261);
  assert.equal(new Set(tileLabels.map(l=>l.code)).size,tileLabels.length);
  for(const c of all) assert.ok(labelsFor(c.image).length,c.id);
  for(const {code,faces,passage} of tileLabels) {
    if(passage) continue;
    assert.equal(faces.length,code.startsWith('M')?1:2);
    for(const face of faces) assert.equal(labelsFor(face.image).find(l=>l.code===code).reverse,faces.find(c=>c!==face)?.name);
  }
});

test('Printed codes survive old saves, aliases and shared Mine faces',()=>{
  const codes=(world,name)=>labelsFor(tileImage({world,name})).map(l=>l.code);
  assert.deepEqual(codes('Mines','Blast Room'),['TA7']);
  assert.deepEqual(codes('Targa Plateau','Ruined Lift'),['TA7']);
  assert.deepEqual(codes('Mines','Dark Stone Boulder'),['DS5']);
  assert.deepEqual(codes('City of the Ancients','A Rail Tunnel'),['TA1','JA2']);
  assert.deepEqual(codes('Mines','A Rail Split'),['DS1','CY1']);
  assert.deepEqual(labelsFor('custom.jpg'),[]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { firstVisit, joinId, joinUrl, onlyHere, prepareJoin } from '../src/utils/joinLink.js';
const store = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
const id = 'shared-' + 'ab'.repeat(16);

test('a join link names one shared campaign, and nothing else gets through', () => {
  assert.equal(joinId(new URL(joinUrl(id, 'http://192.168.1.5:4193')).search), id);
  assert.equal(joinId('?join=original'), 'original');
  for (const bad of ['', '?join=', '?join=local-' + 'ab'.repeat(16), '?join=shared-xyz', '?join=' + id + '/heroes']) assert.equal(joinId(bad), null, bad);
  assert.deepEqual(['localhost', '127.0.0.1', '192.168.1.5', 'example.com'].map(onlyHere), [true, true, false, false]);
});
test('only a phone that never played is asked', () => {
  assert.equal(firstVisit(store()), true);
  assert.deepEqual([{ activeHeroId: 'a' }, { 'sob:campaign:current': '{}' }, { 'sob:joinSeen': '1' }, { 'sob:deviceMode': 'DM' }].map((s) => firstVisit(store(s))), [false, false, false, false]);
});
test('a new phone becomes a player and chooses a hero. A returning one keeps its own', () => {
  const fresh = store(); prepareJoin(id, fresh);
  assert.deepEqual([fresh.getItem('sob:deviceMode'), fresh.getItem(`sob:game:${id}:sob:choosing`), firstVisit(fresh)], ['Player', '1', false]);
  const back = store({ 'sob:deviceMode': 'Both', [`sob:game:${id}:activeHeroId`]: 'kit' }); prepareJoin(id, back);
  assert.deepEqual([back.getItem('sob:deviceMode'), back.getItem(`sob:game:${id}:sob:choosing`)], ['Both', null]);
});

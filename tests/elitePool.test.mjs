import test from 'node:test';
import assert from 'node:assert/strict';
import { elitePool, rollEliteAbilities } from '../src/utils/threatGroups.js';

const chart = ['A – 1', 'B – 2', 'C – 3', 'D – 4', 'E – 5', 'F – 6'];
test('an Enemy never gets the same Elite ability twice, and stops at six', () => {
  const got = rollEliteAbilities(chart, 9);
  assert.equal(got.length, 6);
  assert.equal(new Set(got.map((a) => a.text)).size, 6);
  assert.deepEqual(elitePool(chart, got), []);
});
test('an ability that says so may be rolled again and again', () => {
  const more = [...chart.slice(0, 5), 'Crusty Shells – +3 Health (may be increased multiple times)'];
  const got = rollEliteAbilities(more, 9);
  assert.equal(got.length, 9);
  assert.ok(got.filter((a) => a.roll === 6).length >= 4);
  const once = got.filter((a) => a.roll !== 6).map((a) => a.text);
  assert.equal(new Set(once).size, once.length);
});

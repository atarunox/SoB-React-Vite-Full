import test from 'node:test';
import assert from 'node:assert/strict';
import { attackTargets } from '../src/utils/attackTargets.js';

const row = { key: 'long_passage', name: 'Long Passage', world: 'Mines' };
const state = (at, tiles = 4) => ({ active: true, mission: { tiles: Array(tiles).fill(row), encounters: [] }, ...at });
const pack = (id, count = 2) => ({ id, name: id, count, baseStats: { health: 4, defense: 3, name: id }, modifiedStats: { health: 4, defense: 3, name: id } });
const gun = (range) => ({ type: 'ranged', parts: [{ range }] }), melee = { type: 'melee', parts: [{}] };
const hero = { id: 'a' };

test('targets are listed nearest first, and a far one is out of reach in melee', () => {
  const s = state({ 'at:a': [1], 'at:near': [1], 'at:next': [2], 'at:far': [4] }), list = attackTargets(s, hero, [pack('far', 1), pack('next', 1), pack('near', 2)], melee);
  assert.deepEqual(list.map((t) => [t.groupId, t.index, t.where, t.reach]), [['near', 0, 'here', true], ['near', 1, 'here', true], ['next', 0, 'next', true], ['far', 0, 'far', false]]);
  assert.deepEqual([list[0].hp, list[0].defense], [4, 3]);
});
test("a gun reaches as far as its Range on the map's own squares", () => {
  const s = state({ 'at:a': [1], 'at:far': [3] }), at = (n) => attackTargets(s, hero, [pack('far', 1)], gun(n))[0].reach;
  assert.deepEqual([at(2), at(30)], [false, true]);
});
test('without a map, everyone standing can be picked', () => {
  const g = { ...pack('x', 3), figures: { 1: { wounds: 4 } } };
  for (const s of [undefined, { active: false }, state({}, 0)]) assert.deepEqual(attackTargets(s, hero, [g], melee).map((t) => [t.index, t.where, t.reach]), [[0, null, true], [2, null, true]]);
});

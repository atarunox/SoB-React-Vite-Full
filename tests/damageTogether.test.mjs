import test from 'node:test';
import assert from 'node:assert/strict';
import { applyHit, usedHits } from '../src/utils/hitQueue.js';
import { equippedAttack } from '../src/utils/equippedAttack.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';

test('hits left over after the kill stay for another Enemy', () => {
  assert.deepEqual(usedHits([{ id: 0, wounds: 2 }, { id: 1, wounds: 3 }, { id: 2, wounds: 4 }], 4), [0, 1]);
  assert.deepEqual(usedHits([{ id: 0, wounds: 0 }, { id: 1, wounds: 1 }], 9), [0, 1]);
});
test('several saved hits are rolled and applied together, Defense on each', async () => {
  const hero = { id: 'kit', name: 'Kit', stats: { Combat: 3 }, currentHealth: 10, maxHealth: 10, gear: {} };
  const option = getAttackOptions(hero, null, []).find((o) => o.id === 'melee'), rolls = [6, 5, 3];
  const result = await equippedAttack({ option, picks: {}, scopes: {}, hero, heroId: 'kit', updateHero() {}, enemy: { defense: 2, abilities: [] },
    assignedHit: [0, 1, 2].map((id) => ({ id, index: 0, r: 4, critical: false })), ui: { roll: async () => [rolls.shift()] } });
  assert.deepEqual([result.totalWounds, result.dealt.map((d) => d.wounds)], [8, [4, 3, 1]]);
  const group = { id: 'g', name: 'X', count: 1, baseStats: { health: 20 }, modifiedStats: { health: 20 } };
  const field = { groups: [group], attacks: { kit: { hits: [{ id: 0 }, { id: 1 }, { id: 2 }], spent: [] } } };
  const next = applyHit(field, 'kit', [0, 1, 2], 'g', 0, result, []);
  assert.deepEqual([next.groups[0].figures[0].wounds, next.attacks.kit], [8, null]);
  assert.throws(() => applyHit(next, 'kit', [0], 'g', 0, result, []));
});

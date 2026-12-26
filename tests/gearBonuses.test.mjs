import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { applyConditionMax, maxGritOf } from '../src/utils/heroConditions.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { mineArtifacts } from '../src/data/items/mineArtifacts.js';
import { gearCards } from '../src/data/items/gearCards.js';

const card = (id) => [...otherWorldArtifacts, ...mineArtifacts, ...gearCards].find((c) => c.id === id);
const base = (more = {}) => ({ id: 'h', maxHealth: 10, currentHealth: 7, maxSanity: 12, currentSanity: 12, maxCorruption: 5, Grit: 2, stats: {}, gear: {}, ...more });
const save = (h, patch) => applyConditionMax(h, { ...h, ...patch }); // PosseContext
const shown = (h, stat) => Number(calculateCurrentStats(h).stats[stat]);
const robes = card('cynder_belian_robes'); // +3 Health

test('putting gear on and off changes Max Health once and keeps the same Wounds', () => {
  let h = save(base(), {});
  h = save(h, { gear: { Coat: robes } });
  assert.deepEqual([h.maxHealth, h.currentHealth, shown(h, 'Health')], [13, 10, 13]);
  h = save(h, { gold: 5 });
  assert.equal(h.maxHealth, 13, 'later saves do not add it again');
  h = save(h, { gear: {} });
  assert.deepEqual([h.maxHealth, h.currentHealth, shown(h, 'Health')], [10, 7, 10]);
  assert.equal(save({ ...h, currentHealth: 0 }, { gear: { Coat: robes } }).currentHealth, 0, 'gear does not revive');
});

test('a hero saved before this keeps the shown maximum and is not healed', () => {
  const old = base({ gear: { Coat: robes } });
  assert.equal(shown(old, 'Health'), 13);
  const h = save(old, { gold: 1 });
  assert.deepEqual([h.maxHealth, h.currentHealth, shown(h, 'Health')], [13, 7, 13]);
});

test('bonuses printed as a line of text count, including minus and Corruption Resistance', () => {
  const mask = save(base(), { gear: { Face: card('mine_ornate_mask') } }); // -2 Sanity, +2 Health
  assert.deepEqual([mask.maxHealth, mask.maxSanity, mask.currentSanity], [12, 10, 10]);
  assert.equal(shown(base({ gear: { Head: card('mine_inquisitor') } }), 'Max Corruption'), 8);
  assert.equal(shown(base({ gear: { 'Main Hand': card('poisoned_dagger') } }), 'Max Corruption'), 4);
  assert.equal(maxGritOf(base({ gear: { Coat: card('dead_mans_coat') } })), 1);
  // Only a whole line counts. "+1 Health for each..." stays with the player.
  assert.equal(shown(base({ gear: { Misc: { id: 'x', name: 'X', effects: ['+1 Health for each Dark Stone.'] } } }), 'Health'), 10);
});

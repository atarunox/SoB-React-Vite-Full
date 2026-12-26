import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, parseCard } from '../src/utils/cardEffects.js';

const hits = (text) => parseCard({ effects: [text] }).actions
  .filter((a) => ['hits', 'horror'].includes(a.kind)).map((a) => [a.kind, a.amount, a.each || 1]);

test('Hits "for 2 Damage each" keep their printed Damage', async () => {
  assert.deepEqual(hits('Take D6 Hits for 2 Damage each. If wounded gain a Poison marker.'), [['hits', 'D6', 2]]);
  assert.deepEqual(hits('Take 2 Hits for 3 Damage each.'), [['hits', '2', 3]]);
  assert.deepEqual(hits('Take D6 Hits and D6 Horror Hits for 2 Wounds and 2 Sanity Damage each respectively.'),
    [['hits', 'D6', 2], ['horror', 'D6', 2]]);
  // Plain Hits, rolled Damage and Damage in another sentence are left alone.
  assert.deepEqual(hits('Take 2 Hits.'), [['hits', '2', 1]]);
  assert.deepEqual(hits('Take 1 Hit for 2D6 Damage.'), [['hits', '1', 1]]);
  assert.deepEqual(hits('Take 1 Hit. The next Hits for 3 Damage are ignored.'), [['hits', '1', 1]]);

  const [action] = parseCard({ effects: ['Take 2 Hits for 3 Damage each.'] }).actions;
  const hero = { id: 'h', name: 'Ann', currentHealth: 10, maxHealth: 10, stats: { Defense: '4+' } };
  const { patch } = await applyAction({ hero, action, ui: { roll: async (n) => Array(n).fill(1) } });
  assert.equal(patch.currentHealth, 4);
});

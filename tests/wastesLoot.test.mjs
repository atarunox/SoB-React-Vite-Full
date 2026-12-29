import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOT_DECKS } from '../src/data/lootDecks.js';
import { dealer, drawRewards, expandLoot } from '../src/utils/drawRewards.js';

const wastes = LOOT_DECKS['Blasted Wastes'], find = (s) => wastes.find((c) => c.name.startsWith(s));
const deck = { drawGear: () => ({ id: 'g', name: 'Rope' }), drawMineArtifact: () => ({ id: 'm', name: 'Bell' }), drawOtherWorldArtifact: (tag) => ({ id: 'o', name: tag }) };

test('the Wasteland Loot deck has the 16 printed cards', () => {
  const count = {};
  for (const c of wastes) { const n = c.name.split(':')[0]; count[n] = (count[n] || 0) + 1; }
  assert.deepEqual(count, { 'Small Scrap': 4, 'Hunk of Scrap': 2, 'Load of Scrap': 1, 'Piece of Tech': 2, 'Alien Coins': 2, 'Dark Stone Dust': 1, 'Supply Stash': 1, 'Something in the Sand': 2, 'Relic From Another Place': 1 });
  assert.equal(wastes.length, 16);
});

test('its item cards turn into the item, and keep their XP', () => {
  for (const world of ['Blasted Wastes', 'The Canyons', 'Mines']) {
    const c = expandLoot(deck, find('Something in the Sand'), 'Ann', world);
    assert.deepEqual([c.name, c.type, c.lootXp], ['Blasted Wastes', 'Artifact', 15]);
  }
  const relic = (die) => expandLoot(deck, find('Relic'), 'Ann', 'Blasted Wastes', () => (die - 0.5) / 6);
  assert.deepEqual([1, 4, 5].map((d) => relic(d).name), ['Rope', 'Rope', 'Bell']);
  assert.equal(relic(6).type, 'Artifact');
  assert.match(relic(5)._sourceLootName, /rolled 5: Mine Artifact/);
  assert.deepEqual(find('Supply Stash').tokens, ['Spice', 'Bandages', 'Whiskey']);
});

test('a draw never deals a card more often than it is printed', () => {
  const next = dealer(wastes), dealt = wastes.map(() => next().name).sort();
  assert.deepEqual(dealt, wastes.map((c) => c.name).sort());
  assert.ok(next());
  const { loot } = drawRewards(deck, [{ name: 'Ann', deck: 'Loot', count: 16 }], 'Blasted Wastes');
  assert.equal(loot.filter((c) => c.name.startsWith('Small Scrap')).length, 4);
  assert.ok(loot.filter((c) => c.type === 'Artifact').length >= 2);
});

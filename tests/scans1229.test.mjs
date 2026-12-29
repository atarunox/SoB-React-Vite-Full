import test from 'node:test';
import assert from 'node:assert/strict';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { copiesOf } from '../src/data/items/itemCopies.js';
import { DrawPile } from '../src/utils/drawPile.js';
import { collectGearMods } from '../src/utils/calculateStats.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';

const deck = (level) => printedThreats.filter((c) => c.world === 'Mines' && c.level === level);
const total = (cards) => cards.reduce((n, c) => n + (c.copies || 1), 0);

test('the Low and Medium Mine Threat decks hold what is in the box', () => {
  assert.deepEqual([total(deck('low')), total(deck('medium'))], [66, 94]);
  const dead = deck('medium').find((c) => /Hungry Dead \+ 2/.test(c.name) && /Tentacles/.test(c.name));
  assert.equal(dead.enemies.find((e) => e.name === 'Hungry Dead').quantity, 'Peril');
  assert.deepEqual(deck('medium').filter((c) => /Black Fang/.test(c.name)).map((c) => !!c.rules), [true, false]);
});

test('the Targa Artifact deck has its first set of 20', () => {
  const targa = otherWorldArtifacts.filter((a) => a.world === 'Targa Plateau' && !a.noDraw);
  assert.equal(targa.length, 33);
  assert.equal(targa.reduce((n, a) => n + copiesOf(a, 'OW'), 0), 40);
  const by = (n) => targa.find((a) => a.name === n);
  assert.equal(collectGearMods({ Extra: by('Frozen Isopod') }).Grit, 1);
  assert.equal(collectGearMods({ Main: by('Plasma Sword') }).Initiative, 1);
  for (const a of targa.filter((x) => ['Gun', 'Hand Weapon'].includes(x.slot))) assert.ok(WEAPONS[a.id], a.name);
});

test('a doubled card can come up twice, and no more', () => {
  const pile = new DrawPile(['a', 'b'], (id) => (id === 'a' ? 2 : 1));
  assert.deepEqual([pile.draw(), pile.draw(), pile.draw()].sort(), ['a', 'a', 'b']);
  assert.equal(pile.draw(), null);
  assert.equal(pile.take('a'), false);
  pile.put('b'); pile.put('b');
  assert.equal(pile.size, 1);
});

test('every counted card is a real Gear card', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(new URL('../src/data/items/itemCopies.js', import.meta.url), 'utf8');
  const { mineArtifacts } = await import('../src/data/items/mineArtifacts.js');
  const gear = new Set(gearCards.map((g) => g.name)), all = new Set([...mineArtifacts, ...otherWorldArtifacts].filter((a) => !a.noDraw).map((a) => a.name));
  for (const [, n] of text.matchAll(/"([^"]+)": \d/g)) assert.ok(gear.has(n), n);
  const doubles = [...text.slice(text.indexOf('const MINE')).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(doubles.length, 40);
  for (const n of doubles) assert.ok(all.has(n), n);
  assert.equal(copiesOf(gearCards.find((g) => g.name === 'Dynamite')), 4);
  assert.equal(copiesOf({ name: 'Nothing like it' }), 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { spellDecksFor } from '../src/data/enemies/spellDecks.js';
import { PACK_DECKS } from '../src/data/enemies/packDecks.js';
import { rulesFor } from '../src/data/rulesCards.js';
import { planCard } from '../src/utils/cardPlan.js';
test('a Targa Librarian draws a Codex card, and nothing else does', () => {
  const ids = (e) => spellDecksFor({ baseStats: e }).map((d) => d.id).filter((id) => PACK_DECKS.some((d) => d.id === id));
  assert.deepEqual(ids(officialEnemies.find((e) => e.name === 'Targa Librarian')), ['codex']);
  assert.deepEqual(ids(officialEnemies.find((e) => e.name === 'Thunderforged Titan')), ['titan']);
  assert.deepEqual(ids(officialEnemies.find((e) => e.name === 'MkIIs Scout Tank')), ['tankMain', 'tankSponsons', 'tankSupport', 'tankFaction']);
  assert.deepEqual([...new Set(officialEnemies.filter((e) => !/Librarian|Titan|Scout Tank/.test(e.name)).flatMap(ids))], []);
});
test('Titanic Devastation tests can be carried out', () => {
  for (const c of PACK_DECKS.find((d) => d.id === 'titan').cards.filter((x) => typeof x.rules[0] === 'string')) assert.ok(planCard(c).steps.length, c.name);
});
test('fight cards explain Shootout only for Enemies that have it', () => {
  assert.deepEqual(rulesFor('Shootout').map((c) => c.name), ['Shootout']); assert.deepEqual(rulesFor('Tough'), []);
  assert.deepEqual(rulesFor('Energy Shielding – Immune to Critical Hits'), []);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { collectGearMods, gearPools } from '../src/utils/calculateStats.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { personalItems } from '../src/data/items/personalItems.js';
import { typedPersonal } from '../src/data/items/personalDecks.js';
import { mineArtifacts } from '../src/data/items/mineArtifacts.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { DEC28_FOREST, VOID_SECRETS } from '../src/data/items/dec28Cards.js';

const card = (id) => gearCards.find((c) => c.id === id);
test('bonuses that grow with the Hero', () => {
  const hero = { level: 3, maxHealth: 20, currentHealth: 13, mutations: [{ name: 'a' }, { name: 'b' }, { name: 'c' }, { name: 'd' }] };
  const mods = (id, h = hero) => collectGearMods({ Torso: card(id) }, h);
  assert.equal(mods('scafford_hat').Initiative, 3);
  assert.equal(mods('scafford_buckle').Health, 6);
  assert.deepEqual([mods('crimson_hand_robes').Health, mods('crimson_hand_robes').Combat], [3, 2]);
  assert.equal(mods('crimson_hand_robes', { ...hero, currentHealth: 20 }).Combat || 0, 0);
  assert.ok(gearPools({ ...hero, gear: { Shoulders: card('crimson_hand_robes') } }));
});
test("Outlaw's Gun Belt lifts the two gun penalty", () => {
  const gun = card('scafford_pistol'), hero = (gear) => ({ heroClass: 'Test', level: 1, keywords: ['Outlaw'], stats: { Combat: 2, 'Ranged To-Hit': '4+' }, gear: { 'Main Hand': { ...gun, id: 'scafford_pistol::1' }, 'Off Hand': { ...gun, id: 'scafford_pistol::2' }, ...gear } });
  const two = (h) => getAttackOptions(h).find((o) => o.parts.length > 1);
  assert.ok(two(hero({})).parts.every((p) => !p.canCrit));
  const belt = two(hero({ Belt: card('outlaws_gun_belt') }));
  assert.ok(belt.parts.every((p) => p.canCrit) && belt.parts[0].toHit === belt.parts[1].toHit);
});
test('cards with no deck of their own never turn up in a draw', () => {
  const loot = new Set([...gearCards, ...mineArtifacts, ...otherWorldArtifacts].map((c) => c.id));
  assert.ok([...DEC28_FOREST, ...VOID_SECRETS].every((c) => !loot.has(c.id)));
  for (const list of [gearCards, mineArtifacts, otherWorldArtifacts, personalItems]) assert.equal(new Set(list.map((c) => c.id)).size, list.length);
  assert.equal(typedPersonal('medal of the iron spade').id, 'personal_medal_of_the_iron_spade');
});

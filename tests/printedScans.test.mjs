import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { ENCOUNTER_DECKS, advancedEncounter } from '../src/data/encounters/index.js';
import { ADVENTURE_HEROES } from '../src/data/adventureHeroes.js';
import { getClassKeywords } from '../src/data/classKeywords.js';
import { grantStartingGear, startingGearFor } from '../src/data/items/startingGear.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { parseCard } from '../src/utils/cardEffects.js';

// Named on Mines tiles, but these two Encounter cards have not been scanned.
const MISSING = [
  // Rooms of the second Mines set: their Encounter cards are not scanned yet.
  "Jagged Metal", "Piles of Bones", "Mining Accident", "Submerged Tracks", "Heavy Iron Gate", "Fatal Greed", "Ancient Obelisk", "Which Way?!?", "Corpse Cart", "Steam Clouds", "Ransacked Vault", "Overheating Drill", "Echoes from the Void", "Broken Lift", "Summoning Circle", "Shafts of Light", "Rail Construction", "Rotting Beams", "Explosives", "Dripping From Above",
  'Tattered Rags', 'Neither Living, Nor Dead'];
test('every scanned map deck has its images and reaches its advanced encounters', () => {
  for (const [world, count] of [['Mines', 50], ['The Canyons', 16], ['Derelict Ship', 16], ['Targa Plateau', 16]]) {
    const deck = MAP_DECKS[world];
    assert.equal(deck.length, count, world);
    assert.equal(new Set(deck.map((c) => c.name)).size, count);
    for (const tile of deck) {
      assert.ok(existsSync('public' + tile.image), tile.image);
      const name = tile.advancedEncounter?.name;
      if (name && !MISSING.includes(name)) assert.ok(advancedEncounter(name, ENCOUNTER_DECKS[world]), `${world}: ${name}`);
    }
  }
});

test('Cynder encounters follow the printed cards', () => {
  const find = (name) => ENCOUNTER_DECKS['Caverns of Cynder'].find((c) => c.name === name);
  const kinds = (name) => parseCard(find(name)).actions.map((a) => a.kind);
  assert.ok(kinds('Shadow Sentry').includes('corruptionPoint'));
  assert.ok(!kinds('Shadow Sentry').includes('removeCorruption'));
  assert.ok(kinds('Feast of the Damned').includes('healSanity'));
  assert.equal(find('Dark Reflection').test.target, '6+');
  assert.match(find('Stepping Stones').effects[0], /5–6 one random Hero/);
});

test('Adventure Heroes start with their printed keywords and items', () => {
  assert.equal(Object.keys(ADVENTURE_HEROES).length, 11);
  for (const [heroClass, h] of Object.entries(ADVENTURE_HEROES)) {
    assert.deepEqual(getClassKeywords(heroClass.replace(/\s+/g, '')), h.keywords);
    const hero = { heroClass, stats: { ...h.stats }, combat: h.combat, toHit: h.toHit };
    assert.deepEqual(startingGearFor(hero).cards.map((c) => c.name), h.startingItems);
    const given = grantStartingGear(hero);
    const names = [...Object.values(given.gear), ...given.inventory].map((i) => i.name);
    for (const item of h.startingItems) assert.ok(names.includes(item), `${heroClass}: ${item}`);
    assert.ok(getAttackOptions({ ...hero, ...given }).length);
  }
});

test('every encounter in every world has its story text', () => {
  for (const [world, deck] of Object.entries(ENCOUNTER_DECKS))
    for (const c of deck) assert.ok(c.flavor?.length > 20, `${world}: ${c.name}`);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { norseEncounters } from '../src/data/encounters/norseEncounters.js';
import { spanishFortEncounters } from '../src/data/encounters/valleyEncounters.js';
import { NORSE_DARKNESS } from '../src/data/norseDarkness.js';
import { SPANISH_DARKNESS } from '../src/data/spanishDarkness.js';
import { NORSE_ARTIFACTS } from '../src/data/items/norseItems.js';
import { SPANISH_ARTIFACTS } from '../src/data/items/valleyItems.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { CHALLENGES } from '../src/data/challengeDecks.js';
import { challengeDarkness } from '../src/utils/challenge.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { existsSync } from 'node:fs';

// The card lists printed in the five supplements Bryan scanned on 31 December 2026: name -> copies.
const list = (...names) => names.map((n) => (Array.isArray(n) ? n : [n, 1]));
const PRINTED = [
  [norseEncounters, list(["A Trickster's Mischief", 2], ['Mystic Illusions', 2], 'The Forever Curse', 'Trail of Gold', 'Mists of Niflheim', 'Underworld Rumble', 'Ashen Sky', 'Birth, Death, Rebirth', 'A Laughing God', "Loki's Enchantment", 'Trust No One', 'Not What it Appears', 'Frosts of Jotunheim'), 15],
  [spanishFortEncounters, list(['Ritual Sacrifice', 2], ['Crumpled Armor', 2], 'Blood Bond', 'To the Death', 'Hidden Hex Bag', 'Burial Rites', 'Molted Skins', 'Tower of Skulls', 'Mounds of Bone', 'A Blood Red Sky', 'Buried Alive', '"They\'re Everywhere!"', 'Hallucinogenic Darts'), 15],
  [NORSE_DARKNESS, list(['Cold Fury', 2], 'Crack of Thunder', 'Uncontrolled Rage', 'Icy Vengeance', 'A Bitter Cold', 'Sinister Illusions'), 7],
  [SPANISH_DARKNESS, list(["Shadow's Grip", 2], 'Under Siege', 'Losing Yourself to Madness', 'Shadows Within', 'Fallen Empire', 'Cursed by the Gods'), 7],
  [SPANISH_ARTIFACTS, list(['Navigation Charts', 2], ["Guard's Plate", 2], 'Tower Key', 'Ring of Renada', 'Dungeon Map', 'Sword of Castigor', "Sailor's Holy Book", "Captain's Pipe", "Interrogator's Gloves", 'Spanish Dog Armor', "Mask of Qua'telal", 'Blood Chalice', 'Seahold Lantern'), 15],
  [NORSE_ARTIFACTS, list(['Hellborn Axe', 2], ['Song of Death', 2], "Andvari's Ring", 'Fenris Furs', 'Demon Helm', 'Mark of the Hellborn', 'Thunderforged Hammer', 'Thunderforged Helm', 'Feljeagor Battle Axe', 'Thunderforged Plate', 'Underworld Shield', 'Boots of Battle', 'Song of the Unknown'), 15],
];
test('the five card supplements match their printed card lists', () => {
  for (const [deck, names, total] of PRINTED) {
    for (const [name, n] of names) assert.deepEqual(deck.filter((c) => c.name === name).map((c) => c.copies || 1), [n], name);
    assert.equal(names.reduce((a, [, n]) => a + n, 0), total);
  }
  for (const deck of [NORSE_ARTIFACTS, SPANISH_ARTIFACTS]) for (const c of deck.slice(0, 13)) assert.ok(existsSync(`public/assets/images/cards/${c.id}.webp`), c.name);
});
test('Darkness Released only comes up in Challenge Missions', () => {
  for (const deck of [NORSE_DARKNESS, SPANISH_DARKNESS, DARKNESS_CARDS]) assert.ok(!deck.some((c) => c.name === 'Darkness Released'));
  for (const c of Object.values(CHALLENGES)) assert.equal(challengeDarkness(c, (() => { let i = 0; return () => (i++ ? 0.9999 : 0); })()).name, 'Darkness Released');
});
test('the Underworld Shield makes other Armor 1 better', () => {
  const item = (name) => NORSE_ARTIFACTS.find((c) => c.name === name), armor = (gear) => calculateCurrentStats({ heroClass: 'Gunslinger', stats: {}, gear }).stats.Armor;
  assert.equal(armor({ 'Off Hand': item('Underworld Shield') }), '6+');
  assert.equal(armor({ 'Off Hand': item('Underworld Shield'), Torso: item('Thunderforged Plate') }), '4+');
});

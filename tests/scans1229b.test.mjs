import test from 'node:test';
import assert from 'node:assert/strict';
import { gearCards } from '../src/data/items/gearCards.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { personalItems } from '../src/data/items/personalItems.js';
import { personalDeck } from '../src/data/items/personalDecks.js';
import { copiesOf } from '../src/data/items/itemCopies.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { FORTRESS_DARKNESS, FORTRESS_DREAD } from '../src/data/fortressDarkness.js';
import { darknessDeckFor, dreadDeckFor, homeDeck, freshDread } from '../src/utils/homeDecks.js';
import { ENCOUNTER_DECKS, advancedEncounter } from '../src/data/encounters/index.js';
import { passageEncounters } from '../src/data/encounters/bellyEncounters.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { drawableWorlds, playsAs } from '../src/data/worldCards.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { applyUpgrade, canAttach } from '../src/utils/upgradeSlots.js';
import { itemCatalog } from '../src/utils/itemCatalog.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';

const n = (cards) => cards.reduce((a, c) => a + (c.copies || 1), 0);
const F = 'Forbidden Fortress';

test('Forest, Belly and Fortress decks hold what was scanned', () => {
  const held = (w) => otherWorldArtifacts.filter((i) => i.world === w).reduce((a, i) => a + copiesOf(i, 'OW'), 0);
  assert.deepEqual([held(F), held('Forest of the Dead'), held('Belly of the Beast')], [91, 35, 56]);
  assert.deepEqual([n(MAP_DECKS['Forest of the Dead']), n(MAP_DECKS['Belly of the Beast'])], [18, 25]);
  const feudal = gearCards.filter((g) => g.feudal);
  assert.deepEqual([feudal.length, feudal.reduce((a, g) => a + copiesOf(g), 0)], [80, 90]);
  for (const i of [...feudal, ...personalItems.filter((p) => p.tags.includes('Feudal')), ...otherWorldArtifacts.filter((x) => /^(Forest of|Belly of)/.test(x.world || ''))]) assert.ok(cardPicture(i.id), i.id);
  for (const w of ['Forest of the Dead', 'Belly of the Beast']) for (const c of MAP_DECKS[w]) if (c.advancedEncounter) assert.ok(advancedEncounter(c.advancedEncounter.name, ENCOUNTER_DECKS[w]), c.name);
  assert.ok(passageEncounters.length >= 15);
});

test('the Fortress keeps its own Darkness, Growing Dread and Gear', () => {
  assert.deepEqual([n(FORTRESS_DARKNESS), n(FORTRESS_DREAD)], [49, 16]);
  assert.equal(darknessDeckFor(homeDeck(F, null)), FORTRESS_DARKNESS);
  assert.notEqual(darknessDeckFor(homeDeck('Mines', null)), FORTRESS_DARKNESS);
  // Going through a Gate does not change the decks.
  assert.equal(dreadDeckFor(homeDeck('Jargono', { active: true, mission: { home: F } })), FORTRESS_DREAD);
  assert.ok(freshDread([], F).every((c) => c.home === F));
  assert.ok(gearCards.filter((g) => g.feudal).every((g) => g.noDraw));
  assert.deepEqual([personalDeck('Assassin').cards.length, personalDeck('Gunslinger').cards.some((c) => c.tags.includes('Feudal'))], [19, false]);
});

test('a World card can borrow another World', () => {
  assert.equal(playsAs('Fire Caves') === 'Fire Caves', false);
  for (const w of drawableWorlds()) assert.ok(MAP_DECKS[w.name] || w.name === 'Trederra', w.name);
});

test('new Upgrades give their bonus where they fit', () => {
  const get = (id) => gearCards.find((g) => g.id === id);
  const hat = { id: 'h', name: 'Hat', slot: 'Hat', tags: ['Clothing', 'Hat'], upgradeSlots: 1 };
  assert.ok(canAttach(get('ff_horse_hair_mustache'), hat));
  assert.ok(!canAttach(get('ff_weapon_poison'), hat));
  assert.equal(calculateCurrentStats({ stats: {}, Grit: 2, gear: { Head: applyUpgrade(hat, get('ff_horse_hair_mustache')) } }).stats.Grit, 3);
  const names = itemCatalog().filter((e) => e.from === 'Fortress Gear deck').length;
  assert.equal(names, 80);
});

test('every new weapon can attack', () => {
  const armed = [...gearCards, ...otherWorldArtifacts].filter((i) => (i.feudal || /^(forest|belly)_/.test(i.id)) && ['Hand Weapon', 'Gun', 'Bow'].includes(i.slot));
  for (const i of armed) assert.ok(WEAPONS[i.id], i.id);
});

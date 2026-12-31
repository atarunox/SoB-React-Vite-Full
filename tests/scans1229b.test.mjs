import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { HERO_DECKS } from '../src/data/heroDecks.js';
import { deckOf, keepDrawn, owedDraws, startDraw, useStamp } from '../src/utils/heroDecks.js';
import { ALLY_CARDS, ALLY_SPECIALTIES, ALLY_WEAPONS } from '../src/data/allies.js';
import { allyNumbers, growUp, startRoll } from '../src/utils/allies.js';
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

test('Fortress Hero decks: Elemental Magik, Battle Tactics and Ninja Clans', () => {
  const size = (d) => HERO_DECKS[d].cards.length;
  assert.deepEqual(['fire', 'wind', 'water', 'earth', 'warrior', 'daimyo', 'clan'].map(size), [8, 8, 8, 8, 10, 8, 4]);
  const images = Object.values(HERO_DECKS).flatMap((d) => d.cards.map((c) => c.image));
  assert.equal(new Set(images).size, images.length - 18); // Five Gifts of the Gods and thirteen Team Abilities come twice.
  for (const i of images) assert.ok(existsSync('public' + i), i);
  const ninja = { id: 'n', heroClass: 'Assassin', stats: { Lore: 3 } };
  const owed = owedDraws(ninja)[0], draw = startDraw(ninja, owed.key, 'clan', [ninja]);
  assert.equal(draw.deckDraw.ids.length, 4);
  const clan = keepDrawn({ ...ninja, ...draw }, ['sobara-masters']);
  assert.equal(calculateCurrentStats({ ...ninja, ...clan }).stats.Lore, 4);
  assert.equal(deckOf({ heroClass: 'Sorceress' })[0].cost, 2);
  // Once per Adventure lasts until the next Mission.
  const mission = (id) => ({ adventure: { active: true, turn: 1, mission: { id } } }), card = deckOf({ ...ninja, ...clan })[0];
  assert.equal(useStamp(card, mission('a')), useStamp(card, { ...mission('a'), field: { groups: [1], fightId: 'f' } }));
  assert.notEqual(useStamp(card, mission('a')), useStamp(card, mission('b')));
});

test('Fortress Allies fight with what their cards say', () => {
  const al = (card, more = {}) => ({ uid: 'u', card, kind: 'advanced', upgrades: [], mutations: [], health: 6, sanity: 5, ...more });
  assert.deepEqual(allyNumbers(al('conscript', { swapped: true })).weapons, ['ally_ashigaru_rifle']);
  assert.deepEqual([allyNumbers(al('conscript', { specialty: 'wrestler' })).health, allyNumbers(al('conscript', { specialty: 'wrestler' })).stats.Combat], [12, 4]);
  assert.equal(allyNumbers(al('ronin', { mutations: [3] })).resistance, 2);
  assert.equal(allyNumbers(al('ronin', { specialty: 'mutant_ronin', mutations: [3, 5] })).health, 12);
  assert.equal(startRoll(al('ronin', { specialty: 'mutant_ronin' }), 2).startRoll, 'ronin');
  assert.equal(startRoll(al('ronin', { specialty: 'mutant_ronin' }), 5).mutations[0], 3);
  assert.equal(allyNumbers(al('ronin', { upgrades: [6] })).stats.Armor, '4+');
  assert.equal(growUp(al('monkey', { specialty: 'wild_monkey', xp: 2 })).xp, 0);
  for (const s of ALLY_SPECIALTIES) assert.ok(existsSync('public' + s.image), s.id);
  for (const c of Object.values(ALLY_CARDS)) for (const side of [c.basic, c.advanced, c.upgrades, c.mutations]) if (side?.image) assert.ok(existsSync('public' + side.image), side.image);
  for (const w of ALLY_WEAPONS) assert.ok(WEAPONS[w.id], w.id);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { epicEnemies } from '../src/data/enemyCards/epicEnemies.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { NORSE_DARKNESS, NORSE_DREAD } from '../src/data/norseDarkness.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { libraryEncounters, norseEncounters } from '../src/data/encounters/norseEncounters.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { TILE_PIECES, TILE_TURNS } from '../src/data/maps/tilePieces.js';
import { LIBRARY_ARTIFACTS, NORSE_ARTIFACTS, NORSE_GEAR } from '../src/data/items/norseItems.js';
import { RIVAL_DECKS } from '../src/data/enemies/rivalCards.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { existsSync } from 'node:fs';
import { fullDeck } from '../src/data/deckCopies.js';
import { darknessDeckFor, dreadDeckFor, lootDeckFor, scavengeDeckFor } from '../src/utils/homeDecks.js';
import { encounterDeckOf, mapDeckOf } from '../src/utils/worldDecks.js';
import { LIBRARY, NORSE, otherWorlds, setCombined } from '../src/utils/themes.js';
import { drawThreat, threatPool } from '../src/utils/threatDraw.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { MODES } from '../src/data/adventureModes.js';
import { planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';
import { archiveOf, knowledgeOf } from '../src/utils/archive.js';

const sheets = Object.groupBy([...officialEnemies, ...epicEnemies], (e) => e.world || 'Mines');
const posse = (n) => Array.from({ length: n }, (_, i) => ({ id: String(i), level: 1 }));

test('the Norse Lands play with their own decks', () => {
  assert.equal(darknessDeckFor(NORSE), NORSE_DARKNESS);
  assert.equal(dreadDeckFor(NORSE), NORSE_DREAD);
  assert.equal(fullDeck(NORSE_DREAD).length, 8);
  assert.equal(fullDeck(NORSE_DARKNESS).length, 30); // 15 Norse, 4 Greek Champion, 4 Prometheon and 7 Depths of Darkness
  assert.deepEqual([scavengeDeckFor(NORSE).reduce((n, c) => n + (c.copies || 1), 0), lootDeckFor(NORSE).length, lootDeckFor(LIBRARY).length], [8, 8, 8]);
  assert.deepEqual(otherWorlds(NORSE, ['Jargono'], false), [LIBRARY]);
  for (const name of ['Shadow and Myth', 'Battles of Legend', "Hero's Hubris"]) for (const deck of [DARKNESS_CARDS, NORSE_DARKNESS]) assert.ok(deck.some((c) => c.name === name), name);
});

test('The Library stays apart from the older Targa Plateau until the DM joins them', () => {
  try {
    setCombined({});
    assert.ok(!mapDeckOf('Targa Plateau').some((c) => c.name === 'Codex Storage') && !mapDeckOf(LIBRARY).some((c) => c.name === 'The Orb Room'));
    setCombined({ combineTarga: true });
    assert.equal(mapDeckOf(LIBRARY).length, MAP_DECKS[LIBRARY].length + MAP_DECKS['Targa Plateau'].length);
  } finally { setCombined({}); }
});

test('every advanced Encounter on a Norse or Library Map card is in that deck, and every tile has a picture', () => {
  for (const world of [NORSE, LIBRARY]) for (const card of MAP_DECKS[world]) {
    if (card.advancedEncounter) assert.ok(encounterDeckOf(world).some((e) => e.name === card.advancedEncounter.name), card.advancedEncounter.name);
    assert.ok(existsSync('public' + card.image), card.image);
    for (const id of TILE_TURNS[card.id] || [card.id]) { assert.ok(TILE_PIECES[id], id); assert.ok(existsSync(`public/assets/images/tiles/${id.split('_')[0]}/${id}.webp`), id); }
  }
});

test('Ragnarok Encounters only come up in the Ragnarok Adventure', () => {
  const stamped = norseEncounters.filter((c) => c.stamp).map((c) => c.name);
  assert.equal(stamped.length, 6);
  assert.ok(!ENCOUNTER_DECKS[NORSE].some((c) => stamped.includes(c.name)));
  assert.deepEqual(MODES.find((m) => m.id === 'ragnarok').deck.map((c) => c.name), stamped);
  assert.equal(new Set([...norseEncounters, ...libraryEncounters].map((c) => c.id)).size, norseEncounters.length + libraryEncounters.length);
});

test('Norse Threats draw Norse Enemies, with the changes printed on the card', () => {
  for (const level of ['low', 'medium', 'high', 'epic']) for (let i = 0; i < 60; i++) {
    const card = drawThreat(NORSE, level, sheets, 4, false);
    assert.ok(card?.enemies.length, level);
  }
  const build = (level, name, heroes = 4) => buildThreatGroups(printedThreats.find((c) => c.world === NORSE && c.level === level && c.name === name), NORSE, sheets, posse(heroes));
  const plain = Number(build('low', '1 Hell Bear')[0].baseStats.health);
  assert.equal(Number(build('low', '1 Hell Bear (Corrupted)')[0].baseStats.health), plain - 3);
  const marauder = Number(build('medium', '6 Hellborn Marauders')[0].baseStats.health);
  assert.equal(Number(build('high', '6 Hellborn Marauders')[0].baseStats.health), marauder * 2);
  assert.equal(Number(build('high', '1 Lesser Frost Giant')[0].baseStats.health), 18);
  const [troll] = build('low', '1 Troll');
  assert.equal(troll.traits.length, 1);
  assert.ok(troll.baseStats.abilities.some((a) => /^Regeneration \(2\)/.test(a)) && !troll.baseStats.abilities.some((a) => /^Regeneration \(3\)/.test(a)));
  const [hunter] = build('low', 'D3 Centurion Hunters');
  assert.equal(Number(hunter.baseStats.move), 6);
  assert.ok(build('high', '3 Trun Gladiators')[0].baseStats.arenaTraining);
  assert.ok(build('high', '12 Gremians')[0].baseStats.ambush);
});

test('half of the Rival Enemies get a Specialty card each, all different', () => {
  for (const [who, heroes] of [['Viking Raiding Party', 6], ['Conquistadors', 6], ['Samurai War Party', 6]]) {
    const card = printedThreats.find((c) => c.level === 'epic' && c.name === `6 ${who} Rival Enemies`);
    const groups = buildThreatGroups(card, card.world, sheets, posse(heroes)), drawn = groups.flatMap((g) => g.traits.map((t) => t.name));
    assert.deepEqual([groups.reduce((n, g) => n + g.count, 0), drawn.length, new Set(drawn).size], [6, 3, 3], who);
  }
  const doc = Object.values(RIVAL_DECKS).flatMap((d) => d.cards);
  assert.equal(doc.length, 33);
});

test('Norse items have a picture each, and Gear knows its home', () => {
  for (const it of [...NORSE_GEAR, ...NORSE_ARTIFACTS, ...LIBRARY_ARTIFACTS]) assert.ok(cardPicture(it.id) && existsSync('public' + cardPicture(it.id)), it.id);
  assert.ok(NORSE_GEAR.every((g) => g.gearHome === NORSE && g.noDraw));
});

const run = async (card, rolls, board) => {
  const next = [...rolls];
  return runPlan({ plan: planCard(card), heroes: posse(2).map((h) => ({ ...h, name: h.id, currentHealth: 10, maxHealth: 10, currentSanity: 10, maxSanity: 10, stats: { Lore: 1, Spirit: 1, Agility: 1, Strength: 1 }, willpower: '4+' })),
    picks: {}, ui: { roll: async (n) => Array.from({ length: n }, () => next.shift() ?? 1) }, board: { ...board } });
};
test('Archive markers are counted by the cards that add them and use them', async () => {
  const keepers = await run(libraryEncounters.find((c) => c.name === 'Keepers of the Network'), [1, 5], { archive: 2 });
  assert.equal(keepers.archive, 1);
  assert.deepEqual([archiveOf({ archive: 7 }), knowledgeOf({ active: true, archive: 7, libraryKnowledge: 2 }), knowledgeOf({ active: false, archive: 11, libraryKnowledge: 2 })], [7, 2, 4]);
  const swap = await run(NORSE_DREAD.find((c) => c.name === 'Beyond the Dreams of Man'), [], {});
  assert.equal(swap.swap, true);
});

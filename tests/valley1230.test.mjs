import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spanishFortEncounters, valleyEncounters } from '../src/data/encounters/valleyEncounters.js';
import { SPANISH_DARKNESS, SPANISH_DREAD } from '../src/data/spanishDarkness.js';
import { SPANISH_SCAVENGE } from '../src/data/scavengeCards.js';
import { SPANISH_ARTIFACTS, SPANISH_GEAR, VALLEY_ARTIFACTS } from '../src/data/items/valleyItems.js';
import { ENCOUNTER_DECKS, advancedEncounter } from '../src/data/encounters/index.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { TILE_PIECES, TILE_TURNS } from '../src/data/maps/tilePieces.js';
import { picturedCards } from '../src/data/items/cardPictures.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { fullDeck } from '../src/data/deckCopies.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { epicEnemies } from '../src/data/enemyCards/epicEnemies.js';
import { THREAT_LEADERS, applyLeader } from '../src/data/enemies/threatLeaders.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { MODES } from '../src/data/adventureModes.js';
import { drawThreat, quantity, sheetStats, threatPool } from '../src/utils/threatDraw.js';
import { planCard } from '../src/utils/cardPlan.js';
import { NORSE, SPANISH, VALLEY, LIBRARY, deckWorlds, otherWorlds, setCombined, themeOf } from '../src/utils/themes.js';
import { darknessDeckFor, dreadDeckFor, homeDeck, lootDeckFor, scavengeDeckFor } from '../src/utils/homeDecks.js';
import { encounterDeckOf, mapDeckOf } from '../src/utils/worldDecks.js';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { expandLoot } from '../src/utils/drawRewards.js';
import { tileCard, pieceOf } from '../src/utils/tileCards.js';
import { spellDecksFor } from '../src/data/enemies/spellDecks.js';

const plains = (rules = []) => rules.map((r) => r.plain).filter(Boolean);
const understood = (card, choice = null) => {
  const branch = choice === null ? card : card.choices[choice];
  const p = planCard(card, { choice }), known = plains(branch.rules || branch.effects);
  assert.ok(p.steps.length + p.triggers.length, card.name);
  for (const s of [...p.steps, ...p.triggers.flatMap((t) => t.steps)]) if (s.note) assert.ok(known.includes(s.note) || !branch.rules, `${card.name}: ${s.note}`);
};

test('the decks hold as many cards as Bryan scanned', () => {
  assert.equal(fullDeck(valleyEncounters).length, 27); // 6 of them City of Gold
  assert.equal(fullDeck(spanishFortEncounters).length, 38);
  assert.equal(fullDeck(SPANISH_DARKNESS).length, 16);
  assert.equal(fullDeck(SPANISH_DREAD).length, 8);
  assert.equal(SPANISH_SCAVENGE.length, 8);
  assert.equal(lootDeckFor(SPANISH).length, 8);
  assert.equal(fullDeck(VALLEY_ARTIFACTS).length, 34);
  assert.equal(fullDeck(SPANISH_ARTIFACTS).length, 32);
  assert.equal(fullDeck(SPANISH_GEAR).length, 43);
  assert.deepEqual([VALLEY, SPANISH].map((w) => fullDeck(MAP_DECKS[w]).length), [10, 11]);
});

test('every card can be carried out', () => {
  for (const card of [...valleyEncounters, ...spanishFortEncounters, ...SPANISH_DARKNESS, ...SPANISH_DREAD, ...SPANISH_SCAVENGE])
    if (card.choices) card.choices.forEach((_, i) => understood(card, i)); else understood(card);
});

test('every Map card has its picture, board tile and Advanced Encounter', () => {
  for (const w of [VALLEY, SPANISH]) for (const c of MAP_DECKS[w]) {
    assert.ok(fs.existsSync('public' + c.image), c.image);
    const ids = TILE_TURNS[c.id] || [c.id];
    for (const id of ids) { assert.ok(TILE_PIECES[id], id); assert.ok(fs.existsSync(`public/assets/images/tiles/${id.split('_')[0]}/${id}.webp`), id); }
    if (c.advancedEncounter) assert.ok(advancedEncounter(c.advancedEncounter.name, ENCOUNTER_DECKS[w]), c.advancedEncounter.name);
  }
});

test('every new item is in the app with its picture, and keeps to its own deck', () => {
  for (const it of [...VALLEY_ARTIFACTS, ...SPANISH_ARTIFACTS, ...SPANISH_GEAR]) assert.ok(picturedCards.includes(it.id) && fs.existsSync(`public/assets/images/cards/${it.id}.webp`), it.id);
  assert.equal(otherWorldArtifacts.filter((a) => a.world === VALLEY).length, VALLEY_ARTIFACTS.length);
  assert.ok(SPANISH_GEAR.every((g) => gearCards.some((x) => x.id === g.id) && g.noDraw && g.gearHome === SPANISH));
});

test('four settings: each keeps its own decks', () => {
  assert.deepEqual([SPANISH, VALLEY, NORSE, LIBRARY, 'Jargono', 'Targa Plateau', 'Forest of the Dead'].map(themeOf), [SPANISH, SPANISH, NORSE, NORSE, 'Mines', 'Mines', 'Forbidden Fortress']);
  assert.equal(darknessDeckFor(SPANISH), SPANISH_DARKNESS);
  assert.equal(dreadDeckFor(SPANISH), SPANISH_DREAD);
  assert.equal(scavengeDeckFor(SPANISH), SPANISH_SCAVENGE);
  assert.equal(homeDeck(VALLEY, { active: true, mission: { home: SPANISH } }), SPANISH);
  assert.deepEqual(otherWorlds(SPANISH, ['Jargono'], false), [VALLEY]);
  // Not scanned yet: empty, never the Western cards.
  for (const deck of [darknessDeckFor(NORSE), dreadDeckFor(NORSE), scavengeDeckFor(NORSE), encounterDeckOf(NORSE), mapDeckOf(LIBRARY), threatPool(NORSE, 'low').cards]) assert.equal(deck.length, 0);
});

test('Jargono and the Valley stay apart until the DM joins them', () => {
  const names = (deck) => new Set(deck.map((c) => c.name));
  try {
    setCombined({});
    assert.deepEqual(deckWorlds('Jargono'), ['Jargono']);
    assert.ok(!names(encounterDeckOf(VALLEY)).has('Tribal Border') && !names(encounterDeckOf('Jargono')).has('Bog Gas'));
    assert.ok(threatPool('Jargono', 'low').cards.every((c) => c.world === 'Swamps of Jargono'));
    assert.ok(threatPool(VALLEY, 'low').cards.every((c) => c.world === VALLEY));
    assert.equal(depthChart(VALLEY), null);
    setCombined({ combineJargono: true });
    for (const w of ['Jargono', VALLEY]) {
      assert.ok(names(encounterDeckOf(w)).has('Tribal Border') && names(encounterDeckOf(w)).has('Bog Gas'), w);
      assert.equal(mapDeckOf(w).length, MAP_DECKS.Jargono.length + MAP_DECKS[VALLEY].length);
      assert.deepEqual([...new Set(threatPool(w, 'low').cards.map((c) => c.world))].sort(), ['Swamps of Jargono', VALLEY]);
    }
    assert.ok(depthChart(VALLEY));
    assert.deepEqual(deckWorlds('Targa Plateau'), ['Targa Plateau']);
    // A Valley tile drawn while in Jargono still finds its own picture.
    const row = { key: 'valley_burial_crypt', name: 'Burial Crypt', world: 'Jargono' };
    assert.equal(tileCard(row).id, 'valley_burial_crypt');
    assert.equal(pieceOf(row).id, 'valley_burial_crypt');
  } finally { setCombined({}); }
});

test('City of Gold Encounters only come with that Adventure', () => {
  assert.ok(!ENCOUNTER_DECKS[VALLEY].some((c) => c.stamp));
  assert.deepEqual(MODES.find((m) => m.id === 'cityOfGold').deck.length, 6);
});

test('Spanish Fort Threats: only Spanish Fort cards, and Rivals come in the right number', () => {
  const sheets = { Mines: [...officialEnemies, ...epicEnemies] };
  assert.deepEqual([0.1, 0.9].map((r) => quantity('3|4', () => r)), [3, 4]);
  const own = new Set(printedThreats.filter((c) => themeOf(c.world) === SPANISH).map((c) => c.name));
  for (const world of [SPANISH, VALLEY]) for (const level of ['low', 'medium', 'high', 'epic']) for (let i = 0; i < 60; i++) {
    const card = drawThreat(world, level, sheets, { low: 2, medium: 4, high: 6, epic: 4 }[level], false, Math.random, undefined, SPANISH);
    assert.ok(card, world + level);
    for (const n of card.name.split(' + ')) assert.ok(own.has(n), n);
  }
});

test('leaders on the reference cards change their sheet', () => {
  const S = { Mines: [...officialEnemies, ...epicEnemies] };
  const pair = (name) => { const base = sheetStats(S, 'Mines', THREAT_LEADERS[name].sheet, false, 4); return [base, applyLeader(structuredClone(base), name, 4)]; };
  const [guard, master] = pair('Temple Master');
  assert.equal(master.health - guard.health, 20); assert.equal(master.combat - guard.combat, 2); assert.equal(master.initiative - guard.initiative, 1);
  const [beast, wild] = pair('Wild Croxin Beast');
  assert.equal(wild.health, Math.ceil(beast.health / 2)); assert.equal(wild.melee.toHit, '5+');
  const ids = (n) => spellDecksFor({ baseStats: sheetStats(S, 'Mines', n, false, 3) }).map((d) => d.id);
  assert.deepEqual(ids('Dark Acolytes'), ['arcane']); assert.deepEqual(ids('Dread Inquisitors'), ['dreadPlague']); assert.ok(ids("Serpent King on Ki'tarri Beast").includes('formation'));
});

test('"Good Find!" rolls its D8 and draws from the right deck', () => {
  const deck = { drawGear: () => ({ id: 'g', name: 'G' }), drawOtherWorldArtifact: (w) => ({ id: w, name: w }), drawMineArtifact: () => ({ id: 'mine', name: 'mine' }) };
  const card = lootDeckFor(SPANISH).find((c) => /^Good Find/.test(c.name)), at = (die, world) => expandLoot(deck, card, 'x', world, () => (die - 0.5) / 8);
  assert.match(at(2, SPANISH).name, /Gain D3 Dark Stone/);
  assert.equal(at(5, SPANISH).id, 'g'); assert.equal(at(8, SPANISH).id, SPANISH);
  assert.equal(at(5, VALLEY).id, VALLEY); assert.equal(at(8, VALLEY).id, 'g');
});

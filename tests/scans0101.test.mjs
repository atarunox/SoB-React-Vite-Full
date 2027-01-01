// The cards Bryan scanned in the afternoon of 1 January 2027.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { removeTrait } from '../src/utils/enemyTraitCards.js';
import { setRivalLevel } from '../src/utils/rivals.js';
import { threatArtId, threatImage } from '../src/utils/threatArt.js';
import { castNext, spellDecksFor, spend } from '../src/data/enemies/spellDecks.js';
import { HIDEOUS_MUTATIONS } from '../src/data/enemies/scaffordCards.js';
import { threatPool } from '../src/utils/threatDraw.js';
import { CHALLENGES } from '../src/data/challengeDecks.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { itemCatalog } from '../src/utils/itemCatalog.js';

const S = { Mines: officialEnemies };
const heroes = (n, level = 1) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, level }));
const find = (name, more = {}) => printedThreats.find((c) => c.name === name && Object.entries(more).every(([k, v]) => c[k] === v));
const spawn = (name, n = 3, more = {}, level = 1) => buildThreatGroups(find(name, more), more.world || 'Mines', S, heroes(n, level));

test('each new Threat has its picture and can be fought', () => {
  const cards = [['Souls of the Damned', 'Caverns of Cynder'], ['LavaBats', 'Caverns of Cynder'], ['2 Croxin Beasts', 'Valley of the Serpent Kings'], ['D3 Croxin Beasts', 'Valley of the Serpent Kings'], ['6 Frontier Posse Rival Enemies', 'Spanish Fort'],
    ...['Shikarri Nomad Crusaders', 'Harvester Drill Team', 'Shadow Lurkers', 'Trederran Strike Team'].map((n) => [n, 'Trederra'])];
  for (const [name, world] of cards) {
    const card = find(name, { world });
    assert.ok(card, name);
    assert.ok(existsSync(new URL('../public' + threatImage(threatArtId(card)), import.meta.url)), name);
    for (const n of [1, 3, 5]) assert.ok(spawn(name, n, { world }).length, name);
  }
  const [soul] = spawn('Souls of the Damned');
  assert.deepEqual([soul.baseStats.health, soul.baseStats.damage, soul.baseStats.xp], [2, 'D6', 25]);
  const [bat] = spawn('LavaBats', 5);
  assert.deepEqual([bat.name, bat.baseStats.health, bat.baseStats.xp, bat.eliteAbilityList.length], ['LavaBats', 3, 20, 1]);
  assert.ok(threatPool('Mines', 'epic').cards.some((c) => c.name === '6 Frontier Posse Rival Enemies'), 'Rivals are in every campaign');
});

test('Hideous Mutations go on models of their own', () => {
  for (let i = 0; i < 30; i++) {
    const groups = spawn('6 Scafford Gang with 3 Hideous Mutations');
    assert.equal(groups.reduce((n, g) => n + g.count, 0), 6);
    const mutants = groups.filter((g) => g.traits.length);
    assert.equal(mutants.length, 3);
    assert.equal(new Set(mutants.map((g) => g.traits[0].name)).size, 3, 'all different');
    assert.ok(mutants.every((g) => g.count === 1));
    const hulk = mutants.find((g) => g.traits[0].name === 'Hulking Beast');
    if (hulk) {
      assert.deepEqual([hulk.modifiedStats.health, hulk.modifiedStats.combat, hulk.modifiedStats.size, hulk.modifiedStats.ranged, hulk.modifiedStats.xp, hulk.modifiedStats.xpEach], [10, 6, 'Large', null, 10, 5]);
      assert.ok(removeTrait(hulk, 'Hulking Beast').baseStats.ranged, 'taking the card off gives him his Pistols back');
    }
    const boss = spawn('Colonel Scafford and...', 3).filter((g) => g.traits.length);
    assert.ok(boss.length === 2 && boss.every((g) => g.name === 'Scafford Gang'));
  }
  assert.equal(HIDEOUS_MUTATIONS.length, 8);
});

test('the Rival Specialty setting is none, half or all', () => {
  const special = () => spawn('6 Frontier Posse Rival Enemies').filter((g) => g.traits.length).length;
  assert.equal(special(), 3);
  setRivalLevel({ rivalCards: 'common' }); assert.equal(special(), 0);
  setRivalLevel({ rivalCards: 'heroic' }); assert.equal(special(), 6);
  setRivalLevel({}); assert.equal(special(), 3);
});

test('the Heretic Preacher casts until his Unholy Faith runs out', () => {
  const sheet = officialEnemies.find((e) => e.name === 'Heretic Preacher');
  const group = { baseStats: { abilities: sheet.abilities }, eliteAbilityList: [] };
  const deck = spellDecksFor(group).find((d) => d.id === 'sermon');
  assert.equal(deck.points, 3);
  assert.equal(spellDecksFor({ ...group, eliteAbilityList: [{ text: sheet.eliteAbilities[1] }] }).find((d) => d.id === 'sermon').points, 4);
  for (let i = 0; i < 50; i++) {
    let at = null, spent = 0;
    while (!at || at.left > 0) {
      at = castNext(deck, at);
      if (at.tooMuch == null) spent += deck.cards.find((c) => c.id === at.card).cost;
    }
    assert.ok(spent <= 3 && new Set(at.used).size === at.used.length);
  }
  assert.deepEqual(spend({ id: 'x', cost: 2 }, 1), { card: 'x', used: ['x'], left: 0, tooMuch: 1 });
});

test('the other cards are in the right decks', () => {
  assert.ok(CHALLENGES.hell_bound.darkness.some((c) => c.name === 'Unholy Malediction'));
  assert.ok(!DARKNESS_CARDS.some((c) => c.name === 'Unholy Malediction'), 'a Challenge card never mixes in');
  assert.ok(DARKNESS_CARDS.some((c) => c.name === 'Gunfight'));
  for (const id of ['prospectors_hat', 'dead_mans_cards', 'mine_curlys_pick_axe', 'void_secret_tendrils_of_time', 'vsk_juan_delgados_map', 'vsk_juan_delgados_telescope', 'vsk_juan_delgados_journal'])
    assert.ok(cardPicture(id), id);
});

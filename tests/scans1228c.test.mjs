import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { ITEM_EFFECTS } from '../src/data/attackEffects.js';
import { attachUpgrade } from '../src/utils/upgradeSlots.js';
import { hasKeyword } from '../src/utils/keywords.js';
import { figures } from '../src/utils/battle.mjs';
import { threatPool } from '../src/utils/threatDraw.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { pieceOf } from '../src/utils/tileLayout.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';

const ENEMY_CARDS = { Mines: officialEnemies };

const posse = (n) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, name: 'H' + i, level: 1, class: 'Gunslinger' }));

test('both Mines map sets are in the deck', () => {
  const deck = MAP_DECKS.Mines, copies = (name) => deck.find((c) => c.name === name).copies || 1;
  assert.equal(deck.length, 50);
  assert.equal(copies('A Rail Tunnel') + copies('A Mining Room'), 8);
  assert.equal(copies('A Rail Split'), 3);
  assert.equal(copies('Cross Passage'), 3);
  assert.equal(copies('The Vault'), 1);
  assert.notEqual(pieceOf({ key: 'blasted_cavern', world: 'Mines' }, 0).id, pieceOf({ key: 'blasted_cavern', world: 'Mines' }, 1).id);
  assert.ok(deck.find((c) => c.id === 'void_dance_chamber').note.includes('Cross Path Passage'));
});

test('the Targa Threat deck has its 21 cards and every one builds a Fight', () => {
  const { world, cards } = threatPool('Targa Plateau', 'low');
  assert.equal(world, 'Targa Plateau');
  assert.equal(cards.reduce((n, c) => n + c.copies, 0), 21);
  for (const c of cards) for (const n of [2, 4, 6]) assert.ok(buildThreatGroups(c, world, ENEMY_CARDS, posse(n)).length, c.name + ' ' + n);
  const card = cards.find((c) => c.name === 'Damaged Guardian');
  for (const [n, wounds] of [[2, 25], [4, 15], [6, 5]]) {
    const [g] = buildThreatGroups(card, world, ENEMY_CARDS, posse(n)), [f] = figures(g);
    assert.equal(g.count, 1);
    assert.equal(f.max - f.hp, wounds);
  }
  const pylons = cards.find((c) => c.name === 'Targa Pylons');
  assert.equal(buildThreatGroups(pylons, world, ENEMY_CARDS, posse(6))[0].manualExtraElite, 1);
});

test('the new Gear cards are in the deck with pictures and working rules', () => {
  const ids = ['trusty_axe', 'repeating_hold_out_pistol', 'gear_trusty_pistol', 'rune_of_the_traveler', 'rune_of_shadows', 'rune_of_darkness', 'crisp_rose', 'dusty_poncho', 'straight_razor', 'knuckle_dusters', 'silver_buckle', 'lucky_bowler'];
  for (const id of ids) {
    assert.ok(gearCards.some((c) => c.id === id), id);
    assert.ok(fs.existsSync('public' + cardPicture(id)), id);
  }
  assert.deepEqual(ITEM_EFFECTS.straight_razor[0].cost, { corruptionHits: 1 });
  const own = (id) => ({ ...gearCards.find((c) => c.id === id), id: id + '::1' });
  const hero = { darkStone: 2, inventory: [own('rune_of_the_traveler')], gear: { Shoulders: own('dusty_poncho') } };
  assert.equal(hasKeyword(hero, 'Traveler'), false);
  const after = { ...hero, ...attachUpgrade(hero, 'rune_of_the_traveler::1', 'dusty_poncho::1') };
  assert.equal(after.darkStone, 0);
  assert.equal(after.gear.Shoulders.upgrades[0].mods.Move, 1);
  assert.equal(hasKeyword(after, 'Traveler'), true);
});

test('the Blasted Wastes Threat deck has its 27 cards, and 3 from the Warden pack', () => {
  const { cards } = threatPool('Blasted Wastes', 'low');
  assert.equal(cards.reduce((n, c) => n + (c.copies || 1), 0), 30);
  assert.deepEqual(cards.filter((c) => c.copies === 2).map((c) => c.name).sort(), ['Bone Scorpions', 'Sand Crabs', 'Setaris Ravagers', 'Trun Gladiators', 'Void Runners', 'Wasteland Battle', 'Wasteland Hunters', 'Wasteland Scavengers', 'Wasteland Terralisk']);
});

test('the Derelict Ship Threat deck has its 19 cards, and 1 from the Warden pack', () => {
  const { cards } = threatPool('Derelict Ship', 'low');
  assert.equal(cards.reduce((n, c) => n + (c.copies || 1), 0), 20);
  assert.deepEqual(cards.filter((c) => c.copies === 2).map((c) => c.name).sort(), ['B.E.A.C.O.N. Drones', 'Dark Stranglers', 'Necronauts', 'Setaris Ravagers', 'Shadow Lurkers']);
});

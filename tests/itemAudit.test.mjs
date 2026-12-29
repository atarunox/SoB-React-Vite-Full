import test from 'node:test';
import assert from 'node:assert/strict';
import { gearCards } from '../src/data/items/gearCards.js';
import { mineArtifacts } from '../src/data/items/mineArtifacts.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { collectGearMods } from '../src/utils/calculateStats.js';
import { getAttackOptions, applyChoices } from '../src/utils/attackOptions.js';
import { classKeywordPatch, getKeywords, hasKeyword } from '../src/utils/keywords.js';

const all = [...gearCards, ...mineArtifacts, ...otherWorldArtifacts];
const find = (name) => all.find((x) => x.name.replace(/’/g, "'") === name);

test('worn items lend their keyword without saving it', () => {
  const hero = { heroClass: 'Gunslinger', keywords: ['Showman'], gear: { Charm: find('Harthbone Necklace') } };
  assert.ok(hasKeyword(hero, 'Tribal'));
  assert.deepEqual(getKeywords(hero), ['Showman']);
  assert.ok(!hasKeyword({ ...hero, gear: {} }, 'Tribal'));
  assert.ok(!hasKeyword({ ...hero, gear: { Misc: find('Ghost Paint') } }, 'Tribal'), 'Ghost Paint must be used first');
  assert.ok(!(classKeywordPatch(hero)?.keywords || []).includes('Tribal'));
});

test('Armor printed on its own line counts', () => {
  assert.equal(collectGearMods({ Necklace: find('Amulet of Trondo') })['Spirit Armor'], '5+');
});

test('damage items added from the scans show up in attacks', () => {
  const hero = { stats: { Combat: 2, 'Ranged To-Hit': '4+' }, gear: { 'Main Hand': find('Dark Stone Pick') } };
  const melee = getAttackOptions(hero).find((o) => o.id === 'melee');
  const pick = melee.choices.find((c) => /\+1 Damage to one Combat Hit/.test(c.label));
  assert.ok(pick);
  assert.ok(applyChoices(melee, { [pick.id]: 1 }));
  const scroll = getAttackOptions({ ...hero, gear: { 'Extra 1': find('Void Scroll') } }).find((o) => /Void Scroll/.test(o.label));
  assert.equal(scroll.parts[0].critOn, scroll.parts[0].toHit);
});

test('the Mines map deck has the 71 printed cards of both sets', () => {
  assert.equal(MAP_DECKS.Mines.reduce((n, c) => n + (c.copies || 1), 0), 71);
});

test('items a hero already owns pick up corrected cards once, and keep their upgrades', async () => {
  const { ownedItemsPatch } = await import('../src/utils/ownedItems.js');
  const gloves = { id: 'derelict_ship_artifact011::old', cardId: otherWorldArtifacts.find((x) => x.name === 'Thermal Gloves').id, name: 'Thermal Gloves', rules: ['+2 Sanity.'], value: 0, weight: 1, upgradeSlots: 1, upgrades: [{ name: 'Rune' }] };
  const mine = { id: 'my_own_item', name: 'Lucky Rock', value: 5 };
  const hero = { id: 'h', gear: { Gloves: gloves, Head: null }, inventory: [mine, { ...gloves, id: 'b', cardId: 'pistol', name: 'Pistol', upgrades: undefined }] };
  const patch = ownedItemsPatch(hero);
  assert.equal(patch.gear.Gloves.value, 550);
  assert.equal(patch.gear.Gloves.id, gloves.id);
  assert.deepEqual(patch.gear.Gloves.upgrades, gloves.upgrades);
  assert.equal(patch.gear.Gloves.upgradeSlots, 1);
  assert.equal(collectGearMods(patch.gear).Sanity, 2);
  assert.equal(patch.inventory[0], mine);
  assert.equal(patch.inventory[1].upgradeSlots, 2);
  assert.equal(ownedItemsPatch({ ...hero, ...patch }), null, 'only once');
  assert.equal(ownedItemsPatch({ gear: {}, inventory: [] }), null);
  // A card corrected a second time reaches copies already on the first correction.
  const statue = ownedItemsPatch({ gear: {}, inventory: [{ id: 's', cardId: 'mine_horrific_statue', name: 'Horrific Statue', weight: 1, cardRev: 1 }] }).inventory[0];
  assert.deepEqual([statue.weight, statue.cardRev], [0, 2]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { gearCards } from '../src/data/items/gearCards.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import blacksmith from '../src/data/townLocations/FrontierTown/Blacksmith/blacksmithUpgrades.js';
import scrapArmor from '../src/data/townLocations/BlastedWastesTown/WastelandWorkshop/wastelandWorkshopArmor.js';
import glyphs from '../src/data/townLocations/FrontierTown/IndianTradingPost/indianTradingPostItems.js';
import { attachCost, attachUpgrade, canAttach, detachUpgrade, isUpgrade, looseUpgrades, placesFor, slotsNeeded, slotsRemaining, upgradeText } from '../src/utils/upgradeSlots.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { calculateCurrentStats, gearPools } from '../src/utils/calculateStats.js';
import { itemDarkStone, newItem } from '../src/utils/items.js';

const all = [...gearCards, ...otherWorldArtifacts], own = (id, extra) => ({ ...newItem(all.find((c) => c.id === id)), id, ...extra });
const mk = (o) => ({ heroClass: 'Test', level: 1, darkStone: 5, stats: { Spirit: 3, Combat: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '4+' }, gear: {}, inventory: [], ...o });

test('a Mark costs 2 Dark Stone and a slot, works from the Item it is on, and comes off without the Dark Stone', () => {
  const dead = own('mark_of_the_dead'), gun = own('pistol', { upgradeSlots: 2 }), hero = mk({ gear: { 'Main Hand': gun }, inventory: [dead, own('mark_of_the_damned')] });
  assert.deepEqual([isUpgrade(dead), attachCost(dead), slotsNeeded(dead), placesFor(hero, dead).map((i) => i.id)], [true, 2, 1, ['pistol']]);
  assert.equal(attachUpgrade({ ...hero, darkStone: 1 }, dead.id, gun.id), null);
  let h = { ...hero, ...attachUpgrade(hero, dead.id, gun.id) };
  assert.deepEqual([h.darkStone, h.inventory.length, slotsRemaining(h.gear['Main Hand']), itemDarkStone(h.gear['Main Hand'])], [3, 1, 1, 1]);
  const damage = (target) => getAttackOptions(h, { baseStats: { keywords: [target] } }).find((o) => o.type === 'ranged').parts[0].damage;
  assert.equal(damage('Undead') - damage('Beast'), 1);
  h = { ...h, ...attachUpgrade(h, 'mark_of_the_damned', gun.id) };
  assert.deepEqual([h.darkStone, slotsRemaining(h.gear['Main Hand'])], [1, 0]);
  h = { ...h, ...detachUpgrade(h, gun.id, dead.id) };
  assert.deepEqual([h.darkStone, h.inventory.map((i) => i.id), h.gear['Main Hand'].upgrades.length, looseUpgrades(h).length], [1, [dead.id], 1, 1]);
});
test('a Mark put on by an older version of the app can still move', () => {
  const hero = mk({ gear: { Mark: own('mark_of_the_void'), Coat: own('tattered_duster') } });
  const patch = attachUpgrade(hero, 'mark_of_the_void', 'tattered_duster');
  assert.deepEqual([Object.keys(patch.gear), patch.gear.Coat.upgrades[0].name], [['Coat'], 'Mark of the Void']);
});
test('Upgrades that grow with the Hero', () => {
  const coat = own('tattered_duster'), base = mk({ gear: { Coat: coat }, inventory: [own('mark_of_the_faithful'), own('targa_dark_stone_imprint')] });
  const faithful = { ...base, ...attachUpgrade(base, 'mark_of_the_faithful', coat.id) };
  assert.equal(gearPools(faithful).Health - gearPools(base).Health, calculateCurrentStats(faithful).stats.Spirit);
  assert.equal(slotsNeeded(base.inventory[1]), 2);
  const imprint = { ...base, ...attachUpgrade(base, 'targa_dark_stone_imprint', coat.id) };
  assert.equal(gearPools(imprint).Health - gearPools(base).Health, 2);
});
test('Town Upgrades go on what they say, and forged ones are marked permanent', () => {
  const find = (list, id) => ({ ...list.find((u) => u.id === id) });
  const armor = newItem(scrapArmor[0]);
  assert.ok(canAttach(find(scrapArmor, 'ww_armor_spikes'), armor));
  assert.equal(slotsNeeded(find(glyphs, 'itp_war_glyph')), 2);
  const grip = find(blacksmith, 'bs_upg_dark_stone_grip');
  assert.ok(!canAttach(grip, armor) && canAttach(grip, own('pistol')));
  const h = mk({ inventory: [grip, own('pistol')] }), done = attachUpgrade(h, grip.id, 'pistol');
  assert.equal(done.inventory[0].upgrades[0].forged, true);
  assert.equal(done.darkStone, undefined);
});
test('an attached Upgrade says what it does, and not how it was attached', () => {
  const on = (u) => { const h = mk({ darkStone: 9, inventory: [u, own('scafford_pistol')] }); return attachUpgrade(h, u.id, 'scafford_pistol').inventory[0].upgrades[0]; };
  assert.equal(upgradeText(on(own('eagle_feather'))), '+1 Agility. +2 Health.');
  assert.equal(upgradeText(on(own('mark_of_the_dead'))), '+1 Damage to Undead Enemies.');
  assert.equal(upgradeText(on({ ...glyphs.find((g) => g.id === 'itp_war_glyph') })), 'Limit 1. Once per Adventure, gain +2 Combat until the end of the turn.');
  assert.equal(upgradeText({ name: 'Old', description: '', mods: { Health: 2 } }), '+2 Health');
  for (const u of [...all.filter(isUpgrade), ...blacksmith]) assert.ok(upgradeText(u).length > 5, u.name);
});

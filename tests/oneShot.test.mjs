import test from 'node:test';
import assert from 'node:assert/strict';
import { ONE_SHOT_CARDS, ONE_SHOT_LOOT, ONE_SHOT_SCAVENGE } from '../src/data/oneShot.js';
import { annox, annoxOwner, buy, buyToken, leftInParty, listFor, makeItem, oneShotCard, oneShotOn, owned, useUp } from '../src/utils/oneShot.js';
import { startModes } from '../src/utils/adventureModes.js';
import { endAdventure } from '../src/utils/adventureEffects.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { attachUpgrade, canAttach, placesFor } from '../src/utils/upgradeSlots.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { equippedAttack, scopesFor } from '../src/utils/equippedAttack.js';
import { drawRewards } from '../src/utils/drawRewards.js';
import { LOOT_DECKS } from '../src/data/lootDecks.js';
import { SCAVENGE_CARDS } from '../src/data/scavengeCards.js';
import { itemCatalog } from '../src/utils/itemCatalog.js';
import { koStage } from '../src/utils/knockedOut.js';

const hero = (id, more = {}) => ({ id, heroClass: 'Cowboy', gold: 2000, darkStone: 12, maxHealth: 12, currentHealth: 10, maxSanity: 8, currentSanity: 8, stats: { Combat: 2, Initiative: 4, 'Ranged To-Hit': '4+', 'Melee To-Hit': '4+' }, gear: {}, inventory: [], gearPools: { Health: 0, Sanity: 0 }, ...more });
const shop = (heroes, id, card) => { const r = buy(heroes, id, card, makeItem(card), card + id + Math.random()); return r && heroes.map((h, i) => ({ ...h, ...r.heroes[i] })); };

test('One Shot is off until picked, and its cards are in no normal deck', () => {
  assert.equal(startModes([], []), null);
  assert.equal(oneShotOn({ active: true, mission: { modes: startModes(['oneShot'], []) } }), true);
  assert.equal(oneShotOn({ active: true, mission: {} }), false);
  assert.deepEqual([ONE_SHOT_LOOT.length, ONE_SHOT_SCAVENGE.length, ONE_SHOT_CARDS.length], [8, 8, 16]);
  const normal = [...Object.values(LOOT_DECKS).flat(), ...SCAVENGE_CARDS, ...itemCatalog({}).map((e) => e.card)];
  assert.ok(!normal.some((c) => c.oneShot || /^one_shot/.test(c.id || '')));
  const { loot } = drawRewards({ drawGear: () => null, drawMineArtifact: () => null }, [{ name: 'Ann', deck: 'Loot', count: 20 }], 'Mines', [], Math.random, ONE_SHOT_LOOT);
  assert.ok(loot.every((c) => c.oneShot && c.lootXp === 25));
});
test('party limits follow the double sided cards', () => {
  let p = [hero('a'), hero('b'), hero('c')];
  p = shop(p, 'a', 'heros_resilience');
  assert.deepEqual([p[0].gold, p[0].maxHealth, p[0].currentHealth], [1500, 15, 13]);
  p = shop(p, 'b', 'heros_resolve');
  assert.equal(p[1].maxSanity, 11);
  assert.equal(shop(p, 'c', 'heros_resilience'), null);
  p = shop(p, 'c', 'amulet_of_shonar');
  assert.equal(shop(p, 'a', 'amulet_of_annox'), null);
  const amulet = owned(p[2])[0];
  p[2] = { ...p[2], ...useUp(p[2], amulet.id) };
  assert.equal(leftInParty(oneShotCard('amulet_of_annox'), p), 1);
  p = shop(shop(shop(p, 'a', 'dark_stone_inlay'), 'b', 'dark_stone_grip'), 'c', 'dark_stone_inlay');
  assert.equal(leftInParty(oneShotCard('dark_stone_grip'), p), 0);
});
test('Yamabushi Blessing is for all Heroes, and everything ends with the Adventure', () => {
  let p = shop([hero('a'), hero('b')], 'a', 'yamabushi_blessing');
  assert.deepEqual(p.map((h) => calculateCurrentStats(h).stats.Initiative), [5, 5]);
  assert.deepEqual(p.map((h) => h.gold), [1000, 2000]);
  assert.equal(leftInParty(oneShotCard('yamabushi_blessing'), p), 0);
  p = shop(shop(p, 'a', 'heros_resilience'), 'a', 'dark_stone_grip');
  const gun = { id: 'g', cardId: 'pistol', name: 'Pistol', slot: 'Gun', upgradeSlots: 2 };
  p[0] = { ...p[0], gear: { 'Main Hand': gun } };
  const grip = p[0].inventory[0];
  assert.deepEqual(placesFor(p[0], grip).map((i) => i.name), ['Pistol']);
  p[0] = { ...p[0], ...attachUpgrade(p[0], grip.id, 'g') };
  assert.equal(owned(p[0]).length, 3);
  const end = { ...p[0], ...endAdventure(p[0]).patch };
  assert.deepEqual([end.maxHealth, end.gear['Main Hand'].upgrades, owned(end).length], [12, [], 0]);
  assert.equal(calculateCurrentStats({ ...p[1], ...endAdventure(p[1]).patch }).stats.Initiative, 4);
});
test('Trusty Lantern needs a Light Source and no slot, Yokai Tooth adds to one Hit', () => {
  assert.ok(canAttach(makeItem('trusty_lantern'), { id: 'l', name: 'Old Lantern', slot: 'Light Source' }));
  assert.ok(!canAttach(makeItem('trusty_lantern'), { id: 'h', name: 'Hat', slot: 'Hat', upgradeSlots: 2 }));
  const [h] = shop([hero('a')], 'a', 'yokai_tooth');
  const choice = getAttackOptions(h)[0].choices.find((c) => /Yokai/.test(c.source));
  assert.equal(choice.discards, h.inventory[0].id);
});
test('Amulet of Annox skips the Injury roll', () => {
  const down = hero('b', { currentHealth: 0 });
  const [a] = shop([hero('a')], 'a', 'amulet_of_annox');
  const found = annoxOwner([down, a]), [up, gone] = annox([down, a], found.id).heroes;
  assert.equal(koStage({ ...down, ...up }), 'heal');
  assert.equal(gone.inventory.length, 0);
});
test('Tokens cost Gold or Dark Stone and each set has its own list', () => {
  assert.deepEqual(['Cowboy', 'Geisha', 'Viking - Jarl', 'Conquistador - Soldier'].map((c) => listFor(c).id), ['west', 'japan', 'norse', 'spanish']);
  assert.equal(buyToken(hero('a'), 'Tonic', 'darkStone').darkStone, 10);
  assert.equal(buyToken(hero('a', { sidebags: { capacity: 1, items: [{ name: 'Tonic', qty: 1 }] } }), 'Tonic', 'gold'), null);
});
test('using the Yokai Tooth in an Attack discards it', async () => {
  const [h] = shop([hero('a')], 'a', 'yokai_tooth');
  const option = getAttackOptions(h)[0], choice = option.choices.find((c) => c.discards);
  let patch = {};
  await equippedAttack({ hero: h, heroId: 'a', option, picks: { [choice.id]: 1 }, scopes: scopesFor({ groups: [{}], fightId: 'f', turn: { round: 1, done: [] } }, {}), enemy: { defense: 0 },
    ui: { roll: async (n) => Array(n).fill(5), chooseHit: () => 0 }, updateHero: (_, p) => { patch = { ...patch, ...p }; } });
  assert.deepEqual(patch.inventory, []);
});

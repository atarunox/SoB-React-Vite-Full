import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHero } from '../src/utils/sanitizeHero.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { CLASSIC_HEROES } from '../src/data/classicHeroes.js';
import { HERO_CLASS_CARDS } from '../src/data/heroClassCards.js';
import { grantStartingGear, startingGearFor } from '../src/data/items/startingGear.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { heroPool } from '../src/utils/heroPools.js';
import { levelParts } from '../src/utils/progression.js';
import { ownedItemsPatch } from '../src/utils/ownedItems.js';
import { getHeroInitiative, rolledInitiative } from '../src/utils/turnOrder.js';
import { sheetStats } from '../src/utils/threatDraw.js';
import { epicEnemies } from '../src/data/enemyCards/epicEnemies.js';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { planCard } from '../src/utils/cardPlan.js';
import { parseHeal } from '../src/utils/healing.js';

const make = (heroClass, id, extra = {}) => {
  const selectedClassCard = HERO_CLASS_CARDS[heroClass]?.classCards.find((c) => c.id === id);
  const base = { ...newHeroBase(CLASSIC_HEROES[heroClass], selectedClassCard), heroClass, id: 'h', name: 'H', selectedClassCard, ...extra };
  return sanitizeHero({ ...base, ...grantStartingGear(base) });
};
const names = (...a) => startingGearFor({ heroClass: a[0], selectedClassCard: HERO_CLASS_CARDS[a[0]].classCards.find((c) => c.id === a[1]) }).cards.map((c) => c.name).sort();
const attack = (h, id = 'melee', t) => getAttackOptions(h, t).find((o) => o.id === id);

test('six more level charts are printed ones, with a choice where the card says or', async () => {
  for (const k of ['darkstoneshaman', 'drifter', 'prospector', 'orphan', 'trederranveteran', 'jargononative']) {
    const chart = (await import(`../src/data/levelingCharts/${k}LevelingChart.js`)).default;
    for (let i = 2; i <= 12; i++) { assert.ok(chart[i], k + i); if (chart[i].bonus) assert.ok(levelParts(chart[i]).length >= (chart[i].extra ? 2 : 1), k + i); }
    if (k === 'trederranveteran') assert.deepEqual(levelParts(chart[5])[0].options.map((o) => o.stat), ['Strength', 'Cunning']);
  }
});
test('Outlaw and Gambler start as printed', () => {
  assert.deepEqual(names('Outlaw', 'reckless'), ['Bandana', 'Outlaw Pistol', 'Outlaw Pistol']);
  assert.deepEqual(names('Outlaw', 'hitman'), ['Bandana', 'Outlaw Pistol', 'Sawed-Off Shotgun']);
  const o = make('Outlaw', 'reckless');
  assert.deepEqual([o.toHit.ranged, o.stats.Defense, o.maxHealth, o.maxSanity], ['4+', '5+', 12, 12]);
  assert.ok(getAttackOptions(o).some((a) => a.id === 'ranged:both'));
  const p = heroPool(make('Gambler', 'side_bet'));
  assert.deepEqual([p.name, p.value, p.max, p.refills], ['Fortune', 3, 3, false]);
});
test('starting cards that had no text now work, also for Heroes made before', () => {
  const pick = attack(make('Prospector', 'eagle_eye')).parts[0];
  assert.deepEqual([pick.hitDie, pick.critOn, pick.damage], [8, 6, 1]);
  const old = { gear: { 'Main Hand': { id: 'heavy_pick_axe::1', cardId: 'heavy_pick_axe', name: 'Heavy Pick Axe', needsCard: true } }, inventory: [] };
  const now = ownedItemsPatch(old).gear['Main Hand'];
  assert.deepEqual([now.id, now.twoHanded, now.value, now.needsCard], ['heavy_pick_axe::1', true, 650, false]);
  assert.equal(ownedItemsPatch({ gear: { 'Main Hand': now }, inventory: [] }), null);
  assert.ok(parseHeal('Once per Adventure, Heal 2D6 Wounds or 2D6 Sanity Damage.'));
});
test('corrected rules: Weapons Training, Quickdraw, chart result 2', () => {
  const gun = (id, twoHanded) => getAttackOptions({ upgradeTree: [{ name: 'Weapons Training' }], stats: {}, gear: { 'Main Hand': { id, name: id, slot: 'Gun', twoHanded } } }).find((o) => o.type === 'ranged').parts[0];
  assert.deepEqual([gun('pistol').range, gun('pistol').dice], [8, 2]);
  assert.deepEqual([gun('hunting_rifle', true).range, gun('hunting_rifle', true).dice], [12, 2]);
  const g = make('Gunslinger', 'quickdraw');
  assert.deepEqual([1, 2].map((r) => getHeroInitiative(g, r)), [10, 6]);
  assert.equal(attack(make('Orphan', 'rage', { levelTrack: { 2: true } })).parts[0].sixDamage, 1);
});
test('the Shaman has Magik, with the Staff', () => {
  const p = heroPool(make('Dark Stone Shaman', 'spirit_hunter', { upgradeTree: [{ name: 'Storytelling', effects: { Lore: 1, 'Spirit Magik': 1 }, applied: true }] }));
  assert.deepEqual([p.name, p.value, p.max], ['Magik', 5, 5]);
});
test('The Ancient One, Burrower and Sand Kraken have both sides', () => {
  const s = (n, brutal, heroes = 2) => sheetStats({ Mines: epicEnemies }, 'Blasted Wastes', n, brutal, heroes);
  assert.deepEqual([s('The Ancient One', false).health, s('The Ancient One', true).health], [80, 110]);
  assert.deepEqual([s('Burrower', false).health, s('Burrower', true).escape], [50, '4+']);
  assert.deepEqual([s('Sand Kraken', true).health, s('Sand Kraken', true).toHit.melee], [70, '3+']);
  for (const b of [false, true]) { const [r] = rolledInitiative({ id: 'k', baseStats: s('Sand Kraken', b) }, 1); assert.ok(r.value >= 1 && r.value <= 6); }
});
test('Cynder has its own Depth Events', () => {
  const c = depthChart('Caverns of Cynder');
  assert.deepEqual(c.map((e) => e.name), ['Ambush Attack!', 'Dark Dread', 'Creeping Darkness', 'Fires of Cynder', 'The Burden of Judgement', 'Flicker of Hope']);
  const steps = (i) => c[i].rules.map((r) => planCard({ name: 'x', effect: typeof r === 'string' ? r : r.text || '' }));
  assert.ok(steps(3).length === 2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FORTRESS_CLASS_CARDS, FORTRESS_GEAR, FORTRESS_HEROES } from '../src/data/fortressHeroes.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { sanitizeHero } from '../src/utils/sanitizeHero.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { heroPool } from '../src/utils/heroPools.js';
import { getAttackOptions, applyChoices } from '../src/utils/attackOptions.js';
import { levelParts, skillEffects } from '../src/utils/progression.js';
import { crossWorldOn, heroCategories, outsideHeroes, worldOf } from '../src/utils/heroWorlds.js';

const load = async (dir, names) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, (await import(`../src/data/${dir(n)}`)).default])));
const CHARTS = ['Assassin', 'Daimyo', 'SamuraiWarrior', 'Sorcerer', 'Sumo', 'TravelingMonk', 'Lawman', 'Preacher', 'Rancher', 'IndianScout'];
const make = (heroClass, card, extra = {}) => {
  const base = { ...newHeroBase(FORTRESS_HEROES[heroClass], FORTRESS_CLASS_CARDS[heroClass].classCards.find((c) => c.name === card)),
    heroClass, name: heroClass, id: heroClass, selectedClassCard: FORTRESS_CLASS_CARDS[heroClass].classCards.find((c) => c.name === card), ...extra };
  return sanitizeHero({ ...base, ...grantStartingGear(base) });
};
const worn = (h) => [...new Set(Object.values(h.gear).filter((i) => i?.name && i.name !== 'Empty Slot').map((i) => i.name))].sort();
const melee = (h, target) => getAttackOptions(h, target).find((o) => o.id === 'melee');

test('ten Forbidden Fortress classes, each with three starting Upgrades', () => {
  assert.equal(Object.keys(FORTRESS_HEROES).length, 10);
  for (const name of Object.keys(FORTRESS_HEROES)) assert.equal(FORTRESS_CLASS_CARDS[name].classCards.length, 3, name);
  assert.equal(new Set(FORTRESS_GEAR.map((g) => g.id)).size, FORTRESS_GEAR.length);
});
test('printed trees are four by four, and every numbered level result gives something', async () => {
  const trees = await load((n) => `skillTrees/skillTree_${n}.js`, CHARTS);
  const charts = await load((n) => `levelingCharts/${n.toLowerCase()}LevelingChart.js`, CHARTS);
  for (const n of CHARTS) {
    assert.deepEqual(trees[n].map((r) => r.length), [4, 4, 4, 4], n);
    for (const s of trees[n].flat()) if (s.bonus) assert.ok(Object.keys(skillEffects(s)).length, `${n} ${s.name}`);
    for (let i = 2; i <= 12; i++) { const e = charts[n][i]; assert.ok(e, `${n} ${i}`); if (e.bonus) assert.ok(levelParts(e).length >= (e.extra ? 2 : 1), `${n} ${i}`); }
  }
  assert.deepEqual(levelParts(charts.Assassin[9]), [{ options: [{ stat: 'Health', amount: 'Peril' }] }]);
  const all = fs.readFileSync('src/data/getSkillTree.js', 'utf8') + fs.readFileSync('src/data/getLevelingChart.js', 'utf8');
  for (const n of CHARTS) assert.ok(all.includes(`  ${n}: `), n);
});
test('starting gear is worn, swapped by the class card, and counts', () => {
  assert.deepEqual(worn(make('Assassin', 'Smoke Bomb')), ['Ninjatō', 'Shuriken']);
  assert.deepEqual(worn(make('Assassin', 'Ruthless')), ['Pair of Sai', 'Shuriken']);
  const sam = make('Samurai Warrior', 'Determination'), s = calculateCurrentStats(sam).stats;
  assert.deepEqual(worn(sam), ['Samurai Armor', 'Samurai Helmet', "Warrior's Katana"]);
  assert.deepEqual([s.Combat, s.Initiative, s.Armor], [3, 2, '5+']);
  assert.equal(calculateCurrentStats(make('Daimyo', 'Warlord')).stats.Grit, 3);
  assert.deepEqual(worn(make('Sumo', 'Belly Smash')), ['Sumo Mawashi']);
});
test('Fury, Ki and Mana have the right size and start', () => {
  const size = (...a) => { const p = heroPool(make(...a)); return p && [p.name, p.value, p.max]; };
  assert.deepEqual(size('Samurai Warrior', 'Determination'), ['Fury', 0, 8]);
  assert.deepEqual(size('Daimyo', 'Warlord'), ['Fury', 0, 6]);
  assert.deepEqual(size('Traveling Monk', 'Defender of the Light'), ['Ki', 0, 8]);
  assert.deepEqual(size('Sorcerer', 'Demon Fire Claw'), ['Mana', 4, 4]);
  assert.deepEqual(size('Kitsune', 'Elemental Spirit'), ['Mana', 3, 3]);
  assert.equal(size('Kitsune', 'Pounce'), null);
  assert.deepEqual(size('Sumo', 'Belly Smash', { upgradeTree: [{ name: "Sumo's Fury", bonus: '+1 Max Grit', applied: true }, { name: 'Pin', bonus: '+1 Max Fury', applied: true }] }), ['Fury', 0, 3]);
});
test('class rules reach the Attack', () => {
  const a = melee(make('Assassin', 'Smoke Bomb'), { defense: 4 }).parts[0];
  assert.deepEqual([a.critOn, a.ignoresArmor], [5, true]);
  assert.equal(melee(make('Sumo', 'Belly Smash')).parts[0].dice, 4);
  assert.deepEqual([4, 1].map((defense) => defense + melee(make('Kitsune', 'Pounce'), { defense }).targetDefense), [2, 1]);
  assert.equal(melee(make('Traveling Monk', 'Acrobatic Flip'), { keywords: ['Myth'] }).parts[0].damage, 1);
  const ki = melee(make('Traveling Monk', 'Acrobatic Flip')), choice = ki.choices.find((c) => c.cost.ki);
  assert.deepEqual(applyChoices(ki, { [choice.id]: 2 }).cost, { ki: 4 });
  const gun = getAttackOptions(make('Soldier', 'Fall Back')).find((o) => o.type === 'ranged');
  assert.deepEqual([gun.parts[0].damageDie, gun.parts[0].damage, gun.parts[0].dice, gun.choices.length], ['Peril', 1, 1, 1]);
});
test('the cross-world setting limits new Heroes only', () => {
  assert.ok(crossWorldOn({}));
  assert.deepEqual(heroCategories({}), ['Western', 'Forbidden Fortress', 'Adventures']);
  assert.deepEqual(heroCategories({ crossWorldHeroes: false }), ['Western', 'Adventures']);
  const ff = { crossWorldHeroes: false, heroWorld: 'Forbidden Fortress' };
  assert.deepEqual(heroCategories(ff), ['Forbidden Fortress', 'Adventures']);
  assert.deepEqual([worldOf('Bandido'), worldOf('Sorceress'), worldOf('USMarshall'), worldOf('Homebrew')], ['Western', 'Forbidden Fortress', 'Western', null]);
  const posse = [{ name: 'A', heroClass: 'Gunslinger' }, { name: 'B', heroClass: 'Geisha' }, { name: 'C', heroClass: 'Viking - Jarl' }, { name: 'D', heroClass: 'Homebrew' }];
  assert.deepEqual(outsideHeroes(posse, ff).map((h) => h.name), ['A']);
  assert.deepEqual(outsideHeroes(posse, {}), []);
});

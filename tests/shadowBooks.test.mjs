import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import getSkillTree from '../src/data/getSkillTree.js';
import getLevelingChart from '../src/data/getLevelingChart.js';
import { levelParts, skillEffects, parseReward } from '../src/utils/progression.js';
import { MISSIONS, missionById, missionHold, missionWorld } from '../src/data/missions.js';
import { missionThreat } from '../src/utils/adventureModes.js';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { calculateCurrentStats, gearPools } from '../src/utils/calculateStats.js';
import { heroEndurance } from '../src/utils/combatResolution.js';
import { getAttackOptions, applyChoices } from '../src/utils/attackOptions.js';
import { FORTRESS_GEAR } from '../src/data/fortressHeroes.js';
import { planCard } from '../src/utils/cardPlan.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';

const CLASSES = ['Soldier', 'Geisha', 'Kitsune', 'Enforcer'];
const gear = (name) => FORTRESS_GEAR.find((g) => g.name === name);
const skill = (cls, name) => ({ ...getSkillTree(cls).flat().find((s) => s.name === name), applied: true });
const hero = (heroClass, skills = [], o = {}) => ({ id: 'a', heroClass, level: 1, maxHealth: 10, currentHealth: 10, stats: { Combat: 2, Initiative: 3, 'Melee To-Hit': '4+', 'Ranged To-Hit': '4+', Defense: '4+' }, gear: {}, inventory: [], upgradeTree: skills.map((n) => skill(heroClass, n)), ...o });

test('Soldier, Geisha, Kitsune and Enforcer have their Upgrade and Level charts, and every bonus counts', () => {
  for (const c of CLASSES) {
    const tree = getSkillTree(c), chart = getLevelingChart(c);
    assert.deepEqual(tree.map((r) => r.length), [4, 4, 4, 4], c);
    for (const s of tree.flat()) { assert.ok(s.description || s.bonus, s.name); if (s.bonus) assert.ok(parseReward(s.bonus)?.length, s.name); }
    assert.deepEqual(Object.keys(chart).map(Number), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const [n, e] of Object.entries(chart)) assert.ok(e.name || levelParts(e).length === [e.bonus, e.extra].filter(Boolean).reduce((a, t) => a + parseReward(t).length, 0) && levelParts(e).length, c + n);
  }
  assert.deepEqual(levelParts(getLevelingChart('Kitsune')[5])[1].options, [{ stat: 'Health', amount: 'D3+1' }]);
  assert.deepEqual(skillEffects(skill('Kitsune', 'Resistance')), { 'Spirit Armor': '5+', 'Max Corruption': 2 });
  const s = calculateCurrentStats(hero('Kitsune', ['Mythic Warrior', 'Battle Spirit'])).stats;
  assert.deepEqual([s['Melee To-Hit'], s.Combat], ['3+', 3]);
});
test('an Enforcer never takes more than his Endurance from one Hit', () => {
  assert.deepEqual([[], ['Iron Nerves'], ['Iron Nerves', 'Feels No Pain']].map((s) => heroEndurance(hero('Enforcer', s))), [4, 3, 2]);
  assert.equal(heroEndurance(hero('Soldier')), Infinity);
});
test('Upgrades that count what you carry', () => {
  const rifle = gear('Flintlock Rifle'), club = gear('Outlaw Club'), armor = gear("Soldier's Armor");
  const armed = hero('Soldier', ['Armed to the Teeth'], { gear: { 'Main Hand': rifle, 'Off Hand': rifle }, inventory: [club] });
  assert.equal(gearPools(armed).Health, 4);
  assert.equal(gearPools({ ...armed, upgradeTree: [] }).Health, 0);
  const tattoo = { inventory: [gear('Shoulder Tattoo')] };
  assert.equal(gearPools(hero('Enforcer', ['Confidence'], tattoo)).Sanity, 1);
  const worn = { gear: { Torso: armor } };
  assert.deepEqual([[], ['Tough as Nails']].map((s) => calculateCurrentStats(hero('Soldier', s, worn)).stats.Armor), ['6+', '5+']);
  assert.ok(!/\d/.test(calculateCurrentStats(hero('Soldier', ['Tough as Nails'])).stats.Armor));
});
test('their attack Upgrades change the roll', () => {
  const melee = (h, t) => getAttackOptions(h, t).find((o) => o.id === 'melee');
  const rifle = gear('Flintlock Rifle'), held = { gear: { 'Main Hand': rifle, 'Off Hand': rifle } };
  assert.equal(melee(hero('Soldier', ['Rifle Butt'], held)).parts[0].dice - melee(hero('Soldier', [], held)).parts[0].dice, 2);
  const fan = { gear: { 'Main Hand': gear('Parasol'), 'Off Hand': { ...gear('Outlaw Club') } } };
  assert.equal(melee(hero('Geisha', ['Flashing Steel'], fan)).parts[0].dice - melee(hero('Geisha', [], fan)).parts[0].dice, 3);
  const scary = { baseStats: { abilities: ['Fear (1) – x'] } }, calm = { baseStats: { abilities: [] } }, e = hero('Enforcer', ['For the Challenge', 'Make an Example']);
  assert.equal(melee(e, scary).parts[0].damage - melee(e, calm).parts[0].damage, 1);
  assert.ok(melee(e, calm).choices.some((c) => c.change.critOn === 5));
  const gun = getAttackOptions(hero('Soldier', ['Expert Gunner'], held)).find((o) => o.type === 'ranged'), d8 = gun.choices.find((c) => c.source === 'Expert Gunner');
  assert.equal(applyChoices(gun, { [d8.id]: 1 }).parts[0].hitDie, 8);
});
test('two classes may share the name of an Upgrade', () => {
  const choice = (c) => getAttackOptions(hero(c, [], { upgradeTree: [{ name: 'Deadly Accuracy', applied: true }] })).find((o) => o.id === 'melee').choices.some((x) => x.source === 'Deadly Accuracy');
  assert.deepEqual([choice('Conquistador - Explorer'), choice('Assassin')], [true, false]);
  const src = readFileSync(new URL('../src/data/attackEffects.js', import.meta.url), 'utf8');
  for (const table of src.split(/^export const /m).slice(1)) { const keys = [...table.matchAll(/^  (?:'((?:[^'\\\\]|\\\\.)+)'|"([^"]+)"|(\w+)):/gm)].map((m) => m[1] || m[2] || m[3]); assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), [], table.slice(0, 20)); }
});
test('the 15 Missions of the two books start and draw as printed', () => {
  const pack = (p) => MISSIONS.filter((m) => m.pack === p);
  assert.deepEqual([pack('Temple of Shadows').length, pack('Forest of the Dead').length], [6, 9]);
  assert.deepEqual(['beast_beneath_the_world', 'spectres_of_the_past', 'overgrown', 'a_haunting'].map((id) => missionWorld(missionById(id))), ['Belly of the Beast', 'Forest of the Dead', 'Forbidden Fortress', 'Forbidden Fortress']);
  assert.deepEqual([missionHold(missionById('beast_beneath_the_world')), missionHold(missionById('overgrown'))], [8, 8]);
  const at = (id, level, die = 5) => missionThreat({ card: id }, level, () => (die - 0.5) / 6);
  for (const level of ['low', 'medium', 'high']) {
    const cards = at('a_haunting', level).pool.cards;
    assert.ok(cards.length >= 5);
    assert.ok(cards.every((c) => c.enemies.some((e) => officialEnemies.find((o) => o.name === e.sheet)?.keywords.includes('Undead'))));
  }
  const epic = (id) => at(id, 'epic').pool.cards.map((c) => c.name);
  assert.deepEqual([epic('a_haunting'), epic('once_a_hero')], [['Ghostly Host'], ['1 Legendary Spectre']]);
  assert.equal(epic('power_of_the_shogun').length, 3);
  const blood = pack('Forest of the Dead').find((m) => /Bloodbane/.test(m.name));
  assert.deepEqual(epic(blood.id), ['Nure-Onna Vampire Brood']);
  assert.equal(at(blood.id, 'low').pool.cards[0].name, 'Nure-Onna Vampires');
  assert.ok(!at(blood.id, 'low', 3).pool);
});
test('the Forest of the Dead has its Depth Events, and two Missions change the Fortress ones', () => {
  assert.deepEqual(['Forest of the Dead', 'OtherWorld: Forest of the Dead'.replace('OtherWorld: ', ''), 'Overgrown', 'Siege Ladders'].map((w) => depthChart(w).length), [6, 6, 6, 6]);
  for (const w of ['Forest of the Dead', 'Overgrown', 'Siege Ladders']) for (const e of depthChart(w)) {
    const plain = (e.rules || []).map((r) => r.plain).filter(Boolean), p = planCard({ name: e.name, rules: e.rules, effect: e.effect });
    assert.ok(e.effect);
    if (e.rules) for (const s of p.steps) if (s.note) assert.ok(plain.includes(s.note), e.name + ': ' + s.note);
  }
});

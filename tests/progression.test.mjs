import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import * as P from '../src/utils/progression.js';
import * as A from '../src/utils/adventureEffects.js';
import { applyConditionMax, heroPrice, maxGritOf, removeCondition } from '../src/utils/heroConditions.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { applyAction, parseCard, rollTest } from '../src/utils/cardEffects.js';
import { isUsed, onceAbilities, scopeStamp } from '../src/utils/onceLimits.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';

const make = (over = {}) => ({ id: 'a', name: 'A', maxHealth: 12, currentHealth: 10, maxSanity: 12, currentSanity: 12, Grit: 2, currentGrit: 1, currentCorruption: 0, maxCorruption: 5,
  stats: { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 3, Luck: 3, Initiative: 4, Combat: 2, 'Ranged To-Hit': '5+', Willpower: '4+' }, gear: {}, inventory: [], ...over });
const stats = (h) => calculateCurrentStats(h).stats;
const save = (h, patch) => applyConditionMax(h, { ...h, ...patch }); // PosseContext

test('printed rewards are read, and unknown text is never half applied', () => {
  assert.deepEqual(P.parseReward('+1 Lore or +1 Luck'), [{ options: [{ stat: 'Lore', amount: 1 }, { stat: 'Luck', amount: 1 }] }]);
  assert.deepEqual(P.parseReward('+D6 Health/Sanity (any mix)'), [{ mix: 'D6' }]);
  assert.deepEqual(P.parseReward('+D6 Health and +3 Sanity').map((p) => p.options[0].amount), ['D6', 3]);
  assert.equal(P.parseReward('+1 Strength and a horse'), null);
});
test('every bonus line on every Upgrade and level chart can be read', async () => {
  const bad = [];
  const load = async (dir) => Promise.all(readdirSync(dir).map(async (f) => [f, (await import(new URL('../' + dir + '/' + f, import.meta.url))).default]));
  for (const [f, tree] of await load('src/data/skillTrees')) for (const s of (tree.upgradeTree ?? tree).flat()) if (s?.bonus && !P.parseReward(s.bonus)) bad.push(`${f} ${s.name}: ${s.bonus}`);
  for (const [f, chart] of await load('src/data/levelingCharts')) for (const e of Object.values(chart.levelChart ?? chart)) for (const t of [e.bonus, e.extra]) if (t && !P.parseReward(t)) bad.push(`${f}: ${t}`);
  assert.deepEqual(bad, []);
});
test('new Upgrades count, older ones wait for an answer', () => {
  const skill = { name: 'Rage', description: 'Once per turn, use 3 Grit.', bonus: '+1 Grit' };
  const old = make({ upgradeTree: [skill] });
  assert.equal(maxGritOf(old), 2);
  assert.equal(P.pendingSkills(old).length, 1);
  assert.equal(maxGritOf(make({ upgradeTree: [{ ...skill, applied: true }] })), 3);
  assert.equal(P.pendingSkills(make({ upgradeTree: [{ ...skill, applied: 'manual' }] })).length, 0);
  assert.equal(P.pendingSkills(make({ upgradeTree: [{ name: 'x', effects: { Lore: 1 } }] })).length, 0);
});
test('Health, Side Bag and better To Hit from Upgrades', () => {
  const next = save(make(), { upgradeTree: [{ name: 'a', bonus: '+5 Health', applied: true }, { name: 'b', description: 'Ranged To Hit 4+', applied: true },
    { name: 'c', description: 'You may now carry an extra 3 Tokens in your Side Bag.', applied: true }] });
  assert.deepEqual([next.maxHealth, next.currentHealth, next.sidebags.capacity], [17, 15, 9]);
  assert.equal(stats(next)['Ranged To-Hit'], '4+');
  assert.equal(stats(next).Health, 17);
  assert.equal(save(next, { upgradeTree: [] }).maxHealth, 12);
});
test('situational text gives no permanent stat', () => {
  assert.deepEqual(P.skillEffects({ description: 'While there are no other Heroes adjacent to you, you are: Defense 3+' }), {});
  assert.deepEqual(P.skillEffects({ description: '+1 Damage with Melee Attacks.' }), {});
});
test('level rewards count and undo cleanly', () => {
  const up = save(make(), { levelBonuses: { 3: { v: 2, effects: { Health: 4, Combat: 1 } } } });
  assert.deepEqual([up.maxHealth, stats(up).Combat], [16, 3]);
  assert.equal(save(up, { levelBonuses: {} }).maxHealth, 12);
  assert.equal(P.levelParts({ name: 'Dark Stone Resistance', description: 'You can now hold 2 more Corruption Points before getting a Mutation.' })[0].options[0].amount, 2);
});

test('XP says when the next level is ready', () => {
  assert.deepEqual([[1, 499], [1, 500], [2, 999], [2, 1000], [7, 8000], [8, 9999]].map(([level, xp]) => P.canLevelUp({ level, xp })), [false, true, false, true, true, false]);
  assert.deepEqual([P.nextLevelXp({}), P.nextLevelXp({ level: 8 })], [500, null]);
});

test('levelling rolls 2D6 and never repeats a result', () => {
  const hero = make({ levelTrack: { 7: true }, levelBonuses: { 7: { v: 2, effects: {} }, 9: { manual: true } } });
  assert.deepEqual(P.takenResults(hero), [7, 9]);
  assert.deepEqual(P.takenResults(make()), []);
  const dice = [3, 4, 6, 3, 1, 1];
  assert.deepEqual(P.rollLevelResult(P.takenResults(hero), () => dice.shift()), { dice: [1, 1], result: 2, rerolled: [7, 9] });
  assert.equal(P.rollLevelResult(P.LEVEL_RESULTS), null);
  for (let i = 0; i < 300; i++) assert.equal(P.rollLevelResult(P.LEVEL_RESULTS.filter((n) => n !== 12)).result, 12);
});

test('an Adventure starts with town effects and ends without them', () => {
  const hero = make({ adventureDebuffs: { alienVirusHealthPenalty: -3, alienVirusGritPenalty: -1, minusGrit: 1, locationEventMod: -1 }, adventureBuffs: { Spirit: 1 } });
  const { patch } = A.startAdventure(hero);
  const on = save(hero, patch);
  assert.deepEqual([on.maxHealth, on.currentHealth, stats(on).Spirit, maxGritOf(on), on.currentGrit], [9, 9, 4, 1, 0]);
  assert.deepEqual(on.adventureDebuffs, { locationEventMod: -1 });
  const off = { ...on, ...A.endAdventure(on).patch };
  assert.deepEqual([off.maxHealth, stats(off).Spirit, maxGritOf(off)], [12, 3, 2]);
});
test('starting Grit: 1, Max, or none', () => {
  assert.equal(A.startAdventure(make()).patch.currentGrit, 1);
  assert.equal(A.startAdventure(make({ adventureBuffs: { startWithMaxGrit: true } })).patch.currentGrit, 2);
  assert.equal(A.startAdventure(make({ adventureDebuffs: { noGrit: true } })).patch.currentGrit, 0);
  assert.equal(A.startAdventure(make({ upgradeTree: [{ name: 'Hushed Whispers' }] })).patch.currentGrit, 2);
});
test('until-end-of-Adventure Injuries end, permanent ones stay', () => {
  const hero = make({ conditions: { injury: [{ id: '1', name: 'Puncture Wound', effectText: 'Until the end of the Adventure, you are -1 Combat.' }, { id: '2', name: 'Broken Leg', effectText: '-1 Move (min 1).' }] } });
  assert.deepEqual(A.endAdventure(hero).patch.conditions.injury.map((c) => c.name), ['Broken Leg']);
  assert.equal(A.endPatches([make()]).length, 0);
});

test('card text becomes the right buttons', () => {
  const by = (name) => parseCard(DARKNESS_CARDS.find((c) => c.name === name));
  assert.deepEqual(by('Hunted Through the Void').actions, [{ kind: 'horror', amount: '3' }, { kind: 'hits', amount: '6', each: 2 }]);
  assert.deepEqual(by('Swarm of Rats'), { darkness: null, tests: [{ stat: 'Agility', target: 4 }], actions: [{ kind: 'corruption', amount: '2' }, { kind: 'xp', amount: '20' }] });
  assert.equal(by('The Dark Omen').darkness, '1');
  assert.deepEqual(by('Legions of the Damned').actions, []);
  assert.ok(by('Flood of Bats').actions.some((a) => a.kind === 'loseDarkStone'));
});
test('applying a card uses saves, maximums and real fields', async () => {
  const ui = { roll: async (n) => Array(n).fill(1), promptChoice: async () => 1 };
  const go = async (hero, kind, amount, times) => (await applyAction({ hero, action: { kind, amount }, times, ui })).patch;
  assert.deepEqual(await go(make(), 'corruption', '2'), { currentCorruption: 2 });
  assert.deepEqual(await go(make(), 'horror', '2'), { currentSanity: 10 });
  assert.deepEqual(await go(make(), 'wounds', '1', 3), { currentHealth: 7 });
  assert.deepEqual(await go(make(), 'heal', '9'), { currentHealth: 12 });
  assert.deepEqual(await go(make({ gold: 5 }), 'gold', '25'), { gold: 30 });
  assert.equal((await rollTest({ hero: make(), test: { stat: 'Lore', target: 2 }, ui: { roll: async (n) => Array(n).fill(2) } })).successes, 3);
});
test('once-per uses are ready again when the turn, Fight or Adventure changes', () => {
  const [a] = onceAbilities(make({ upgradeTree: [{ name: 'Barrage', description: 'Once per turn, use 1 Grit.' }] }));
  const field = { fightId: 'f', groups: [{}], turn: { round: 1 } };
  const stamp = scopeStamp(a.scope, { field });
  const hero = { usedOnce: { [a.key]: stamp } };
  assert.ok(isUsed(hero, a, stamp));
  assert.ok(!isUsed(hero, a, scopeStamp(a.scope, { field: { ...field, turn: { round: 2 } } })));
  assert.equal(scopeStamp('fight', { field: { groups: [] } }), null);
});
test('ability names keep their hyphen', () => {
  assert.equal(onceAbilities({ abilities: ['Six-Shooter: Once per turn, do this.'] })[0].name, 'Six-Shooter');
});
test('surgery removes the picked condition and keeps both Health changes', () => {
  const sick = save(make(), { conditions: { injury: [{ id: 'i', name: 'Broken Leg' }], mutation: [{ id: 'm', name: 'Rock Skin' }] } });
  assert.equal(sick.maxHealth, 15);
  const cured = save(sick, { ...removeCondition(sick, 'mutation', { id: 'm' }), maxHealth: sick.maxHealth + 2 }); // Great Success: +2
  assert.equal(cured.maxHealth, 14);
  assert.equal(cured.conditions.injury.length, 1);
  assert.deepEqual(removeCondition({ injuries: [{ name: 'Broken Leg' }] }, 'injury', { name: 'Broken Leg' }), { injuries: [] });
  assert.equal(removeCondition(sick, 'injury', { id: 'zzz' }), null);
});
test('daily prices', () => { assert.equal(heroPrice(make(), 50, -10), 40); assert.equal(heroPrice(make(), 50, 10), 60); });

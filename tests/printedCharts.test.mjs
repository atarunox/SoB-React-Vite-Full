import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/utils/heroConditions.js';
import { getConditionRules } from '../src/utils/conditionRules.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { holdBack } from '../src/utils/holdBack.js';
import { travelHazardChart } from '../src/data/charts/travelHazardChart.js';
import { DEPTH_EVENTS, depthChart } from '../src/data/charts/depthEvents.js';
import { CAMP_HAZARDS, TOWN_EVENTS, hazardFor } from '../src/data/charts/townHazards.js';
import { planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';
import { SCAVENGE_CARDS } from '../src/data/scavengeCards.js';
import { canAttach, applyUpgrade } from '../src/utils/upgradeSlots.js';
import { resolveCorruptionHits } from '../src/utils/combatResolution.js';

const hero = (over = {}) => ({ id: 'a', name: 'Ann', maxHealth: 12, currentHealth: 12, maxSanity: 12, currentSanity: 12, Grit: 2, currentGrit: 1, gold: 500, xp: 0, darkStone: 0,
  currentCorruption: 0, maxCorruption: 5, stats: { Agility: 2, Cunning: 2, Spirit: 2, Strength: 2, Lore: 2, Luck: 2, Initiative: 4, Combat: 2, Willpower: '5+', Defense: '5+' }, gear: {}, inventory: [], ...over });
const dice = (list) => { const q = [...list]; return { roll: async (n) => Array.from({ length: n }, () => q.shift() ?? 3), peril: async () => 3, promptChoice: async () => 0, choose: async () => 0 }; };

test('printed 2D6 Injury and Madness charts cover 1 to 12 and keep their own effects', () => {
  for (const type of ['Injury', 'Madness']) {
    assert.deepEqual(C.CORE_CHARTS[type].map((e) => e.roll), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    assert.ok(C.chartResult(hero(), type, 1, true).entry.rules.heroDead);
  }
  const give = (h, type, roll) => ({ ...h, ...C.inflictPatch(h, type, C.chartResult(h, type, roll, true).entry) });
  const arm = give(hero(), 'Injury', 8);
  assert.equal(calculateCurrentStats(arm).stats.Combat, 1);
  // The same result again uses the one above it.
  assert.equal(C.chartResult(arm, 'Injury', 8, true).entry.name, 'Concussion');
  assert.equal(C.willpowerOf(give(hero(), 'Madness', 7)), '7+');
  // Internal Bleeding: a single D6 from now on.
  const bleeding = give(hero(), 'Injury', 3);
  assert.equal(C.rollChart(bleeding, 'Injury', () => 0.99, true), 6);
  assert.equal(C.rollChart(hero(), 'Injury', () => 0.99, true), 12);
  // No long lasting effect is not kept, so it can be rolled again.
  assert.equal(C.activeConditions(give(hero(), 'Injury', 11)).length, 0);
  assert.ok(getConditionRules(give(hero(), 'Injury', 4)).handsAvailableDelta === -1);
});

test('doubles cause a Depth Event and never move the Darkness', () => {
  const start = { darkness: 8, turn: 3, hbtdThreshold: 7, growingDreadSpaces: [7], bloodSpatterSpaces: [6] };
  const two = holdBack(start, [2, 2]);
  assert.deepEqual([two.darkness, two.turn, two.lastRoll.double], [8, 4, 2]);
  assert.equal(holdBack(start, [5, 5]).lastRoll.double, 5);
  const fail = holdBack(start, [2, 3]);
  assert.deepEqual([fail.darkness, fail.lastRoll.landedOnGD], [7, true]);
  assert.equal(holdBack(start, [6, 3]).darkness, 8);
  // A paid re-roll replaces the failed roll and is still the same turn.
  const again = holdBack(fail, [6, 3], { reroll: true });
  assert.deepEqual([again.darkness, again.turn], [8, 4]);
  // Darkness moved by something else since: do not undo that.
  assert.equal(holdBack({ ...fail, darkness: 5 }, [6, 3], { reroll: true }).darkness, 5);
});

test('every new chart has every number and something to do', () => {
  assert.equal(new Set(travelHazardChart.map((c) => c.roll)).size, 36);
  assert.ok(travelHazardChart.every((c) => /^[1-6][1-6]$/.test(c.roll) && c.flavor));
  for (const [world, chart] of Object.entries(DEPTH_EVENTS)) assert.deepEqual(chart.map((e) => e.roll), [1, 2, 3, 4, 5, 6], world);
  assert.equal(depthChart('City of the Ancients')[3].name, 'Falling Rubble');
  assert.equal(depthChart('Trederra'), null);
  for (let n = 0; n <= 13; n++) assert.ok(hazardFor(CAMP_HAZARDS, n) && hazardFor(TOWN_EVENTS, n));
  assert.deepEqual([1, 2, 6, 11, 12].map((n) => hazardFor(CAMP_HAZARDS, n).name), ['Hired Cutthroat', 'Demon Attack!', 'Uneventful Night', 'Uneventful Night', 'Learn Some Tricks']);
  assert.deepEqual([1, 3, 8, 11, 12].map((n) => hazardFor(TOWN_EVENTS, n).name), ['Void Twister', 'Town Overrun', 'Spreading Fear', '“The End is Nigh!”', 'Rotten From Within']);
  for (const c of [...travelHazardChart, ...Object.values(DEPTH_EVENTS).flat(), ...CAMP_HAZARDS.filter((c) => !c.none), ...TOWN_EVENTS]) {
    const p = planCard(c); assert.ok(p.steps.length + p.triggers.length, c.name);
  }
});

test('travel results are carried out as printed', async () => {
  const find = (n) => travelHazardChart.find((c) => c.name === n);
  const run = async (plan, h, list, picks = {}) => ({ ...h, ...((await runPlan({ plan, heroes: [h], ui: dice(list), picks: { some: ['a'], ...picks } })).patches[0] || {}) });
  // Only the rolled row of a table happens.
  const train = planCard(find('Wrecked Train')).triggers[0];
  const rich = await run(train, hero(), [5, 1, 3, 4]);
  assert.deepEqual([rich.gold, rich.chartRolls], [700, undefined]);
  const mad = await run(train, hero(), [5, 1, 1]);
  assert.deepEqual([mad.gold, mad.chartRolls.length], [500, 1]);
  const dry = await run(planCard(find('Blighted Desert')), hero({ currentGrit: 0 }), [3]);
  assert.equal(dry.currentHealth, 9);
  assert.equal((await run(planCard(find('Blighted Desert')), hero(), [])).currentGrit, 0);
  const deal = planCard(find('Traveler on the Road')).triggers.find((t) => /Take the deal/.test(t.label));
  const rolled = await run(deal, hero(), [2, 3]);
  assert.deepEqual([rolled.xp, rolled.gold], [200, 800]);
});

test('two-slot Upgrades need two open slots, Immune stops Corruption', async () => {
  const scope = { name: 'Desert Scope', requires: 'Gun', slotsNeeded: 2, twoHandedOnly: true };
  const gun = { id: 'g', name: 'Rifle', slot: 'Gun', upgradeSlots: 3, twoHanded: true };
  assert.equal(canAttach(scope, { ...gun, twoHanded: false }), false);
  assert.equal(canAttach(scope, { ...gun, upgradeSlots: 1 }), false);
  assert.ok(canAttach(scope, gun));
  const fitted = applyUpgrade(gun, scope);
  assert.ok(canAttach({ name: 'Grip', requires: 'Gun' }, fitted));
  assert.equal(canAttach({ name: 'Inlay', requires: 'Gun', slotsNeeded: 2 }, fitted), false);
  const blessed = hero({ conditions: { temporary: [{ id: 'p', name: 'Preaching the Faith', active: true, temporary: true, effects: { 'Spirit Armor': '5+' }, rules: { immuneToCorruption: true } }] } });
  assert.equal((await resolveCorruptionHits({ ui: dice([1, 1, 1]), hero: blessed, hits: 3 })).corruption, 0);
  assert.equal(calculateCurrentStats(blessed).stats['Spirit Armor'], '5+');
});

test('the 12 Scavenge cards pay the Hero that Scavenged and nobody else', async () => {
  assert.equal(SCAVENGE_CARDS.length, 12);
  const run = async (name, list) => runPlan({ plan: planCard(SCAVENGE_CARDS.find((c) => c.name === name)).triggers[0], heroes: [hero({ currentGrit: 0 }), hero({ id: 'b', name: 'Bob' })], ui: dice(list), picks: { some: ['a'] } });
  const gold = await run('Small Find', []);
  assert.deepEqual(gold.patches.map((p) => [p.id, p.xp, p.gold]), [['a', 10, 550]]);
  const horror = await run('Hideous Discovery', [1, 5, 1]);
  assert.deepEqual(horror.patches.map((p) => [p.id, p.currentSanity]), [['a', 8]]);
  assert.equal((await run('Something Shiny', [2])).patches[0].darkStone, 1);
  assert.equal((await run('Something Shiny', [5])).draws[0].deck, 'Gear');
  assert.equal((await run('Chilling Dread', [])).dread, 1);
});

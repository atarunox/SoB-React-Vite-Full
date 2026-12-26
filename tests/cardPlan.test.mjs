import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { GROWING_DREAD_CARDS } from '../src/data/growingDreadCards.js';
import { cardChoices, planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';

const hero = (id, more = {}) => ({
  id, name: id, currentHealth: 10, maxHealth: 12, currentSanity: 10, maxSanity: 12, currentCorruption: 0, currentGrit: 1, gold: 0, xp: 0, darkStone: 0,
  stats: { Agility: 2, Cunning: 2, Spirit: 2, Strength: 2, Lore: 2, Luck: 2, Defense: '4+', Willpower: '4+' }, gear: {}, inventory: [], ...more,
});
/** Dice in the order the app asks for them. Anything after the list rolls `rest`. */
const fixed = (list, rest = 1) => ({ roll: async (n) => Array.from({ length: n }, () => list.shift() ?? rest), peril: async () => 3, promptChoice: async () => 1 });
const card = (world, name) => ENCOUNTER_DECKS[world].find((c) => c.name === name);
const apply = (c, opts) => runPlan({ plan: planCard(c, opts), random: () => 0, ...opts });
const patch = (r, id) => r.patches.find((p) => p.id === id) || {};

test('a test pays those who pass and hurts those who fail', async () => {
  // Ann passes with one 5. Bob fails, takes a D6 (2) Horror Hits and saves neither.
  const r = await apply(card('Derelict Ship', "Crewman's Log"), { heroes: [hero('Ann'), hero('Bob')], ui: fixed([5, 1, 1, 1, 2, 2, 1, 1]) });
  assert.equal(patch(r, 'Ann').xp, 10);
  assert.equal(patch(r, 'Ann').currentSanity, 12); // Healed 2, up to Max Sanity.
  assert.equal(patch(r, 'Bob').currentSanity, 8);
  assert.equal(patch(r, 'Bob').xp, undefined);
  assert.equal(r.dread, 0); // Growing Dread is for every 2 Heroes that failed.
});

test('XP for the Hero that passed is not given to the whole Posse', async () => {
  const c = card('Blasted Wastes', 'New Arrivals');
  const plan = planCard(c), [ask] = plan.asks;
  const r = await runPlan({ plan, heroes: [hero('Ann'), hero('Bob')], ui: fixed([6, 6]), picks: { [ask.id]: 'Bob' } });
  assert.deepEqual(r.xp, { Bob: 25 });
  assert.equal(r.notes.filter((n) => /Scavenge/.test(n)).length, 2);
});

test('counts each failure, each die and each Mutation as printed', async () => {
  const skulls = await apply(card('Caverns of Cynder', 'Cascade of Skulls'), { heroes: [hero('Ann'), hero('Bob')], ui: fixed([], 1) });
  // Two failures: D6 Hits twice (1 each, none defended), then 1 Sanity Damage ignoring Willpower.
  assert.equal(patch(skulls, 'Ann').currentHealth, 8);
  assert.equal(patch(skulls, 'Ann').currentSanity, 9);
  const flies = await apply(card('Jargono', 'Carnivorous Brain Flies'), { heroes: [hero('Ann')], ui: fixed([4, 2]) });
  assert.deepEqual([patch(flies, 'Ann').xp, patch(flies, 'Ann').currentHealth], [10, 8]);
  const winds = DARKNESS_CARDS.find((c) => c.name === 'Winds of Change');
  assert.deepEqual((await apply(winds, { heroes: [hero('Ann')], ui: fixed([]) })).patches, []);
});

test('Corruption Hits get Willpower saves, and Corruption Points do not', async () => {
  const entry = card('Derelict Ship', 'Final Entry');
  const r = await apply(entry, { heroes: [hero('Ann')], ui: fixed([1, 1, 3, 4, 1, 1]) }); // 3 Hits, one saved.
  assert.equal(patch(r, 'Ann').currentCorruption, 2);
  const marn = await apply(card('Blasted Wastes', 'The Suffering of Marn'), { heroes: [hero('Ann')], ui: fixed([1, 1, 3], 6) });
  assert.equal(patch(marn, 'Ann').currentCorruption, 3);
  const over = await apply(marnLike(), { heroes: [hero('Ann', { currentCorruption: 4 })], ui: fixed([]) });
  assert.equal(patch(over, 'Ann').currentCorruption, 0);
  assert.match(patch(over, 'Ann').mutations[0].name, /Mutation/);
});
const marnLike = () => ({ name: 'x', effect: 'Every Hero takes 1 Corruption Point, ignoring Willpower.' });

test('limits, Armor and extra damage', async () => {
  const greed = DARKNESS_CARDS.find((c) => c.name === 'Corrupted by Greed');
  const r = await apply(greed, { heroes: [hero('Ann', { gold: 600 })], ui: fixed([]) });
  assert.equal(patch(r, 'Ann').currentCorruption, 2);
  const armor = { stats: { ...hero('x').stats, Armor: '5+' } };
  const w = await apply({ name: 'x', effect: 'Every Hero takes 3 Wounds, ignoring Defense.' }, { heroes: [hero('Ann', armor)], ui: fixed([5, 1, 1]) });
  assert.equal(patch(w, 'Ann').currentHealth, 8);
  const no = await apply({ name: 'x', effect: 'Every Hero takes 3 Wounds, ignoring Defense and Armor.' }, { heroes: [hero('Ann', armor)], ui: fixed([5, 5, 5]) });
  assert.equal(patch(no, 'Ann').currentHealth, 7);
});

test('rolls already made are used, and a cancelled roll changes nothing', async () => {
  const c = card('Mines', 'Hell Pit'), ann = hero('Ann');
  const r = await runPlan({ plan: planCard(c), heroes: [ann], ui: fixed([]), given: { Ann: [5, 6] } });
  assert.deepEqual(r.xp, { Ann: 40 });
  await assert.rejects(runPlan({ plan: planCard(c), heroes: [ann], ui: { roll: async () => { throw new DOMException('x', 'AbortError'); } } }));
  assert.equal(ann.xp, 0);
});

test('the DM may name the Random Hero, and test dice can come from the table', async () => {
  const c = card('Derelict Ship', 'Distress Call'), plan = planCard(c), [ask] = plan.asks;
  assert.equal(ask.random, true);
  const heroes = [hero('Ann'), hero('Bob')], ui = { ...fixed([], 1), rollTest: async (n) => Array(n).fill(6) };
  assert.deepEqual((await runPlan({ plan, heroes, ui, picks: { [ask.id]: 'Bob' }, random: () => 0 })).xp, { Bob: 20 });
  assert.deepEqual((await runPlan({ plan, heroes, ui, picks: { [ask.id]: 'random' }, random: () => 0 })).xp, { Ann: 20 });
  // No test, but still a Random Hero.
  const hunted = planCard(DARKNESS_CARDS.find((d) => d.name === 'Hunted Through the Void'));
  const r = await runPlan({ plan: hunted, heroes, ui: fixed([], 1), picks: { random: 'Bob' }, random: () => 0 });
  assert.equal(patch(r, 'Ann').currentHealth, undefined);
  assert.equal(patch(r, 'Bob').currentHealth, 0);
});

test('"another Random Hero" is never the one that just failed', async () => {
  const c = card('Jargono', 'Bog Spider'), plan = planCard(c), [ask] = plan.asks;
  const dice = [[1, 1], [6, 6]];
  const r = await runPlan({ plan, heroes: [hero('Ann'), hero('Bob')], ui: { ...fixed([], 6), rollTest: async () => dice.shift() }, picks: { [ask.id]: 'Bob' }, random: () => 0.99 });
  assert.deepEqual(r.xp, { Ann: 50 });
});

test('rules that wait are offered, never applied at once', () => {
  const p = planCard(card('Targa Plateau', 'Heart of the City'));
  assert.equal(p.steps.length, 0);
  assert.deepEqual(p.triggers[0].steps.map((s) => s.do.kind), ['hits']);
  assert.equal(planCard(card('Targa Plateau', 'Steep Ledge')).steps.filter((s) => s.test).length, 0);
});

test('Cynder and Jargono tests know who takes them', () => {
  for (const world of ['Caverns of Cynder', 'Jargono', 'Targa Plateau', 'Derelict Ship', 'Blasted Wastes'])
    for (const c of ENCOUNTER_DECKS[world]) for (const choice of cardChoices(c).length ? cardChoices(c).map((_, i) => i) : [null])
      assert.deepEqual(planCard(c, { choice }).asks.filter((a) => a.type === 'target'), [], `${world}: ${c.name}`);
});

test('every card can be applied, and never leaves a hero with a broken value', async () => {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ui = { roll: async (n, s = 6) => Array.from({ length: n }, () => 1 + Math.floor(next() * s)), peril: async () => 3 + Math.floor(next() * 4), promptChoice: async () => (next() < 0.5 ? 0 : 1) };
  const cards = [...Object.values(ENCOUNTER_DECKS).flat(), ...DARKNESS_CARDS, ...GROWING_DREAD_CARDS];
  for (const c of cards) for (const choice of cardChoices(c).length ? cardChoices(c).map((_, i) => i) : [null]) for (let i = 0; i < 12; i++) {
    const heroes = [hero('Ann', { currentCorruption: 2, gold: 700 }), hero('Bob', { darkStone: 2, currentGrit: 0 }), hero('Cat', { currentHealth: 2, currentSanity: 1 })].slice(0, 1 + (i % 3));
    const who = ['each', 'one', 'random'][i % 3];
    let plan = planCard(c, { choice });
    plan = planCard(c, { choice, targets: Object.fromEntries(plan.asks.map((a) => [a.id, who])) });
    const shown = JSON.stringify(plan);
    assert.ok(plan.steps.length || plan.triggers.length || /ignore|leave/i.test(cardChoices(c)[choice] || ''), `${c.name} says nothing`);
    for (const p of [plan, ...plan.triggers]) {
      const picks = Object.fromEntries(p.asks.map((a) => [a.id, a.type === 'heroes' ? ['Ann'] : 'Ann']));
      const r = await runPlan({ plan: p, heroes, ui, picks, random: next, board: { darkness: 8, dread: 2, passed: 1 } });
      for (const { id, ...values } of r.patches) {
        const now = { ...heroes.find((h) => h.id === id), ...values };
        for (const k of ['currentHealth', 'currentSanity', 'currentCorruption', 'currentGrit', 'xp', 'gold', 'darkStone']) assert.ok(Number.isInteger(now[k]) && now[k] >= 0, `${c.name}: ${k} ${now[k]}`);
        assert.ok(now.currentHealth <= now.maxHealth && now.currentSanity <= now.maxSanity && now.currentCorruption < 5, c.name);
      }
      assert.doesNotMatch(JSON.stringify([r.lines, r.notes]), /undefined|NaN|\[object/, c.name);
    }
    assert.equal(JSON.stringify(plan), shown, `${c.name}: plan changed`);
  }
});

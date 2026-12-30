import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { ENCOUNTER_PRINTED } from '../src/data/encounters/encounterPrinted.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { GROWING_DREAD_CARDS } from '../src/data/growingDreadCards.js';
import { cardChoices, planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';
import { drawRewards } from '../src/utils/drawRewards.js';
import { townDailyEvents } from '../src/data/townDailyEvents.js';
import { wastelandTravelHazardChart } from '../src/data/charts/wastelandTravelHazardChart.js';
import { travelHazardChart } from '../src/data/charts/travelHazardChart.js';
import { RULES_BY_NAME } from '../src/data/encounters/encounterRules.js';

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
  const c = { name: 'Friendly traders', test: 'Cunning 6+', target: 'One Hero', effect: 'If successful, gain 25 XP and each Hero may draw 1 Scavenge card.' };
  const plan = planCard(c), [ask] = plan.asks;
  const r = await runPlan({ plan, heroes: [hero('Ann'), hero('Bob')], ui: fixed([6, 6]), picks: { [ask.id]: 'Bob' } });
  assert.deepEqual(r.xp, { Bob: 25 });
  assert.deepEqual(r.draws.map((d) => [d.name, d.deck, d.count]), [['Ann', 'Scavenge', 1], ['Bob', 'Scavenge', 1]]);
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

test('"do this or that" asks, and one decision is asked once', async () => {
  const plan = planCard(card('Blasted Wastes', 'Hive Town Patrol'), { choice: 0 });
  const asked = [], ui = { ...fixed([], 1), choose: async (title, labels) => { asked.push([title, labels.length]); return 1; } };
  const r = await runPlan({ plan, heroes: [hero('Ann'), hero('Bob')], ui });
  assert.deepEqual(asked, [['Ann: choose', 2], ['Bob: choose', 2]]);
  assert.equal(patch(r, 'Ann').currentHealth, 9);
  assert.equal(patch(r, 'Ann').gold, undefined);
  const siege = planCard(DARKNESS_CARDS.find((d) => d.name === 'Hell Siege')).triggers[0];
  asked.length = 0;
  const s = await runPlan({ plan: siege, heroes: [hero('Ann'), hero('Bob')], ui });
  assert.equal(asked.length, 1);
  assert.deepEqual([patch(s, 'Ann').currentCorruption, patch(s, 'Bob').currentCorruption], [2, 2]);
});

test('travel cards charge, repeat and count as printed', async () => {
  const find = (n) => wastelandTravelHazardChart.find((c) => c.name === n);
  const pay = planCard(find('Fungus Farmers')).triggers[0];
  const r = await runPlan({ plan: pay, heroes: [hero('Ann', { gold: 80 })], ui: fixed([], 1), picks: { some: ['Ann'] } });
  assert.deepEqual([patch(r, 'Ann').gold, patch(r, 'Ann').currentHealth], [30, 11]);
  // Fails twice for 1 Wound each time, then passes.
  const mites = await apply(find('Rock Mites'), { heroes: [hero('Ann')], ui: fixed([1, 1, 1, 1, 1, 1, 5, 5]) });
  assert.deepEqual([patch(mites, 'Ann').currentHealth, patch(mites, 'Ann').xp], [8, 15]);
  const ruins = await apply(find('Settlement Ruins'), { heroes: [hero('Ann'), hero('Bob', { currentGrit: 0 })], ui: fixed([], 2) });
  assert.deepEqual([patch(ruins, 'Ann').currentGrit, patch(ruins, 'Ann').currentSanity, patch(ruins, 'Bob').currentSanity], [0, undefined, 8]);
  const climb = planCard(find('Offering to the Great Kraken')).triggers[0];
  const up = await runPlan({ plan: climb, heroes: [hero('Ann'), hero('Bob')], ui: fixed([6, 6, 6, 1]), picks: { some: ['Ann', 'Bob'] } });
  assert.deepEqual(up.draws.map((d) => d.count), [2, 2]);
  assert.deepEqual(up.patches, []);
});

test('printed wording is never used for a different card with the same name', () => {
  const text = new Map();
  for (const c of [...Object.values(ENCOUNTER_DECKS).flat(), ...DARKNESS_CARDS, ...GROWING_DREAD_CARDS, ...townDailyEvents, ...wastelandTravelHazardChart, ...travelHazardChart]) {
    if (!RULES_BY_NAME[c.name] || c.rules) continue;
    const { flavor, target, roll, ...rest } = c, now = JSON.stringify(rest);
    assert.ok(!text.has(c.name) || text.get(c.name) === now, c.name);
    text.set(c.name, now);
  }
});

test('rewards go to the Hero they were drawn for, and missing decks stay a note', () => {
  const deck = { drawGear: () => ({ id: 'g1', name: 'Boots' }), drawMineArtifact: () => null, drawOtherWorldArtifact: (tag) => ({ id: 'a1', name: tag + ' Relic' }) };
  const r = drawRewards(deck, [{ name: 'Ann', deck: 'Loot', count: 2 }, { name: 'Bob', deck: 'Gear', count: 1 }, { name: 'Bob', deck: 'Artifact', count: 1 }, { name: 'Bob', deck: 'Mine Artifact', count: 1 }, { name: 'Ann', deck: 'Scavenge', count: 3 }], 'Derelict Ship', [], () => 0);
  assert.equal(r.loot.filter((c) => c.drawnFor === 'Ann').length, 2);
  assert.deepEqual(r.loot.filter((c) => c.drawnFor === 'Bob').map((c) => [c.name, c.type]), [['Boots', 'Gear'], ['Derelict Ship Relic', 'Artifact']]);
  assert.deepEqual(r.left.map((d) => [d.deck, d.count]), [['Mine Artifact', 1], ['Scavenge', 3]]);
});

test('rules that wait are offered, never applied at once', () => {
  const p = planCard(card('Targa Plateau', 'Heart of the City'));
  assert.equal(p.steps.length, 0);
  assert.deepEqual(p.triggers[0].steps.map((s) => s.do.kind), ['hits']);
  assert.equal(planCard(card('Targa Plateau', 'Steep Ledge')).steps.filter((s) => s.test).length, 0);
});

test('every printed Skill Test knows who takes it', () => {
  // Not on any scan yet, so the app asks once.
  const unknown = ['Warning from the Grave'];
  for (const world of Object.keys(ENCOUNTER_DECKS))
    for (const c of ENCOUNTER_DECKS[world]) for (const choice of cardChoices(c).length ? cardChoices(c).map((_, i) => i) : [null])
      assert.deepEqual(planCard(c, { choice }).asks.filter((a) => a.type === 'target' && !unknown.includes(c.name)), [], `${world}: ${c.name}`);
});

test('every card can be applied, and never leaves a hero with a broken value', async () => {
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ui = { roll: async (n, s = 6) => Array.from({ length: n }, () => 1 + Math.floor(next() * s)), peril: async () => 3 + Math.floor(next() * 4), promptChoice: async () => (next() < 0.5 ? 0 : 1), choose: async (_, o) => Math.floor(next() * o.length) };
  const cards = [...Object.values(ENCOUNTER_DECKS).flat(), ...DARKNESS_CARDS, ...GROWING_DREAD_CARDS, ...townDailyEvents, ...wastelandTravelHazardChart, ...travelHazardChart];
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
      assert.doesNotMatch(JSON.stringify([r.lines, r.notes, r.summary, r.draws]), /undefined|NaN|\[object/, c.name);
    }
    assert.equal(JSON.stringify(plan), shown, `${c.name}: plan changed`);
  }
});

test('printed corrections from the scans', async () => {
  const names = (w) => ENCOUNTER_DECKS[w].map((c) => c.name);
  assert.ok(names('Mines').includes('Feast of Demons') && names('Blasted Wastes').includes('Broken Helmet'));
  for (const n of ['Full Moon', 'Laying in Wait', 'Futile Resolve', 'Twisted Fates', 'The Edge of Forever']) assert.ok(DARKNESS_CARDS.some((c) => c.name === n), n);
  // Scan corrections must match a real card, or they would silently do nothing.
  for (const [w, cards] of Object.entries(ENCOUNTER_PRINTED)) for (const n of Object.keys(cards)) assert.ok(names(w).includes(n), `${w}: ${n}`);
  for (const c of townDailyEvents) assert.ok(c.flavor, c.name);
  for (const c of GROWING_DREAD_CARDS) assert.ok(c.flavorText, c.name);

  // Ancient Prophecy: the reader gains 25 XP per 6+, and so does every other Hero.
  const plan = planCard(card('Mines', 'Ancient Prophecy'));
  const heroes = [hero('Ann'), hero('Bob')];
  const r = await runPlan({ plan, heroes, ui: fixed([], 6), picks: { [plan.asks[0].id]: 'Ann' } });
  const dice = heroes[0].stats?.Lore ?? 2;
  assert.deepEqual([patch(r, 'Ann').xp, patch(r, 'Bob').xp], [25 * dice, 25 * dice]);

  // Futile Resolve: 3 Wounds for each Grit held.
  const f = await runPlan({ plan: planCard(DARKNESS_CARDS.find((c) => c.name === 'Futile Resolve')), heroes: [hero('Ann', { currentGrit: 2 }), hero('Bob', { currentGrit: 0 })], ui: fixed([], 1) });
  assert.equal(patch(f, 'Ann').currentHealth, 4);
  assert.equal(patch(f, 'Bob')?.currentHealth ?? 10, 10);

  // Feast of Demons: the app rolls how many attack, and each 4+ defeats one.
  const feast = await runPlan({ plan: planCard(card('Mines', 'Feast of Demons'), { choice: 0 }), heroes: [hero('Ann')], ui: { ...fixed([], 5), rollTest: async (n) => [4, ...Array(n - 1).fill(1)] } });
  assert.deepEqual(feast.xp, { Ann: 10 });
  assert.deepEqual([patch(feast, 'Ann').currentHealth, patch(feast, 'Ann').currentSanity], [2, 2]);

  // Escape Pod: 2D6 less your Agility, only when half or more fail.
  const pod = planCard(card('Blasted Wastes', 'Crashed Escape Pod'), { choice: 0 });
  assert.equal(patch(await runPlan({ plan: pod, heroes: [hero('Ann')], ui: fixed([], 6) }), 'Ann')?.currentHealth ?? 10, 10);
});

test('Ittan-Momen keeps one target, bypasses armor and stops at success or knockout', async () => {
  const c = Object.values(ENCOUNTER_DECKS).flat().find(c=>c.id==='fortress_ittan_momen_attack');
  const ann = hero('Ann',{level:2,stats:{Strength:2,Armor:'2+'}});
  const r = await apply(c,{heroes:[ann,hero('Bob')],ui:fixed([1,1,1,1,6,6])});
  assert.equal(patch(r,'Ann').currentHealth,6);
  assert.equal(patch(r,'Ann').xp,40);
  assert.deepEqual(patch(r,'Bob'),{});
  const ko = await apply(c,{heroes:[{...ann,currentHealth:1}],ui:fixed([1,1,6,6])});
  assert.equal(patch(ko,'Ann').currentHealth,0);
  assert.equal(patch(ko,'Ann').xp,undefined);
});

test('Fortress world repeats settle once per hero and draw Loot once', async () => {
  const find = id => Object.values(ENCOUNTER_DECKS).flat().find(c=>c.id===id);
  const heroes = [hero('Ann'),hero('Bob')];
  const belly = await apply(find('belly_aggressive_immune_response'),{heroes,ui:fixed([1,1,1,6],6)});
  assert.equal(patch(belly,'Ann').currentHealth,4);
  assert.equal(patch(belly,'Ann').xp,25);
  assert.equal(patch(belly,'Bob').xp,25);
  const soil = await apply(find('forest_sinking_soil'),{heroes,ui:fixed([1,1,1,1,1],6)});
  assert.equal(patch(soil,'Ann').currentHealth,4);
  assert.equal(patch(soil,'Ann').xp,10);
  assert.equal(patch(soil,'Bob').xp,10);
  assert.equal(soil.draws.length,1);
});

test('a fresh hero uses printed pools without saving synthetic maxima or targeting the dead', async () => {
  const c = Object.values(ENCOUNTER_DECKS).flat().find(c=>c.id==='fortress_ittan_momen_attack');
  const ann = {id:'Ann',name:'Ann',health:12,sanity:10,stats:{Strength:2}};
  const r = await apply(c,{heroes:[hero('Bob',{dead:true}),ann],ui:fixed([1,1,6,6])});
  assert.deepEqual(r.patches,[{id:'Ann',currentHealth:11,xp:40}]);
});

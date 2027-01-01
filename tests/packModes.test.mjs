import test from 'node:test';
import assert from 'node:assert/strict';
import * as sheets from '../src/data/enemyCards/officialEnemies.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { mineArtifacts } from '../src/data/items/mineArtifacts.js';
import { filterHexGear } from '../src/utils/hexContent.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { CHALLENGES } from '../src/data/challengeDecks.js';
import { BIG_SCORE_ENCOUNTERS, JUSTICE_ENCOUNTERS } from '../src/data/adventureModes.js';
import { MISSIONS } from '../src/data/missions.js';
import { REFERENCE_DECKS } from '../src/data/referenceDecks.js';
import { addComplication, extraDecks, fewerDice, freshComplication, outlawGroups, packGear, pickRole, startModes, threatChanges } from '../src/utils/adventureModes.js';
import { challengeOf, challengeThreats } from '../src/utils/challenge.js';
import { addTrait, ON_THE_RUN, removeTrait, rollTrait, traitChoices } from '../src/utils/enemyTraitCards.js';
import { ENEMY_TRAITS, PACK_TRAITS } from '../src/data/enemies/enemyTraits.js';
import { startThreat } from '../src/utils/threatGroups.js';
import { groupMechanics } from '../src/utils/enemyMechanics.js';
import { newMission, progress } from '../src/utils/mission.mjs';
import { scoreBattle } from '../src/utils/battle.mjs';
import { planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';

const Mines = Object.values(sheets).find(Array.isArray);
const S = { Mines };
const hero = (id, ...keywords) => ({ id, name: id, level: 1, keywords, currentGrit: 1, maxHealth: 10, currentHealth: 10, stats: { Strength: 2, Agility: 2, Cunning: 3, Spirit: 2, Lore: 2, Luck: 2 } });
const group = (name, stats) => ({ id: 'g', name, count: 1, baseStats: { ...stats }, modifiedStats: { ...stats }, traits: [], modifiers: [] });
const bandit = { initiative: 5, move: 5, combat: 1, damage: 2, defense: 4, health: 6, xp: 10, melee: { toHit: '4+', damage: 2 }, ranged: { toHit: '5+', damage: 3, shots: 1 }, abilities: ['Cover – hides'], keywords: ['Outlaw'] };

test('pack cards never reach the normal decks', () => {
  // Compared deck by deck: a Threat and a Darkness card may share a name.
  const names = (cards) => new Set(cards.map((c) => c.name));
  const normal = { threats: names(printedThreats), darkness: names(DARKNESS_CARDS), encounters: names(Object.values(ENCOUNTER_DECKS).flat()) };
  for (const x of Object.values(CHALLENGES)) for (const k of Object.keys(normal)) for (const c of x[k]) assert.ok(!normal[k].has(c.name), c.name);
  const ids = new Set(Object.values(ENCOUNTER_DECKS).flat().map((c) => c.id));
  for (const c of [...BIG_SCORE_ENCOUNTERS, ...JUSTICE_ENCOUNTERS]) assert.ok(!ids.has(c.id), c.name);
  assert.ok(!filterHexGear(gearCards).some((c) => c.pack), 'pack Gear is not in the shop or Gear draws');
  assert.equal(gearCards.filter((c) => c.packId === 'law').length, 3);
  assert.ok(mineArtifacts.find((c) => c.name === 'The Dämonmacht').noDraw);
});

test('Challenge decks belong to their own Mission', () => {
  for (const id of Object.keys(CHALLENGES)) assert.ok(MISSIONS.some((m) => m.id === id), id);
  assert.equal(challengeOf({ card: 'hunted' }), null);
  assert.equal(challengeThreats(null, 'low'), null);
  const c = challengeOf({ card: 'rampage_at_black_rock' });
  for (const level of ['low', 'medium', 'high']) assert.equal(challengeThreats(c, level, () => 0).cards.length, 4);
  assert.equal(challengeThreats(c, 'low', () => 0.99), null, 'some draws are your own cards');
  for (const t of c.threats) for (const e of t.enemies) assert.ok(e.name === 'Flesh Mites' || Mines.some((m) => m.name === e.name), e.name);
  for (let i = 0; i < 60; i++) {
    const f = startThreat('Mines', 'low', S, [hero('a'), hero('b')], { card: 'rampage_at_black_rock' });
    for (const g of f.groups) if (!g.traits.some((t) => /^Rival Spec/.test(t.note || ''))) assert.equal(g.traits.length, (g.baseStats.keywords || []).includes('Beast') || g.name === 'Monarchy Iron Swords' ? 1 : 0, g.name);
  }
});

test('modes are off by default and need the right Hero', () => {
  assert.equal(newMission({}).modes, null);
  assert.equal(startModes([], [hero('a', 'Law')]), null);
  assert.equal(startModes(['bigScore'], [hero('a', 'Law')]), null);
  const modes = startModes(['bigScore', 'justice', 'warrants'], [hero('a', 'Law'), hero('b', 'Outlaw')]);
  assert.deepEqual(Object.keys(modes), ['bigScore', 'justice', 'warrants']);
  assert.equal(new Set(modes.bigScore.roles).size, 3);
  const m = newMission({ modes });
  assert.deepEqual(extraDecks(m).map((x) => x.name), ['Big Score', 'Justice']);
  assert.deepEqual(packGear(m), ['law']);
  assert.deepEqual([extraDecks(newMission({})), packGear(newMission({}))], [[], []]);
});

test('Big Score: Roles, tokens and Complications', () => {
  const [a, b] = [hero('a', 'Outlaw'), hero('b')];
  let score = startModes(['bigScore'], [a, b]).bigScore;
  score = pickRole(pickRole(score, 'a', score.roles[0]), 'b', score.roles[0]);
  assert.deepEqual(score.picks, { b: score.roles[0] });
  score.tokens = { a: 2 };
  score = addComplication(score, 2, [a, b]).score;
  assert.deepEqual(score.tokens, { a: 1, b: 0 });
  assert.ok(freshComplication(score, 2), 'They Moved the Loot can repeat');
  for (const die of [3, 5, 6]) score = addComplication(score, die, [a, b]).score;
  assert.ok(!freshComplication(score, 3));
  const m = { modes: { bigScore: score } };
  assert.deepEqual([threatChanges(m), fewerDice(m), fewerDice(null)], [{ elite: 1, up: 1 }, 1, 0]);
  const f = startThreat('Mines', 'low', S, [a, b], m);
  assert.match(f.groups[0].threatNotes[0], /one level higher \(medium\)/);
  assert.ok(f.groups.filter((g) => g.eliteChart.length).every((g) => g.eliteAbilityList.length >= 1));
  assert.equal(progress({ goal: 'encounters', tiles: [], encounters: [{ world: 'Complication' }, { world: 'Mines' }] }), 1);
});

test('A Matter of Justice puts On the Run on Outlaws, and on others with 4+', () => {
  const m = { modes: { justice: { on: true } } };
  const [out] = outlawGroups([group('Bandits', bandit)], m, () => 0);
  assert.deepEqual([out.modifiedStats.initiative, out.modifiedStats.move], [6, 7]);
  assert.ok(out.modifiedStats.abilities.some((a) => /Personal Stakes/.test(a)));
  const plain = group('Rats', { ...bandit, keywords: [] });
  assert.equal(outlawGroups([plain], m, () => 0.49)[0].traits.length, 0);
  assert.equal(outlawGroups([plain], m, () => 0.5)[0].traits.length, 1);
  assert.equal(outlawGroups([plain], {}, () => 0.9)[0], plain);
});

test('a Trait changes the numbers once and comes off cleanly', () => {
  const card = (n) => PACK_TRAITS.Bandits.cards.find((c) => c.name === n);
  const start = group('Bandits', bandit);
  const angels = addTrait(start, card('Fallen Angels'));
  assert.deepEqual([angels.modifiedStats.defense, angels.modifiedStats.health, angels.modifiedStats.xp, angels.modifiedStats.melee.damage, angels.modifiedStats.ranged.damage], [5, 5, 20, 3, 4]);
  assert.equal(addTrait(angels, card('Fallen Angels')), angels);
  const two = addTrait(angels, ON_THE_RUN);
  assert.equal(removeTrait(two, 'Fallen Angels').modifiedStats.health, 6);
  assert.deepEqual(removeTrait(angels, 'Fallen Angels').modifiedStats, start.modifiedStats);
  assert.equal(addTrait(start, card("El Tejon's Desperados")).modifiedStats.health, 12);
  const dealers = addTrait(group('Bandits', { ...bandit, brutal: true }), card('Deathdealers')).modifiedStats.ranged;
  assert.deepEqual([dealers.toHit, dealers.range, dealers.shots, dealers.damage], ['3+', 12, 3, 4]);
  // Base Health only: 18 + 10 per Hero style sheets keep the per-Hero part.
  const harbinger = addTrait(group('Harbinger', { health: 48, baseHealth: 18, xp: '10', xpEach: '5', abilities: [] }), ENEMY_TRAITS.Harbinger.cards.find((c) => c.name === 'Blasphemous Name'));
  assert.deepEqual([harbinger.modifiedStats.health, harbinger.modifiedStats.xp], [84, '15']);
});

test('Trait text is read like any other Enemy ability', () => {
  const snake = addTrait(group('Serpentmen Warriors', bandit), PACK_TRAITS.Serpentmen.cards.find((c) => c.name === 'Ghost Snake Tribe'));
  const m = groupMechanics(snake);
  assert.equal(m.regeneration.amount, 1);
  assert.equal(m.horror[0].hits, 1);
});

test('Trait decks: the misprinted Strangler card, extra cards and rolls', () => {
  assert.ok(ENEMY_TRAITS.Stranglers.cards.some((c) => c.name === 'Feasting on Flesh'));
  assert.ok(rollTrait('Stranglers', 4).card);
  assert.equal(rollTrait('Stranglers', 3).card, null);
  assert.ok(ENEMY_TRAITS.HellBats.cards.some((c) => c.name === 'Charged Wings'));
  assert.ok(!ENEMY_TRAITS.Slashers.cards.some((c) => c.name === 'Feasting on Flesh'));
  assert.ok(traitChoices('Bandits').some((c) => c.card.name.startsWith('Corrupted')));
  const lib = (c) => REFERENCE_DECKS.find((d) => d.category === c);
  assert.match(lib('Enemy Packs: Infamous Bandit Gangs').entries.find((e) => e.item === 'Brimstone Devils').description, /XP \+20 · Bounty \$50 each/);
  assert.ok(lib('Justice Encounters') && !lib('Warrants: Encounters'));
});

test('Bounties are paid with the fight', () => {
  const killed = (g) => ({ ...g, figures: { 0: { wounds: 99, credit: {}, killer: 'a' } } });
  assert.equal(scoreBattle([killed(addTrait(group('Bandits', bandit), ON_THE_RUN))]).awards.a.gold, 25);
  assert.equal(scoreBattle([killed(addTrait(group('Ogre', { ...bandit, size: 'Large' }), ON_THE_RUN))]).goldAll, 100);
});

test('pack Encounters do what they say', async () => {
  const card = (n) => [...BIG_SCORE_ENCOUNTERS, ...JUSTICE_ENCOUNTERS].find((c) => c.name === n);
  const ui = (v) => ({ roll: async (n) => Array(n).fill(v), peril: async () => 3 });
  const heroes = ['a', 'b', 'c'].map((id) => hero(id));
  const gate = await runPlan({ plan: planCard(card('Reinforced Gate')), heroes, ui: ui(1) });
  assert.equal(gate.darkness, 3);
  const guard = await runPlan({ plan: planCard(card('Sleeping Guard')), heroes, ui: ui(1) });
  assert.ok(guard.attack);
  const job = await runPlan({ plan: planCard(card('Inside Job'), { choice: 1 }), heroes, ui: ui(2) });
  assert.ok(job.darkness >= 2 && job.darkness <= 4, String(job.darkness));
  const trail = planCard(card('Hot on their Trail'));
  const lost = await runPlan({ plan: trail.triggers[0], heroes, ui: ui(1), picks: { some: ['a'] } });
  assert.equal(lost.patches[0].currentGrit, 0);
  const less = await runPlan({ plan: planCard(card('Tripwire')), heroes: [heroes[0]], ui: ui(6), board: { lessDice: 1 } });
  assert.equal((less.lines.find((l) => l.includes("Cunning")).match(/6(?=[,\]])/g) || []).length, 2, 'Uninvited Guests: 3 Cunning rolls 2 dice');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as sheets from '../src/data/enemyCards/officialEnemies.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { CHALLENGES } from '../src/data/challengeDecks.js';
import { drawSpell, SPELL_DECKS, spellDecksFor } from '../src/data/enemies/spellDecks.js';
import { rollTrait } from '../src/utils/enemyTraitCards.js';
import { extraDecks, startModes, themeThreat } from '../src/utils/adventureModes.js';
import { challengeDarkness } from '../src/utils/challenge.js';
import { startThreat, buildThreatGroups } from '../src/utils/threatGroups.js';
import { sheetStats } from '../src/utils/threatDraw.js';
import { planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';

const S = { Mines: Object.values(sheets).find(Array.isArray) };
const hero = (id, over) => ({ id, name: id, level: 3, keywords: [], currentGrit: 1, maxHealth: 40, currentHealth: 40, stats: { Strength: 2, Agility: 2, Cunning: 2, Spirit: 2, Lore: 2, Luck: 2 }, ...over });
const count = (l) => l.reduce((n, c) => n + (c.copies || 1), 0);
const leader = (name) => buildThreatGroups({ name, world: 'Mines', level: 'epic', enemies: [{ name, quantity: '1', sheet: null }] }, 'Mines', S, [hero('a'), hero('b')])[0];

test('Trederra decks match the printed card lists', () => {
  const t = otherWorldArtifacts.filter((c) => c.world === 'Trederra' && !c.noDraw);
  assert.deepEqual([ENCOUNTER_DECKS.Trederra.length, count(ENCOUNTER_DECKS.Trederra), t.length, count(t)], [16, 18, 16, 20]);
  assert.ok(ENCOUNTER_DECKS.Trederra.every((c) => c.flavor));
});

test('Challenge Pack 2 deck sizes match the scans', () => {
  const c = CHALLENGES.rampage_at_black_rock;
  for (const level of ['low', 'medium', 'high']) assert.equal(count(c.threats.filter((t) => t.level === level)), 5);
  assert.equal(count(c.darkness), 4);
  const boss = startThreat('Mines', 'epic', S, [hero('a'), hero('b')], { card: 'rampage_at_black_rock', modes: startModes(['lostArmy'], [hero('a')]) });
  assert.deepEqual(boss.groups.map((g) => [g.name, g.count, g.traits.length]), [['The Devil of Black Rock', 1, 0]]);
  assert.equal(challengeDarkness(c, () => 0).name, 'Infected Scratch');
});

test('Hellfire Witch and Grand Shaman use their reference cards', () => {
  const base = (n) => sheetStats(S, 'Mines', n, false, 2);
  const w = leader('Hellfire Witch').modifiedStats, h = base('Hellfire Succubi');
  assert.deepEqual([w.health, w.combat, w.xp, w.xpEach], [h.health * 2, h.combat * 2, 10, 5]);
  assert.equal(leader('Grand Shaman').modifiedStats.health, Number(base('Serpentmen Shaman').health) + 12);
});

test('Enemies find their own spell decks', () => {
  const ids = (g) => spellDecksFor(g).map((d) => d.id + (d.mastery ? '+' : ''));
  const sheet = (n) => ({ baseStats: sheetStats(S, 'Mines', n, false, 3) });
  assert.deepEqual(ids(leader('Hellfire Witch')), ['shadow']);
  assert.deepEqual(ids(leader('Grand Shaman')), ['serpent+']);
  assert.deepEqual(ids(sheet('Serpentmen Shaman')), ['serpent']);
  assert.deepEqual(ids(sheet('The Undead Gunslinger')), ['shots']);
  assert.deepEqual(ids(sheet('Slashers')), []);
  assert.deepEqual(SPELL_DECKS.map((d) => count(d.cards)), [10, 8, 6, 18, 6, 8, 8, 6, 5, 8, 5, 5, 5, 7, 4, 5, 6, 8, 3, 6, 3, 2, 2, 7]);
  assert.ok(drawSpell(SPELL_DECKS[1]).name);
});

test('Shots and Spells do what they say', async () => {
  const card = (n) => SPELL_DECKS.flatMap((d) => d.cards).find((c) => c.name === n);
  const run = (n, i, roll) => runPlan({ plan: planCard({ ...card(n), effect: '' }).triggers[i], heroes: [hero('a')], picks: { some: ['a'] }, ui: { roll: async (k) => Array(k).fill(roll), peril: async () => 3 } });
  assert.equal((await run("The Devil's Calling", 0, 1)).patches[0].currentHealth, 28);
  // 1 Hit of 3 Damage (Hero Level) on a D6 of 1, Defense failed.
  assert.equal((await run('Rapid Fire', 0, 1)).patches[0].currentHealth, 37);
});

test('Traits come on 4+ for Void Spiders, Harbinger and Goliath', () => {
  for (const n of ['Void Spiders', 'Harbinger', 'Goliath']) assert.deepEqual([!!rollTrait(n, 3).card, !!rollTrait(n, 4).card], [false, true], n);
  assert.deepEqual([!!rollTrait('Hungry Dead', 3).card, !!rollTrait('Hungry Dead', 4).card], [true, false]);
});

test('Hellfire, Lost Army and Badlands modes', () => {
  const posse = ['a', 'b', 'c'].map((id) => hero(id));
  const on = (id) => ({ modes: startModes([id], posse) });
  assert.equal(extraDecks(on('hellfire'), () => 0)[0].name, 'Hellfire');
  assert.equal(extraDecks(on('hellfire'), () => 0.9).length, 0);
  assert.deepEqual(themeThreat(on('hellfire'), 'low', () => 0).card.enemies.at(-1).name, 'Hellfire Witch');
  assert.ok(themeThreat(on('hellfire'), 'low', () => 0.3).card.enemies.every((e) => e.name === 'Hellfire Succubi'));
  assert.equal(themeThreat(on('lostArmy'), 'low', () => 0.6).card, null);
  const seen = new Set();
  for (let i = 0; i < 80; i++) for (const id of ['hellfire', 'lostArmy']) for (const g of startThreat('Mines', 'low', S, posse, on(id)).groups) seen.add(g.name);
  for (const n of ['Hellfire Succubi', 'Hellfire Witch', 'The Lost Army']) assert.ok(seen.has(n), n);
  for (const g of startThreat('Mines', 'low', S, posse, on('badlands')).groups) assert.ok(g.traits.some((t) => t.name === 'The Badlands' && t.done.includes('+2 Health')), g.name);
});

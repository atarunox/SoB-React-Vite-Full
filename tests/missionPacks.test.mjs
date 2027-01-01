import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
const sheets = Object.groupBy(officialEnemies, (e) => e.world || 'Mines');
import { missionPackThreats } from '../src/data/enemies/missionPackThreats.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { threatPool } from '../src/utils/threatDraw.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { MODES } from '../src/data/adventureModes.js';
import { startModes } from '../src/utils/adventureModes.js';
import { MISSIONS } from '../src/data/missions.js';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { planCard } from '../src/utils/cardPlan.js';
import { LIBRARY, NORSE, SPANISH, TUNNELS, VALLEY } from '../src/utils/settingNames.js';
import { COBARRI_ENCOUNTERS, PROMETHEON_ENCOUNTERS, TUNNEL_ENCOUNTERS } from '../src/data/encounters/packEncounters.js';

const posse = (n, level = 1) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, name: 'H' + i, level, stats: {} }));
const card = (name) => missionPackThreats.find((c) => c.name === name || c.name.startsWith(name));
const build = (name, n = 4, level = 1) => buildThreatGroups(card(name), card(name).world, sheets, posse(n, level));
const total = (d) => d.reduce((n, c) => n + (c.copies || 1), 0);

test('each pack has 5 or 6 home Threats, 3 scaled ones and 2 Epic ones', () => {
  for (const [home, other, n] of [[SPANISH, VALLEY, 6], [NORSE, LIBRARY, 6], ['Mines', 'Trederra', 3]]) {
    assert.equal(total(missionPackThreats.filter((c) => c.world === home)), n, home);
    assert.equal(total(missionPackThreats.filter((c) => c.world === other)), 5, other);
  }
});

test('a leader and his group share one Trait, and "2 Trait cards" are never the same one', () => {
  for (let i = 0; i < 40; i++) {
    for (const name of ['1 Cobarri Huntmaster', '1 Defender Primus', '1 Monarchy Guard Captain']) {
      const [boss, group] = build(name);
      assert.equal(boss.traits.length, 1); assert.deepEqual(boss.traits.map((t) => t.name), group.traits.map((t) => t.name));
    }
    for (const name of ['6 Cobarri Asp Guard', "The Archive's Finest", 'Monarchy Royal Guard']) assert.equal(new Set(build(name)[0].traits.map((t) => t.name)).size, 2, name);
  }
});

test('Health printed on the Threat cards', () => {
  const sheet = (n, side = 'normal') => Number(officialEnemies.find((e) => e.name === n).stats[side].health);
  const base = (name, n, level) => Number(build(name, n, level)[0].baseStats.health);
  assert.equal(base('D3 Prometheon', 2), sheet('Prometheon Defenders') - 4);
  assert.equal(base('Peril Die Prometheon', 4), sheet('Prometheon Defenders'));
  const scaled = missionPackThreats.find((c) => c.name === 'Prometheon Defenders');
  assert.deepEqual([2, 4].map((n) => Number(buildThreatGroups(scaled, LIBRARY, sheets, posse(n))[0].baseStats.health)), [8, 12]);
  assert.equal(base("The Archive's Finest", 4), 2 * sheet('Prometheon Defenders'));
  assert.equal(base('1 Cobarri Huntmaster', 4), sheet('Cobarri Headhunters') + 8);
  assert.equal(base('1 Cobarri Huntmaster', 4, 5), sheet('Cobarri Headhunters', 'brutal') + 16);
  assert.equal(base('1 Monarchy Guard Captain', 4, 5), sheet('Monarchy Iron Swords', 'brutal') + 20);
});

test('the pack Encounters with a Theme Icon stay out of every World deck', () => {
  assert.deepEqual([COBARRI_ENCOUNTERS.length, PROMETHEON_ENCOUNTERS.length, total(TUNNEL_ENCOUNTERS)], [10, 10, 14]);
  const all = new Set(Object.values(ENCOUNTER_DECKS).flat().map((c) => c.id));
  for (const c of [...COBARRI_ENCOUNTERS, ...PROMETHEON_ENCOUNTERS]) assert.ok(!all.has(c.id), c.name);
  for (const c of [...COBARRI_ENCOUNTERS, ...PROMETHEON_ENCOUNTERS, ...TUNNEL_ENCOUNTERS]) {
    const plain = JSON.stringify(c), plans = c.choices ? c.choices.map((x) => planCard({ ...c, choices: undefined, rules: x.rules })) : [planCard(c)];
    for (const p of plans) { assert.ok(p.steps.length + p.triggers.length, c.name); for (const s of [...p.steps, ...p.triggers.flatMap((t) => t.steps)]) if (s.note) assert.ok(plain.includes(JSON.stringify(s.note).slice(1, -1)), `${c.name}: ${s.note}`); }
  }
});

test('the Trederran Tunnels: Mines tiles and Depth Events, Trederra Threats, its own Encounters', () => {
  assert.equal(MAP_DECKS[TUNNELS], MAP_DECKS.Mines);
  assert.equal(depthChart(TUNNELS), depthChart('Mines'));
  assert.ok(ENCOUNTER_DECKS[TUNNELS].some((c) => c.name === 'Pressure Mine'));
  assert.ok(threatPool(TUNNELS, 'medium').cards.some((c) => c.name === 'Monarchy Iron Swords'));
  assert.ok(threatPool(TUNNELS, 'epic').cards.length > 2);
});

test('the three Theme Adventures and their Missions', () => {
  for (const [id, n] of [['cobarri', 4], ['prometheon', 2], ['monarchy', 4]]) {
    assert.ok(MODES.some((m) => m.id === id));
    const own = MISSIONS.filter((m) => m.mode === id);
    assert.equal(own.length, n, id);
    assert.ok(startModes([], posse(2), Math.random, own[0].id)[id]);
  }
});

test('Library Knowledge changes Targa Enemies for the rest of the Adventure', async () => {
  const { startThreat } = await import('../src/utils/threatGroups.js');
  const { LIBRARY_KNOWLEDGE, knowledgeRow } = await import('../src/data/charts/libraryKnowledge.js');
  assert.equal(LIBRARY_KNOWLEDGE.length, 12);
  assert.equal(knowledgeRow(15).name, 'The Omega Protocol');
  const plain = Number(officialEnemies.find((e) => e.name === 'Prometheon Defenders').stats.normal.defense);
  for (let i = 0; i < 200; i++) {
    const { groups } = startThreat(LIBRARY, 'medium', sheets, posse(4), { library: 10 });
    for (const g of groups) assert.equal(g.traits.some((t) => t.name === 'Counter Offense Pattern Epsilon'), (g.baseStats.keywords || []).includes('Targa'), g.name);
    const p = groups.find((g) => g.name === 'Prometheon Defenders');
    if (p) { assert.equal(Number(p.baseStats.defense), plain + 2); break; }
  }
});

test('the Adventure Book Missions have their maps, and Lair of the Croxin its own Epic card', async () => {
  const { existsSync } = await import('node:fs');
  for (const m of MISSIONS.filter((x) => x.map)) assert.ok(existsSync(`public/assets/images/maps/mission/${m.map}.webp`), m.name);
  for (const pack of ['Gates of Valhalla (Story Campaign)', 'Valley of the Serpent Kings (Story Campaign)']) assert.equal(MISSIONS.filter((m) => m.pack === pack).length, 8);
  const { startThreat } = await import('../src/utils/threatGroups.js');
  for (const [card, boss] of [['lair_of_the_croxin', 'Croxin Beast'], ['a_call_to_war', 'Temple Master'], ['the_serpent_s_lair', 'Cobarri Huntmaster'], ['into_the_underground', 'Monarchy Guard Captain'], ['twilight_of_the_gods', 'Thunderforged Titan'], ['reliquary', 'High Priest']])
    assert.ok(startThreat('Mines', 'epic', sheets, posse(4), { card }).groups.some((g) => g.name === boss), card);
});

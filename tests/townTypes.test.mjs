import test from 'node:test';
import assert from 'node:assert/strict';
import { TOWN_TYPES } from '../src/data/townTypes.js';
import { noTown, townRules } from '../src/utils/townTypes.js';
import { planCard } from '../src/utils/cardPlan.js';
import { runPlan } from '../src/utils/runPlan.js';
import { shopDataById, FRONTIER_TOWN_IDS } from '../src/data/shopDataByID.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { mineArtifacts } from '../src/data/items/mineArtifacts.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { filterHexGear } from '../src/utils/hexContent.js';

const hero = (o = {}) => ({ id: 'h', name: 'Ann', gold: 0, currentHealth: 10, maxHealth: 10, stats: { Strength: 2 }, gear: {}, inventory: [], ...o });
const ui = (rolls) => ({ roll: async (n) => Array.from({ length: n }, () => rolls.shift() ?? 4), peril: async () => 3, promptChoice: async () => 0 });

test('all seven Town types have a full event chart and real Locations', () => {
  assert.equal(Object.keys(TOWN_TYPES).length, 7);
  for (const t of Object.values(TOWN_TYPES)) {
    assert.equal(t.daily.length, 6, t.name);
    for (const id of [...(t.always || []), ...(t.never || []), ...(t.goodsAt ? [t.goodsAt] : [])]) assert.ok(FRONTIER_TOWN_IDS.includes(id) && shopDataById[id], id);
    for (const id of t.goods || []) assert.ok(gearCards.some((g) => g.id === id), id);
    for (const c of [...t.daily, ...t.options, t.day, t.arrive].filter(Boolean)) { const p = planCard(c); assert.ok(p.steps.length + p.triggers.length, c.name); }
  }
});

test('Town types change prices, close Locations and reset', () => {
  const mining = townRules({ townType: 'mining' });
  assert.equal(mining.price('generalStore', 100), 75);
  assert.equal(mining.price('generalStore', 30), 25);
  assert.equal(mining.price('generalStore', 10), 10);
  assert.equal(mining.price('saloon', 100), 100);
  assert.equal(mining.darkStone, 150);
  assert.equal(mining.eventDice, 2);
  assert.equal(townRules({ townType: 'mining', townLasting: ['Blast Mining Accident'] }).price('generalStore', 100), 100);
  assert.equal(townRules({ townType: 'mining', townLasting: ['Dark Stone Overflowing'] }).darkStone, 100);
  assert.deepEqual(townRules({ townType: 'river' }).price('saloon', { gold: 20, darkStone: 1 }), { gold: 30, darkStone: 1 });
  assert.match(townRules({ townType: 'outlaw' }).closed('sheriffsOffice'), /never/);
  assert.match(townRules({ townType: 'ruins', townDestroyed: ['saloon'] }).closed('saloon'), /destroyed/);
  assert.match(townRules({ ...noTown, townDestroyed: ['saloon'] }).closed('saloon'), /closed/);
  assert.equal(townRules({ townDestroyed: ['saloon'], ...noTown }).closed('saloon'), null);
  assert.deepEqual([townRules({ townPriceUp: 50 }).price('saloon', 100), townRules({ townType: 'mining', townPriceUp: 50 }).price('generalStore', { gold: 100 }).gold], [150, 125]);
  assert.equal(townRules(undefined).price('saloon', 5), 5);
});

test('working the Cut adds a die for each Mutation, and pays per 4+', async () => {
  const card = TOWN_TYPES.mutant.options[0];
  const h = hero({ mutations: [{ name: 'Tentacle Arm', type: 'Mutation' }] });
  const action = planCard(card).triggers[0];
  const r = await runPlan({ plan: action, heroes: [h], picks: { some: ['h'] }, ui: ui([4, 6, 2]) });
  assert.match(r.lines[0], /\[4, 6, 2\]/);
  assert.equal(r.patches[0].gold, 60);
});

test('Scum and Villainy adds Unwanted Attention on 1 or 2', async () => {
  const plan = planCard(TOWN_TYPES.outlaw.day);
  const run = async (d) => (await runPlan({ plan, heroes: [hero()], picks: {}, ui: ui([d]) })).patches[0]?.unwantedAttention;
  assert.equal(await run(2), 1);
  assert.ok(!(await run(3)));
});

test('item cards match the scans', () => {
  const g = (n) => gearCards.find((x) => x.name === n), m = (n) => mineArtifacts.find((x) => x.name.replace(/’/g, "'") === n), o = (n) => otherWorldArtifacts.find((x) => x.name === n);
  for (const n of ['Old Keys', 'Executioner Pistol', 'Bandolier Strap']) assert.ok(g(n), n);
  assert.equal(m('Book of the Occult').value, 125);
  assert.equal(m('Shadow Shard').darkStone, 2);
  assert.equal(o('Vac-Suit').value, 750);
  for (const n of ['Arm Wraps', 'Insulated Gloves', 'Junk Bombs']) assert.ok(o(n), n);
  assert.equal(new Set(gearCards.map((x) => x.id)).size, gearCards.length);
  // "+2 Sanity" on the Derelict Ship cards used to do nothing.
  const base = calculateCurrentStats(hero()).stats, worn = calculateCurrentStats(hero({ gear: { Gloves: o('Thermal Gloves') } })).stats;
  assert.equal((worn.Sanity || 0) - (base.Sanity || 0), 2);
  const cross = calculateCurrentStats(hero({ gear: { Neck: m('Cross of Hidalgo') } })).stats;
  assert.equal(cross.Combat, base.Combat);
  // Town-only goods are never drawn as Gear.
  assert.ok(!filterHexGear(gearCards).some((x) => x.townOnly));
});

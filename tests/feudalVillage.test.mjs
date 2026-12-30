import test from 'node:test';
import assert from 'node:assert/strict';
import { FEUDAL_ENTRIES, FEUDAL_LOCATIONS, FEUDAL_VILLAGE_IDS, VILLAGE_CAMP, feudalEntry } from '../src/data/townLocations/FeudalVillage/index.js';
import { VILLAGE_TYPES, VILLAGE_GOODS } from '../src/data/townLocations/FeudalVillage/villageTypes.js';
import { villageDailyEvents } from '../src/data/townLocations/FeudalVillage/villageDaily.js';
import { PACHINKO, VILLAGE_CAMP_HAZARDS, VILLAGE_TOWN_EVENTS, VILLAGE_TYPE_ROLL } from '../src/data/townLocations/FeudalVillage/expanded.js';
import { performVillageService, runVillageEvent, villagePrice, villageServiceReady } from '../src/utils/locationHandlers/feudalVillage.js';
import { LIBRARY_ENTRIES } from '../src/data/SidebagLibrary.js';

const HERO = () => ({ id: 'a', name: 'Ada', level: 3, xp: 0, gold: 5000, darkStone: 40, currentHealth: 200, maxHealth: 200, currentSanity: 200, maxSanity: 200, currentCorruption: 0, maxCorruption: 50, currentGrit: 2, Grit: 3,
  keywords: ['Samurai', 'Soldier', 'Magik', 'Outlaw', 'Stealth', 'Performer', 'Traveler', 'Myth'], stats: { Strength: 3, Agility: 3, Cunning: 3, Spirit: 3, Lore: 3, Luck: 3, Initiative: 5, Combat: 2 },
  brotherhoodTraining: 12, arcaneResearch: 12, conditions: { injury: [{ id: 'i1', type: 'Injury', name: 'Broken Arm', roll: 21 }], madness: [{ id: 'm1', type: 'Madness', name: 'Afraid', roll: 21 }] }, gear: {}, inventory: [{ id: 'k', uid: 'k1', name: 'Katana', value: 800, upgradeSlots: 2, slot: 'Hand Weapon' }, { id: 'fv_specimen_jar', name: 'Specimen Jar', value: 150 }] });
/** A Village visit where every die is `face` (or random) and every choice is `choose`. */
function visit(shopId, { face = 0, choose = 0, hero = HERO(), flags = {} } = {}) {
  let rolls = 0;
  const heroes = { a: hero, b: { ...HERO(), id: 'b', name: 'Bo' } }, stay = {}, calls = [];
  const set = (id, p) => { heroes[id] = { ...heroes[id], ...(typeof p === 'function' ? p(heroes[id]) : p) }; };
  const ctx = { shopId, size: 'medium', flags, getHero: () => heroes.a, updateHero: (p) => set('a', p), getOther: (id) => heroes[id], updateOther: set, posse: () => Object.values(heroes), heroesHere: () => ['a', 'b'],
    roll: async (n, sides) => Array.from({ length: n }, () => (rolls++ > 60 ? 3 : face) || 1 + Math.floor(Math.random() * sides)), promptChoice: async (_, o) => Math.min(choose, o.length - 1), promptNumber: async (_, o) => o.initial ?? o.max,
    setFlags: (p) => { Object.assign(flags, p); calls.push('flags'); }, stay: (k) => stay[k], setStay: (k, v) => { stay[k] = v; }, close: () => calls.push('close'), endVisit: () => calls.push('leave'), fleeTown: () => calls.push('flee'),
    track: () => calls.push('track'), hazardMod: () => calls.push('mod'), skipTownEvent: () => calls.push('skip'), destroyRandom: () => 'Shrine', drawArtifact: async (world) => ({ artifact: { id: 'x', name: 'Relic', value: 600, effects: [] }, world: world || 'Jargono' }), drawGear: async () => ({ id: 'g', name: 'Rope' }) };
  return { ctx, heroes, stay, calls, flags };
}

test('all twelve Locations are complete', () => {
  assert.equal(FEUDAL_VILLAGE_IDS.length, 12);
  for (const l of FEUDAL_LOCATIONS) assert.deepEqual(l.events.map((e) => e.roll), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], l.name);
  assert.equal(new Set(FEUDAL_ENTRIES.map((e) => e.id)).size, FEUDAL_ENTRIES.length);
  for (const e of FEUDAL_ENTRIES) if (e.type === 'Service') assert.ok(villageServiceReady(e.id), `${e.id} has no rules`);
  for (const e of FEUDAL_ENTRIES) if (e.grantsToken) assert.ok(LIBRARY_ENTRIES.some((c) => c.entries.some((t) => t.item === e.grantsToken.type)), `${e.grantsToken.type} is not a Side Bag Token`);
});

test('every event and service runs, whatever is rolled or chosen', async () => {
  for (const face of [0, 1, 4, 6]) for (const choose of [0, 1, 2]) {
    for (const l of [...FEUDAL_LOCATIONS, VILLAGE_CAMP]) for (let r = 2; r <= 12; r++) {
      const v = visit(l.id, { face, choose }), log = await runVillageEvent(v.ctx, r);
      assert.ok(log.length && log.every((t) => typeof t === 'string' && !/undefined|NaN|\[object/.test(t)), `${l.id} ${r}: ${log}`);
      for (const h of Object.values(v.heroes)) for (const k of ['gold', 'darkStone', 'currentHealth', 'xp', 'currentSanity']) assert.ok(Number(h[k]) >= 0, `${l.id} ${r} ${k} ${h[k]}`);
    }
    for (const e of FEUDAL_ENTRIES.filter((x) => x.type === 'Service')) {
      const hero = HERO(); if (e.only?.includes('Holy')) hero.keywords.push('Holy');
      const v = visit(e.shopId, { face, choose, hero }); if (e.villageType) v.ctx.typeId = e.villageType;
      const res = await performVillageService(e.id, v.ctx);
      assert.ok(res.log.length && res.log.every((t) => typeof t === 'string' && !/undefined|NaN|\[object/.test(t)), `${e.id}: ${res.log}`);
      for (const k of ['gold', 'darkStone', 'currentHealth']) assert.ok(Number(v.heroes.a[k]) >= 0, `${e.id} ${k}`);
    }
  }
});

test('printed results', async () => {
  let v = visit('samuraiLord', { face: 6 });
  await runVillageEvent(v.ctx, 2);
  assert.deepEqual([v.heroes.a.xp, v.heroes.b.xp, v.calls.includes('leave'), v.calls.includes('close')], [25, 25, true, false]);
  v = visit('teaHouse', { face: 6, hero: { ...HERO(), currentHealth: 12 } }); await runVillageEvent(v.ctx, 2);
  assert.equal(v.heroes.a.isDead, true);
  v = visit('shrine', { face: 1 }); await runVillageEvent(v.ctx, 3);
  assert.deepEqual([v.heroes.a.maxSanity, v.heroes.a.currentSanity], [197, 197]);
  v = visit('guardHouse', { face: 3 }); await runVillageEvent(v.ctx, 12);
  assert.equal(v.heroes.a.maxHealth, 202);
  v = visit('guardHouse', { face: 3, flags: { stoneEach: 50 } }); await performVillageService('fv_gh_sell_stone', v.ctx);
  assert.deepEqual([v.heroes.a.gold, v.heroes.a.darkStone], [5000 + 40 * 150, 0]);
  v = visit('brotherhoodTemple', { face: 6 });
  assert.equal((await performVillageService('fv_trial_monkey', v.ctx)).used, false);
  await performVillageService('fv_trial_initiate', v.ctx);
  assert.deepEqual([v.heroes.a.gold, v.heroes.a.brotherhoodTraining, v.heroes.a.templeTrials], [4750, 11, ['initiate']]);
  assert.match((await performVillageService('fv_trial_monkey', v.ctx)).log[0], /One per Town Stay/);
  v = visit('teaHouse', { hero: { ...HERO(), keywords: [] } });
  assert.deepEqual(await performVillageService('fv_create_emblem', v.ctx), { used: false, log: ['Magik or Performer Heroes only.'] });
  v = visit('teaHouse', { face: 6 }); await performVillageService('fv_create_emblem', v.ctx);
  assert.equal(v.heroes.a.inventory[0].upgrades[0].card.name, 'War Emblem');
  assert.equal(v.heroes.a.darkStone, 36);
  v = visit('gamblingParlor', { face: 4 }); await performVillageService('fv_pachinko', v.ctx); // Peril 4, then two 4s: paid 1 + 1.
  assert.equal(v.heroes.a.darkStone, 38);
  assert.equal(Object.keys(PACHINKO).length, 11);
});

test('prices of the day', () => {
  assert.equal(villagePrice(100, { priceAdd: 50 }), 150);
  assert.equal(villagePrice(50, { priceAdd: -50, priceMin: 25 }), 25);
  assert.equal(villagePrice(10, { priceAdd: -50, priceMin: 25 }), 10);
  assert.equal(villagePrice(25, { half: true }), 15);
  assert.deepEqual(villagePrice({ darkStone: 6 }, { stoneLess: true }, { holy: true }), { darkStone: 4 });
  assert.equal(villagePrice('Free', { priceAdd: 100 }), 'Free');
});

test('Village types, Daily Events and charts', () => {
  assert.equal(villageDailyEvents.length, 25);
  const types = Object.keys(VILLAGE_TYPES);
  assert.equal(types.length, 8);
  assert.deepEqual([...new Set(Object.values(VILLAGE_TYPE_ROLL).filter(Boolean))].sort(), [...types].sort());
  for (const t of Object.values(VILLAGE_TYPES)) {
    assert.equal(t.daily.length, 6, t.name);
    for (const id of [...(t.always || []), ...(t.never || [])]) assert.ok(FEUDAL_VILLAGE_IDS.includes(id), id);
    for (const g of t.goods || []) assert.ok(VILLAGE_GOODS.some((x) => x.id === g), g);
  }
  for (const [chart, lo] of [[VILLAGE_CAMP_HAZARDS, 0], [VILLAGE_TOWN_EVENTS, 0]]) for (let n = lo; n <= 12; n++) assert.equal(chart.filter((e) => n >= e.from && n <= e.to).length, 1, String(n));
  assert.equal(feudalEntry('fv_katana').cost.gold, 800);
});

import { applyConditionMax } from '../src/utils/heroConditions.js';
import { dishonorPatch, honorAfterMission, honorOf } from '../src/utils/honor.js';
import { hasKeyword } from '../src/utils/keywords.js';
import { buildVillage, townKind, townRules } from '../src/utils/townTypes.js';
import { MODES } from '../src/data/adventureModes.js';
import { extraDecks, themeThreat } from '../src/utils/adventureModes.js';
import { startThreat } from '../src/utils/threatGroups.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { expandedTravelHazardChart } from '../src/data/charts/expandedTravelHazardChart.js';
import { missionById, missionWorld } from '../src/data/missions.js';
import { DEPTH_EVENTS } from '../src/data/charts/depthEvents.js';
import { planCard } from '../src/utils/cardPlan.js';

test('Dishonored takes 2 Health and Sanity for each Hero Level, never below 5, and gives them back', () => {
  let h = { id: 'a', level: 3, maxHealth: 14, currentHealth: 14, maxSanity: 8, currentSanity: 8, conditions: {} };
  const save = (p) => { h = applyConditionMax(h, { ...h, ...p }); };
  save(dishonorPatch(h));
  assert.deepEqual([h.maxHealth, h.maxSanity, honorOf(h), hasKeyword(h, 'Dishonored')], [8, 5, 'Dishonored', true]);
  save(dishonorPatch(h));
  assert.deepEqual([h.maxHealth, h.maxSanity, honorOf(h)], [8, 5, 'Gravely Dishonored']);
  assert.equal(honorAfterMission(h, true, 3), null);
  assert.equal(honorAfterMission(h, false).isDead, true);
  save(honorAfterMission(h, true, 4));
  assert.deepEqual([h.maxHealth, h.maxSanity, honorOf(h)], [14, 8, null]);
});

test('building a Village', () => {
  for (const [id, t] of [[null, {}], ...Object.entries(VILLAGE_TYPES)]) for (const size of ['small', 'medium', 'large']) {
    const v = buildVillage(size, id), want = id === 'fishing' ? { small: 3, medium: 4, large: 6 }[size] : { small: 4, medium: 6, large: 8 }[size] + (id === 'tradingPort' ? 1 : 0);
    assert.equal(new Set(v.villageLocations).size, want, `${id} ${size}`);
    for (const must of t.always || []) assert.ok(v.villageLocations.includes(must));
    for (const no of t.never || []) assert.ok(!v.villageLocations.includes(no));
  }
  assert.equal(townKind({}, 'Forbidden Fortress'), 'feudal');
  assert.equal(townKind({}, 'Mines'), 'frontier');
  assert.equal(townKind({}, 'Blasted Wastes'), 'wastes');
  assert.equal(townKind({ townKind: 'frontier' }, 'Forbidden Fortress'), 'frontier');
  assert.equal(townRules({ townType: 'outlawHaven' }).price('samuraiLord', 750), 650);
  assert.deepEqual(townRules({ townType: 'takobakeVillage' }).price('sacredGarden', { darkStone: 6 }), { darkStone: 4 });
  assert.equal(townRules({ townType: 'mountain' }).price('tavern', 50, { grantsToken: {} }), 40);
  assert.ok(townRules({ villageLocations: ['shrine'] }).absent('tavern'));
});

test('Fortress Adventure cards', () => {
  const on = (id) => ({ modes: { [id]: {} } });
  for (const m of MODES.filter((x) => x.pack === 'Forbidden Fortress')) if (m.deck) assert.ok(m.deck.length, m.name);
  assert.equal(extraDecks(on('sacredMountains'), () => 0.4).length, 1); // a 3
  assert.equal(extraDecks(on('sacredMountains'), () => 0.2).length, 0); // a 2
  assert.match(themeThreat(on('spiderQueen'), 'epic').card.enemies.map((e) => e.name).join(), /Jorogumo/);
  assert.match(themeThreat(on('fallenTemple'), 'low', () => 0.9).card.enemies.map((e) => e.name).join(), /Takobake|Fallen|Komuso/);
  assert.equal(themeThreat(on('oniCastle'), 'low', () => 0).card.enemies[1].quantity, 'D3');
  const sheets = Object.groupBy(officialEnemies, (e) => e.world || 'Mines'), posse = [1, 2, 3].map((n) => ({ id: String(n), level: 1 }));
  for (let i = 0; i < 40; i++) {
    const r = startThreat('Forbidden Fortress', 'low', sheets, posse, { home: 'Forbidden Fortress', ...on('holyExpedition') });
    for (const g of r?.groups || []) assert.ok((g.traits || []).some((t) => /Holy Expedition|Corrupted/.test(t.name)), g.name);
  }
});

test('Village Missions, Depth Events and Travel Hazards', () => {
  for (const id of ['village_raid', 'burn_it_to_the_ground', 'assassination_plot', 'the_dark_well', 'village_overrun', 'honor_duel_solo']) assert.equal(missionWorld(missionById(id)), 'Forbidden Fortress', id);
  assert.equal(DEPTH_EVENTS['Feudal Village'].length, 6);
  assert.equal(new Set(expandedTravelHazardChart.map((h) => h.roll)).size, 36);
  for (const h of expandedTravelHazardChart) for (const r of h.rules || []) if (r.action) assert.ok(planCard({ name: h.name, rules: [r.text] }).steps.some((s) => s.do || s.test), `${h.name}: ${r.text}`);
});

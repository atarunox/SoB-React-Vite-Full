import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import * as C from '../src/utils/heroConditions.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { getConditionRules } from '../src/utils/conditionRules.js';
import { buildTurnOrder } from '../src/utils/turnOrder.js';
import { resolveCorruptionHits } from '../src/utils/combatResolution.js';

const make = (over = {}) => ({ id: 'a', name: 'A', maxHealth: 12, currentHealth: 10, maxSanity: 12, currentSanity: 12, Grit: 2,
  currentCorruption: 1, maxCorruption: 5, stats: { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 3, Luck: 1, Initiative: 4, Combat: 2 }, gear: {}, inventory: [], ...over });
const entry = (type, name) => C.CHARTS[type].find((e) => e.name === name);
// The same path the chart panel and PosseContext use.
const give = (hero, type, name) => C.applyConditionMax(hero, { ...hero, ...C.inflictPatch(hero, type, entry(type, name)) });
const stats = (hero) => calculateCurrentStats(hero).stats;

test('every chart covers all 36 rolls and applies every printed number', () => {
  for (const [type, chart] of Object.entries(C.CHARTS)) {
    assert.equal(new Set(chart.map((e) => e.roll)).size, 36, type);
    for (const e of chart) {
      const before = make({ stats: { ...make().stats, Luck: 3 } }), after = give(before, type, e.name);
      for (const [stat, change] of Object.entries(e.effects || {})) {
        if (stat === 'Health') { assert.equal(after.maxHealth, 12 + change, e.name); continue; }
        const [a, b] = [stats(before)[stat] ?? 0, stats(after)[stat]];
        assert.equal(typeof a === 'string' ? parseInt(a) - parseInt(b) : b - a, change, `${e.name}: ${stat}`);
      }
      assert.deepEqual(Object.keys(e.effects || {}).filter((k) => /max grit/i.test(k)), []);
    }
  }
});
test('stat losses stop at 1', () => assert.equal(stats(give(make(), 'Injury', 'Butchered Genitals')).Luck, 1));
test('older saves without rules or numbers use the chart', () => {
  const old = make({ conditions: { mutation: [{ name: 'Tentacle Arm' }, { name: 'Horns' }], injury: [{ name: 'Brain Injury' }] } });
  assert.equal(stats(old).Combat, 3);
  assert.equal(stats(old).Lore, 2);
  assert.ok(getConditionRules(old).forbidSlots.has('Head'));
  assert.equal(getConditionRules(old).handsAvailableDelta, -1);
});
test('Max Health changes once and is undone on removal', () => {
  const rock = give(make(), 'Mutation', 'Rock Skin');
  assert.deepEqual([rock.maxHealth, rock.currentHealth], [15, 13]);
  const saved = C.applyConditionMax(rock, { ...rock, gold: 5 });
  assert.equal(saved.maxHealth, 15);
  const cured = C.applyConditionMax(rock, { ...rock, conditions: {} });
  assert.deepEqual([cured.maxHealth, cured.currentHealth], [12, 12]);
});
test('Max Health is right on a hero that was never saved', () => {
  const rock = give(make({ maxHealth: undefined, currentHealth: undefined, health: 12 }), 'Mutation', 'Rock Skin');
  assert.deepEqual([rock.maxHealth, rock.currentHealth], [15, 15]);
});
test('Armor 4+, Max Corruption and dead heroes', () => {
  assert.equal(stats(give(make(), 'Mutation', 'Fused with Rock')).Armor, '4+');
  assert.equal(stats(give(make(), 'Mutation', 'Barbed Tail'))['Max Corruption'], 4);
  assert.ok(C.isDead(give(make(), 'Injury', 'Eviscerated')));
  const horns = give(make(), 'Mutation', 'Horns');
  assert.ok(!C.isDead(horns));
  assert.ok(C.isDead(give(horns, 'Mutation', 'Horns')));
});
test('forbidden clothing returns to the inventory', () => {
  const hero = give(make({ gear: { Head: { id: 'hat', name: 'Hat', slot: 'Hat' } } }), 'Mutation', 'Horns');
  assert.equal(hero.gear.Head, undefined);
  assert.equal(hero.inventory[0].id, 'hat');
});
test('a repeated Injury moves up the chart', () => {
  const hero = give(make(), 'Injury', 'Broken Leg');
  assert.equal(C.chartResult(hero, 'Injury', 25).entry.name, 'Fractured Ribs');
});
test('Internal Bleeding rolls D3x10+D3', () => {
  const hero = give(make(), 'Injury', 'Internal Bleeding');
  assert.equal(C.rollChart(hero, 'Injury', () => 0.99), 33);
  assert.equal(C.rollChart(hero, 'Madness', () => 0.99), 66);
});
test('owed rolls are settled one at a time', () => {
  const hero = make({ mutations: [{ name: C.MUTATION_OWED }, { name: C.MUTATION_OWED }] });
  Object.assign(hero, C.owePatch(hero, 'injury'));
  assert.equal(C.owedRolls(hero).length, 3);
  const next = give(hero, 'Mutation', 'Horns');
  assert.equal(C.owedRolls(next).length, 2);
  assert.equal(next.currentCorruption, 1);
  assert.equal(C.owedRolls(give(next, 'Injury', 'Scarring')).length, 1);
});
test('Sociopathy allows no Willpower save against Corruption', async () => {
  const hero = give(make(), 'Madness', 'Sociopathy');
  const writes = [];
  await resolveCorruptionHits({ ui: { roll: () => assert.fail('no save') }, hero, hits: 2, heroId: 'a', updateHero: (_, p) => writes.push(p) });
  assert.deepEqual(writes, [{ currentCorruption: 3 }]);
});
test('Slow-Witted only counts in the first round', () => {
  const hero = give(make(), 'Madness', 'Slow-Witted');
  assert.equal(buildTurnOrder([hero], [], {}, 1)[0].initiative, 2);
  assert.equal(buildTurnOrder([hero], [], {}, 2)[0].initiative, 4);
});
test('town limits, prices and Dark Stone Allergy', () => {
  assert.match(C.visitBlock(give(make(), 'Madness', 'Faithlessness'), 'church'), /cannot visit/);
  assert.equal(C.visitBlock(make(), 'church'), null);
  assert.equal(C.heroPrice(give(make(), 'Mutation', 'Tentacle Mustache'), 50), 40);
  assert.equal(C.heroPrice(give(make(), 'Mutation', 'Tentacle Mustache'), 5), 5);
  assert.deepEqual(C.heroPrice(give(make(), 'Injury', 'Busted Jaw'), { gold: 50 }), { gold: 75 });
  assert.equal(C.allergyHits(give(make({ darkStone: 2 }), 'Mutation', 'Dark Stone Allergy')), 2);
});

test('town events: no crash, no undone change, only real fields', async (t) => {
  const kept = { log: console.log, warn: console.warn, debug: console.debug, random: Math.random, window: globalThis.window, localStorage: globalThis.localStorage };
  const server = await createServer({ configFile: false, envFile: false, logLevel: 'silent', appType: 'custom', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, watch: null, hmr: false } });
  t.after(async () => { Object.assign(console, { log: kept.log, warn: kept.warn, debug: kept.debug }); Math.random = kept.random; globalThis.window = kept.window; globalThis.localStorage = kept.localStorage; await server.close(); });
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => delete store[k] };
  globalThis.window = Object.assign(new EventTarget(), { localStorage, alert() {}, confirm: () => true, prompt: () => '1' });
  Object.assign(console, { log() {}, warn() {}, debug() {} });
  const load = (p) => server.ssrLoadModule(p);
  const engine = await load('/src/utils/locationEventsEngine.js');
  const { makeLocEventCtx } = await load('/src/utils/locationEventContext.js');
  const town = await load('/src/utils/townState.js');
  const { sanitizeHero } = await load('/src/utils/sanitizeHero.js');
  const shops = ['campSite', 'frontierOutpost', 'gamblingHall', 'generalStore', 'indianTradingPost', 'mutantQuarter', 'sheriffsOffice', 'docsOffice', 'church', 'blacksmith', 'saloon', 'smugglersDen', 'streetMarket', 'desertMarketplace', 'temple', 'gladiatorArena', 'scavengerDoc', 'miningOperation', 'wastelandWorkshop'];
  const problems = [];
  let owed = 0;
  for (const shop of shops) for (let roll = 2; roll <= 12; roll++) for (const die of [1, 3, 5, 6]) for (const pick of [0, 1]) {
    for (const k of Object.keys(store)) delete store[k];
    engine.resetAllEvents();
    let posse = ['a', 'b'].map((id) => sanitizeHero(make({ id, name: id, currentHealth: 6, currentSanity: 6, currentGrit: 1, gold: 500, darkStone: 3, chosenLocation: shop })));
    const seen = { a: {}, b: {} }, label = `${shop} ${roll} die ${die} choice ${pick}`;
    const find = (id) => posse.find((h) => h.id === id) || null;
    const save = (id, patch) => {
      for (const field of ['gold', 'xp', 'currentGrit', 'currentCorruption']) {
        if (!(field in patch) || patch[field] === find(id)[field]) continue;
        const past = seen[id][field] ??= [find(id)[field]];
        // Going straight back to an old value means a stale hero was written.
        // Possessed Shaman: 1 Grit spent on the re-roll, then 1 gained as printed.
        const printed = field === 'currentGrit' && shop === 'indianTradingPost' && roll === 3;
        if (past.includes(patch[field]) && !printed) problems.push(`${label}: ${field} went back to ${patch[field]}`);
        past.push(patch[field]);
      }
      for (const field of ['wounds', 'corruptionHits']) if (field in patch) problems.push(`${label}: wrote ${field}`);
      if ('corruption' in patch && patch.corruption !== find(id).corruption) problems.push(`${label}: wrote corruption`);
      posse = posse.map((h) => (h.id === id ? sanitizeHero({ ...h, ...patch }) : h));
    };
    const posseApi = { getActiveHeroId: () => 'a', getHero: find, updateHero: (id, p) => save(id, typeof p === 'function' ? p(find(id)) : p || {}), addToken() {}, getHeroesAtShop: () => ['a', 'b'], getTotalsForHero: (id) => calculateCurrentStats(find(id)) };
    const uiApi = { roll: async (n, sides) => Array(n).fill(Math.min(sides, die)), rollPeril: async () => die, promptChoice: async (_, o) => Math.min(pick, (o?.length || 1) - 1), promptNumber: async () => 1, promptYesNo: async () => !pick, promptText: async () => '', toast() {} };
    Math.random = () => (die - 1) / 6 + 0.01;
    engine.forceEventRoll(shop, roll);
    try { await engine.resolveEvent(shop, makeLocEventCtx({ posseApi, uiApi, townStateApi: { get: town.loadTownState, set: town.saveTownState } })); }
    catch (e) { problems.push(`${label}: ${e.message}`); }
    owed += posse.filter((h) => h.chartRolls?.length).length;
  }
  assert.deepEqual(problems.slice(0, 25), []);
  assert.ok(owed > 0, 'events that call for a chart roll leave it waiting on the hero');
});

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let vite, W, Church, Trading, C, Limits, A, Sheriff, Den, Bank, Cashier, Prophet, Once, Turn, Town, Arena, saved;
before(async () => {
  let store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; }, clear: () => { store = {}; } };
  saved = globalThis.window; globalThis.window = { localStorage, dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };
  vite = await createServer({ configFile: false, envFile: false, server: { middlewareMode: true, watch: null, hmr: false }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true } });
  const load = (p) => vite.ssrLoadModule('/src/' + p);
  const H = 'utils/locationHandlers/';
  [W, Church, Trading, C, Limits, A, Sheriff, Den, Bank, Cashier, Prophet, Once, Turn, Town, Arena] = await Promise.all([load(H + 'blastedWastesServices.js'),
    load('data/townLocations/FrontierTown/Church/churchRituals.js'), load(H + 'indianTradingPostServices.js'), load('utils/heroConditions.js'), load('utils/serviceLimits.js'),
    load('utils/adventureEffects.js'), load(H + 'sheriffsOfficeServices.js'), load(H + 'smugglersDenServices.js'), load(H + 'frontierOutpostBankServices.js'),
    load('data/townLocations/FrontierTown/GamblingHall/gamblingHallItems.js'), load(H + 'mutantQuarterServices.js'),
    load('utils/onceLimits.js'), load('utils/turnOrder.js'), load('utils/townState.js'), load(H + 'gladiatorArenaHandler.js')]);
});
after(async () => { await vite.close(); globalThis.window = saved; });

const make = (over = {}) => ({ id: 'a', name: 'A', gold: 1000, darkStone: 6, xp: 0, maxHealth: 12, currentHealth: 10, maxSanity: 12, currentSanity: 6, currentGrit: 0, Grit: 2,
  currentCorruption: 3, maxCorruption: 5, stats: { Agility: 3, Cunning: 4, Spirit: 3, Strength: 3, Lore: 3, Luck: 1, Initiative: 4, Combat: 2, Defense: '4+', Willpower: '4+' }, gear: {}, inventory: [],
  conditions: { injury: [{ id: 'i', name: 'Broken Leg' }], madness: [{ id: 'd', name: 'Kleptomania' }], mutation: [{ id: 'm', name: 'Horns' }] }, ...over });
/** Dice come from `rolls` in order, then 3s. Saves go through the same path as the app. */
function table(hero, rolls = [], { choices = [], numbers = [], others = [] } = {}) {
  const heroes = Object.fromEntries([hero, ...others].map((h) => [h.id, h]));
  const update = (id, p) => { const patch = typeof p === 'function' ? p(heroes[id]) : p; if (patch) heroes[id] = C.applyConditionMax(heroes[id], { ...heroes[id], ...patch }); };
  const ui = { roll: async (n) => Array.from({ length: n }, () => rolls.shift() ?? 3), promptChoice: async () => choices.shift() ?? 0, promptNumber: async (_, o) => numbers.shift() ?? o?.initial ?? 0, promptYesNo: async () => false };
  return { heroes, get hero() { return heroes[hero.id]; }, ui, posseApi: { getHero: (id) => heroes[id], updateHero: update, getHeroesAtShop: () => Object.keys(heroes) },
    ctx: { ...ui, getHero: () => heroes[hero.id], posse: () => Object.values(heroes), updateHero: (p) => update(hero.id, p), updateOther: update } };
}
const names = (h, k) => (h.conditions[k] || []).map((c) => c.name);

test('Desert Marketplace pays, heals and gambles by the card', async () => {
  let t = table(make(), [6, 1, 4], { numbers: [3] });
  await W.performWastesService('dm_sell_dark_stone', t.ctx);
  assert.deepEqual([t.hero.darkStone, t.hero.gold], [3, 1260]);
  t = table(make(), [4]);
  await W.performWastesService('dm_get_a_drink', t.ctx);
  assert.deepEqual([t.hero.gold, t.hero.currentSanity, t.hero.xp], [990, 10, 5]);
  t = table(make(), [5, 1, 1]);
  await W.performWastesService('dm_alien_dancer', t.ctx);
  assert.deepEqual([t.hero.gold, t.hero.xp, t.hero.currentGrit, t.hero.currentCorruption], [980, 10, 1, 3]);
  t = table(make(), [1, 1, 1, 5]);
  await W.performWastesService('dm_alien_dancer', t.ctx);
  assert.equal(t.hero.currentCorruption, 3, 'the Willpower save blocks it');
  t = table(make({ gold: 30 }), [1, 2, 3, 1], { numbers: [6] });
  await W.performWastesService('dm_slot_pot', t.ctx);
  assert.deepEqual([t.hero.gold, t.hero.currentCorruption, t.hero.chartRolls[0].type], [5, 4, 'Injury']);
  t = table(make(), [6, 6, 2], { numbers: [6] });
  await W.performWastesService('dm_slot_pot', t.ctx);
  assert.equal(t.hero.gold, 1175);
  assert.equal((await W.performWastesService('dm_get_a_drink', table(make({ gold: 3 })).ctx)).used, false);
});
test("Ean'arri Dice: each bet, and pushing your luck", async () => {
  assert.deepEqual([[0, 1, [3, 2]], [0, 2, [3, 2]], [1, 3, [5, 2]], [2, 6, [5, 2]], [3, 2, [5, 2]], [4, 5, [5, 5]], [4, 5, [5, 2]]].map((a) => W.wandererWins(...a)), [true, false, true, true, true, true, false]);
  let t = table(make(), [2, 3, 6, 5], { numbers: [50], choices: [2, 1, 0] });
  await W.performWastesService('dm_eanarri_dice', t.ctx);
  assert.equal(t.hero.gold, 1150);
  t = table(make(), [2, 3, 6, 1], { numbers: [50], choices: [2, 1] });
  await W.performWastesService('dm_eanarri_dice', t.ctx);
  assert.equal(t.hero.gold, 950);
});
test('Temple and Scavenger Doc treatments', async () => {
  let t = table(make(), [4]);
  await W.performWastesService('temple_banishment_of_madness', t.ctx);
  assert.deepEqual([names(t.hero, 'madness'), t.hero.gold], [[], 750]);
  t = table(make({ conditions: { other: [{ id: 'c', type: 'Curse', name: 'Hex' }] } }), [1]);
  await W.performWastesService('temple_banishment_of_madness', t.ctx);
  assert.ok(C.isDead(t.hero));
  t = table(make(), [1, 4], { numbers: [3], choices: [1] });
  await W.performWastesService('scav_doc_surgery', t.ctx);
  assert.deepEqual([t.hero.maxHealth, t.hero.maxSanity, names(t.hero, 'mutation')], [9, 11, ['Horns']]);
  t = table(make(), [5], { choices: [1] });
  await W.performWastesService('scav_doc_surgery', t.ctx);
  assert.deepEqual([names(t.hero, 'injury'), names(t.hero, 'mutation')], [['Broken Leg'], []]);
  t = table(make(), [3], { choices: [0] });
  await W.performWastesService('scav_doc_surgery', { ...t.ctx, flags: { surgeryMod: 1 } });
  assert.deepEqual(names(t.hero, 'injury'), []);
  t = table(make(), [5, 6, 1, 4], { numbers: [3] });
  await W.performWastesService('scav_doc_xanthar_leech', t.ctx);
  assert.deepEqual([t.hero.currentCorruption, t.hero.currentHealth, t.hero.gold], [1, 6, 850]);
  t = table(make(), [6]);
  for (let i = 0; i < 2; i++) await W.performWastesService('scav_research_fungus', { ...t.ctx, roll: async (n) => Array(n).fill(6) });
  assert.deepEqual([t.hero.researchMarkers.fungus, t.hero.conditions.permanent.length, t.hero.xp], [2, 1, 20]);
  assert.deepEqual(names(t.hero, 'madness'), ['Kleptomania']);
});
test('Church rituals', async () => {
  const run = (t, id) => Church.applyChurchRitual(t.ctx, 'ch_ritual_' + id);
  let t = table(make(), [2, 6]);
  await run(t, 'exorcism_of_madness');
  assert.deepEqual([t.hero.gold, names(t.hero, 'madness'), t.hero.maxSanity], [900, [], 14]);
  t = table(make(), [2, 1]);
  await run(t, 'exorcism_of_madness');
  assert.equal(t.hero.conditions.madness[0].exorcismLocked, true);
  assert.equal((await run(t, 'exorcism_of_madness')).used, false);
  t = table(make(), [5]);
  await run(t, 'banish_corruption');
  assert.deepEqual([t.hero.currentCorruption, t.hero.gold], [0, 900]);
  t = table(make(), [2, 4]);
  await run(t, 'banish_corruption');
  assert.deepEqual([t.hero.currentCorruption, t.hero.currentSanity], [3, 2]);
  const gone = make({ id: 'b', name: 'B', level: 2, currentHealth: 0, conditions: { injury: [{ id: 'x', name: 'Eviscerated' }, { id: 'y', name: 'Broken Leg' }] } });
  t = table(make(), [], { others: [gone] });
  await run(t, 'resurrection');
  assert.deepEqual([t.hero.gold, C.isDead(t.heroes.b), t.heroes.b.currentHealth, names(t.heroes.b, 'injury')], [0, false, 1, ['Broken Leg']]);
  assert.equal((await run(table(make()), 'resurrection')).used, false);
});
test('Medicine Man finds conditions and never wipes them', async () => {
  let t = table(make(), [2, 5], { choices: [1] });
  await Trading.performSpiritCleansing({ hero: t.hero, io: t.ui, posseApi: t.posseApi });
  assert.deepEqual([names(t.hero, 'mutation'), names(t.hero, 'madness'), t.hero.darkStone], [[], ['Kleptomania'], 4]);
  t = table(make(), [2, 1, 2]);
  await Trading.performSpiritCleansing({ hero: t.hero, io: t.ui, posseApi: t.posseApi });
  assert.equal(C.owedRolls(t.hero).length, 2);
  t = table(make(), [1, 6, 6, 6]);
  await Trading.performVisionQuest({ hero: t.hero, spirit: 3, io: t.ui, posseApi: t.posseApi });
  assert.deepEqual([names(t.hero, 'injury'), names(t.hero, 'madness'), names(t.hero, 'mutation'), t.hero.conditions.temporary.length], [['Broken Leg'], ['Kleptomania'], ['Horns'], 1]);
  const begun = { ...t.hero, ...A.startAdventure(t.hero).patch };
  assert.equal(begun.conditions.temporary.length, 1);
  assert.equal({ ...begun, ...A.endAdventure(begun).patch }.conditions.temporary.length, 0);
});
test('robbers who are caught are Wanted, hanged and out of Town', async () => {
  const exec = Cashier.default.find((i) => i.id === 'gh_rob_cashier').exec;
  let t = table(make(), [2, 2, 2, 2, 1, 1, 1]);
  await exec(t.hero, t.posseApi, t.ui);
  assert.ok(C.isDead(t.hero) && t.hero.hanged && C.isWanted(t.hero));
  assert.match(localStorage.getItem('sob_town_state_v3') ?? '', /ejectedHeroes":\{"a":true/);
  t = table(make(), [1, 1, 6, 6, 1, 2, 1, 5, 5, 2, 3]);
  await exec(t.hero, t.posseApi, t.ui);
  assert.deepEqual([t.hero.currentHealth, t.hero.gold, t.hero.unwantedAttention], [9, 1500, 2]);
  t = table(make(), Array(9).fill(2));
  await Bank.performOutpostBankService({ serviceId: 'fo_bank_hold_up', hero: t.hero, posseApi: t.posseApi, townStateApi: {}, io: t.ui });
  assert.ok(C.isDead(t.hero));
  t = table(make(), []);
  await Den.performBankHeist({ hero: t.hero, posseApi: t.posseApi, ui: { ...t.ui, roll: async (n) => Array(n).fill(2) } });
  assert.ok(C.isDead(t.hero) && t.hero.hanged);
  const back = { ...t.hero, ...C.revivePatch(t.hero) };
  assert.deepEqual([C.isDead(back), back.currentHealth, back.hanged], [false, 1, false]);
});
test('Sheriff: rewards add up, warrants clear every Wanted mark', async () => {
  const run = (t, id) => Sheriff.performSheriffsOfficeService({ hero: t.hero, svc: { id, name: id }, ui: t.ui, posseApi: t.posseApi });
  const total = (r) => Object.assign({}, ...r.actions);
  const hunt = await run(table(make(), [6, 5, 5, 2, 1, 1]), 'so_join_manhunt');
  assert.equal(total(hunt).xp, 85);
  const wanted = make({ statuses: ['Wanted', 'Lucky'], keywords: ['Outlaw', 'Wanted'], wanted: true });
  const paid = { ...wanted, ...total(await run(table(wanted), 'so_pay_off_warrants')) };
  assert.deepEqual([C.isWanted(paid), paid.statuses, paid.keywords, paid.gold], [false, ['Lucky'], ['Outlaw'], 500]);
  assert.equal((await run(table(make()), 'so_pay_off_warrants')).used, false);
  assert.match((await run(table(make(), [4, 1, 1]), 'so_call_in_favor')).log.join(), /Cancel one event/);
  const poster = total(await run(table(make()), 'so_sheriffs_bounty')).inventory[0];
  assert.ok(poster.bounty.goldOnKill > 0);
  const fort = table(make());
  const themed = await Sheriff.performSheriffsOfficeService({
    hero:fort.hero, ui:fort.ui, posseApi:fort.posseApi,
    svc:{id:'so_sheriffs_bounty'}, minesThreats:{mode:'spanish',add:[]}
  });
  assert.equal(total(themed).inventory[0].bounty.target,'Creeping Shadows');
  let h = make({ inventory: [poster] });
  h = { ...h, ...A.startAdventure(h).patch };
  h = { ...h, ...A.endAdventure(h).patch };
  assert.equal(h.inventory.length, 1);
  // An uncashed poster is marked as over, never thrown away, and pays once.
  h = { ...h, ...A.startAdventure(h).patch };
  assert.deepEqual([h.inventory.length, h.inventory[0].bounty.over], [1, true]);
  const paid2 = { ...h, ...Once.bountyPatch(h, h.inventory[0].id, 2) };
  assert.deepEqual([paid2.gold - h.gold, paid2.inventory.length, Once.bountyPatch(paid2, h.inventory[0].id, 2)], [2 * poster.bounty.goldOnKill, 0, null]);
  assert.equal('gold' in Once.bountyPatch(h, h.inventory[0].id, 0), false);
});
test('a Deputy may lose the badge after an Adventure', async () => {
  const r = await Sheriff.performSheriffsOfficeService({ hero: make({ xp: 60 }), svc: { id: 'so_become_deputized', name: 'x' }, ui: {}, posseApi: {} });
  const deputy = { ...make(), ...Object.assign({}, ...r.actions) };
  assert.equal(C.skillOf(deputy, 'Cunning'), 5);
  const kept = { ...deputy, ...A.endAdventure(deputy, () => 0.9).patch }, lost = { ...deputy, ...A.endAdventure(deputy, () => 0).patch };
  assert.deepEqual([C.skillOf(kept, 'Cunning'), C.skillOf(lost, 'Cunning'), lost.keywords, names(lost, 'injury')], [5, 4, [], ['Broken Leg']]);
});
test('Mutant Prophet charges and keeps other conditions', async () => {
  const t = table(make(), [4, 5, 5, 1]);
  await Prophet.performMqProphet({ hero: t.hero, ui: t.ui, posseApi: t.posseApi });
  assert.deepEqual([t.hero.gold, t.hero.xp, names(t.hero, 'injury'), t.hero.conditions.temporary.length], [960, 20, ['Broken Leg'], 1]);
});
test('printed limits', () => {
  const f = Limits.serviceLimit;
  assert.deepEqual(f({ limit: '3 times per Visit' }), { times: 3, scope: 'visit', shared: false });
  assert.deepEqual(f({ limit: 'Limit Once per Town Stay (party)' }), { times: 1, scope: 'stay', shared: true });
  assert.deepEqual(f({ limit: 'oncePerStay' }), { times: 1, scope: 'stay', shared: false });
  assert.deepEqual(f({ tags: ['Limit:OncePerTown'] }), { times: 1, scope: 'stay', shared: false });
  assert.equal(f({ rules: { text: ['Once per Adventure, heal D6.'] } }), null);
});

test('Bet on a Match', async () => {
  assert.deepEqual([[1, 2, 4, 5, 3], [1, 1, 6, 4, 3], [1, 4, 4, 3, 3], [1, 2, 4, 4, 4], [2, 2, 2, 3, 4]].map(W.matchWinner), ['smaller', 'smaller', 'larger', null, 'smaller']);
  const bet = async (rolls, o, flags) => { const t = table(make({ currentGrit: o.grit ?? 0 }), rolls, { numbers: [100], ...o }); await W.performWastesService('arena_bet', { ...t.ctx, flags }); return t.hero; };
  assert.equal((await bet([6, 5, 4, 3, 1], { choices: [0] })).gold, 1100);
  assert.equal((await bet([1, 2, 1, 3, 4], { choices: [1] })).gold, 1200);
  assert.equal((await bet([1, 2, 1, 3, 4], { choices: [0] })).gold, 900);
  assert.equal((await bet([1, 2, 4, 4, 4], { choices: [0] })).gold, 1000);
  const cheer = await bet([4, 5, 2, 2, 3, 6], { choices: [0, 3], grit: 1 });
  assert.deepEqual([cheer.gold, cheer.currentGrit], [1100, 0]);
  const carnage = await bet([6, 6, 3, 3, 6], { choices: [0] }, { carnage: true });
  assert.deepEqual([carnage.gold, carnage.currentGrit], [900, 1]);
  assert.equal((await bet([6, 6, 1, 3, 3, 4, 4, 2], { choices: [0] }, { extraBetDice: 3, bonusPerSixOrOne: 50 })).gold, 1200);
});
test('Fight in the Arena', async () => {
  // Agility 3 dice, Cunning 4 dice, Spirit 3 dice.
  const fight = async (rolls, extra = {}, choices = [0, 0, 0]) => { const t = table(make(), rolls, { choices }); const r = await W.performWastesService('arena_fight', { ...t.ctx, ...extra }); return [t.hero, r]; };
  let [h] = await fight([6, 1, 1, 5, 1, 1, 1, 5, 5, 1], { drawArtifact: () => ({ artifact: { id: 'z', name: 'Relic' }, world: 'W' }) });
  assert.deepEqual([h.xp, h.gold, h.inventory[0].name, C.owedRolls(h).length], [100, 1900, 'Relic', 0]);
  [h] = await fight([6, 1, 1, 1, 1, 1, 1, 5, 1, 1]);
  assert.deepEqual([h.xp, h.gold, C.owedRolls(h).length], [20, 1300, 2], 'one success is not enough for Skill C');
  [h] = await fight([6, 1, 1, 1, 1, 1, 1, 5, 1, 1], { flags: { ignoreFirstInjury: true } });
  assert.equal(C.owedRolls(h).length, 1);
  [h] = await fight([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  assert.ok(C.isDead(h) && !h.hanged);
  const asked = [];
  await fight([], { flags: { fightRequiresLuck: true }, promptChoice: async (m, o) => { asked.push(o.map((x) => x.label)); return 0; } });
  assert.deepEqual(asked[2], ['Luck (1 dice)', 'Cancel']);
  assert.equal((await fight([], {}, [6]))[1].used, false);
});
test('Pit Doc and Arena Veteran', async () => {
  let t = table(make(), [3]);
  await W.performWastesService('arena_pit_doc', t.ctx);
  assert.deepEqual([names(t.hero, 'injury'), t.hero.maxHealth, t.hero.gold], [[], 11, 650]);
  t = table(make(), [2]);
  await W.performWastesService('arena_pit_doc', t.ctx);
  assert.deepEqual(names(t.hero, 'injury'), ['Broken Leg']);
  const train = async (rolls, choices, flags, over) => { const x = table(make(over), rolls, { choices }); await W.performWastesService('arena_train', { ...x.ctx, flags }); return x.hero; };
  let h = await train([2, 2], []);
  assert.deepEqual([h.gold, h.xp, h.currentGrit], [800, 25, 2]);
  h = await train([2, 2], [], { trainModifier: -1 });
  assert.equal(h.xp, 0);
  h = await train([3, 4], []);
  assert.deepEqual([h.xp, Once.onceAbilities(h).map((a) => [a.name, a.scope])], [10, [['Something to Work On', 'adventure']]]);
  const before = Turn.getHeroInitiative(make(), 1);
  h = await train([5, 5], [1, 2], {}, { currentGrit: 2 });
  assert.deepEqual([h.currentGrit, Turn.getHeroInitiative(h, 1), Turn.getHeroInitiative(h, 2)], [1, before + 2, before]);
  h = await train([6, 6], [0], {}, { conditions: h.conditions });
  assert.deepEqual([Once.onceAbilities(h).map((a) => a.name), names(h, 'permanent')], [['Diving Roll'], ["Gladiator's Reflexes", 'Diving Roll']]);
  assert.deepEqual(names(h, 'injury'), ['Broken Leg']);
});
test('Arena events: closing, forced fight, and effects that end with the day', async () => {
  localStorage.clear();
  const go = async (roll, t) => Arena.apply(roll, { ...t.ctx, getActiveHeroId: () => 'a', getHero: (id) => t.heroes[id], updateHero: t.posseApi.updateHero, doSkillCheck: async () => ({ passed: false, rolls: [1] }) });
  let t = table(make(), [6, 1, 1, 5, 1, 1, 1, 1, 1, 1]);
  await go(3, t);
  assert.deepEqual([t.hero.xp, t.hero.gold, C.owedRolls(t.hero).length, Town.loadTownState().flags.limit_arena_fight_a], [40, 1600, 1, 1]);
  await go(12, t);
  assert.equal(Town.eventFlags(Town.loadTownState(), 'gladiatorArena').trainModifier, 2);
  Town.startNewDay(Town.loadTownState());
  assert.equal(Town.eventFlags(Town.loadTownState(), 'gladiatorArena').trainModifier, undefined);
  Town.setEventFlags('scavengerDoc', { surgeryDisabled: true });
  Town.startNewDay(Town.loadTownState());
  assert.equal(Town.eventFlags(Town.loadTownState(), 'scavengerDoc').surgeryDisabled, true);
  assert.equal(Town.isLocationDestroyed('gladiatorArena'), false);
  await go(2, table(make(), [8]));
  assert.equal(Town.isLocationDestroyed('gladiatorArena'), true);
  assert.deepEqual(Limits.serviceLimit({ limit: 'Limit Three per Visit' }), { times: 3, scope: 'visit', shared: false });
});

test('buying takes the price from the stored hero, or nothing at all', () => {
  const gain = (h) => ({ inventory: [...h.inventory, 'x'] });
  assert.deepEqual(Limits.purchasePatch({ gold: 50, darkStone: 2, inventory: ['loot'] }, { gold: 50, darkStone: 1 }, gain), { gold: 0, darkStone: 1, inventory: ['loot', 'x'] });
  assert.equal(Limits.purchasePatch({ gold: 49, inventory: [] }, { gold: 50 }, gain), null);
  assert.deepEqual(Limits.purchasePatch({ inventory: [] }, {}, gain), { inventory: ['x'] });
});

test('the Temple sells only what its Idol offers', async () => {
  const { tabsByShop } = await vite.ssrLoadModule('/src/data/townLocations/tabsByShop.js');
  const { forIdol } = await vite.ssrLoadModule('/src/data/townLocations/BlastedWastesTown/Temple/templeItems.js');
  const all = tabsByShop.temple[0].entries, list = (n) => forIdol(all, n).map((e) => e.name);
  assert.deepEqual(list(undefined).slice(0, 1), ['See which Idol they worship']);
  assert.ok(list(2).includes('Chiton Blade') && list(2).includes('Blessing of the Kraken') && !list(2).includes('Skull Mask') && !list(2).includes('See which Idol they worship'));
  for (let n = 1; n <= 6; n++) assert.ok(list(n).length >= 5 && list(n).includes('Banishment of Madness'), 'Idol ' + n);
});
test('Temple Blessings, the Oath and the Idol services', async () => {
  let t = table(make(), [2]);
  await W.performWastesService('temple_reveal_idol', t.ctx);
  assert.equal(Town.loadTownState().templeIdol, 2);
  await W.performWastesService('temple_blessing_kraken', t.ctx);
  assert.equal(t.hero.gold, 700);
  let h = { ...t.hero, ...A.startAdventure(t.hero).patch };
  assert.ok(names(h, 'temporary').includes('Blessing of the Kraken'));
  h = { ...h, ...A.endAdventure(h).patch };
  assert.ok(!names(h, 'temporary').includes('Blessing of the Kraken'));
  t = table(make());
  await W.performWastesService('temple_blessing_warp', t.ctx);
  assert.equal(t.hero.maxHealth, 14, '+2 Health for the one Mutation');
  t.posseApi.updateHero('a', A.startAdventure(t.hero).patch);
  assert.equal(t.hero.maxHealth, 14);
  t.posseApi.updateHero('a', { ...A.endAdventure(t.hero).patch, poolsDone: true });
  assert.equal(t.hero.maxHealth, 12, 'gone after the Adventure');
  assert.equal((await W.performWastesService('temple_blessing_kraken', table(make({ gold: 10 })).ctx)).used, false);
  assert.equal((await W.performWastesService('temple_oath_of_warden', table(make()).ctx)).used, false);
  t = table(make({ currentCorruption: 0, conditions: {} }));
  await W.performWastesService('temple_oath_of_warden', t.ctx);
  assert.ok(names(t.hero, 'permanent').includes('Oath of the Warden'));
  t = table(make({ currentCorruption: 0 }), [1, 2, 1, 6], { numbers: [1] });
  await W.performWastesService('temple_controlled_mutation', t.ctx);
  assert.equal(t.hero.currentCorruption, 2, '1 ignores Willpower, 1 of 2 saves fails');
});
test('Warp Coolant lasts for two Adventures', async () => {
  const t = table(make({ currentCorruption: 0 }), [1]);
  await W.performWastesService('temple_warp_coolant_injection', t.ctx);
  assert.deepEqual([t.hero.gold, t.hero.currentCorruption, C.maxGritOf(t.hero)], [750, 1, 4]);
  assert.equal((await W.performWastesService('temple_warp_coolant_injection', t.ctx)).used, false);
  let h = t.hero;
  for (const grit of [4, 2]) {
    h = { ...h, ...A.startAdventure(h).patch };
    h = { ...h, ...A.endAdventure(h).patch };
    assert.equal(C.maxGritOf(h), grit);
  }
});

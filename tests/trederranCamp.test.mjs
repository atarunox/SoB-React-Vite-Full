import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMP_DAILY, CAMP_ENTRIES, CAMP_HAZARDS, CAMP_LOCATIONS, campEntry } from '../src/data/trederranCamp.js';
import * as camp from '../src/utils/camp.js';
import { ASK, goodsPatch, runDaily, runNight, runService } from '../src/utils/campServices.js';
import { applyConditionMax } from '../src/utils/heroConditions.js';
import { startAdventure } from '../src/utils/adventureEffects.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { heroPool } from '../src/utils/heroPools.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { newItem } from '../src/utils/items.js';
import { canAttach } from '../src/utils/upgradeSlots.js';
import { townKind } from '../src/utils/townTypes.js';
import { STRIKE_CLASS_CARDS, STRIKE_HEROES } from '../src/data/strikeTeam.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { MISSIONS } from '../src/data/missions.js';
import { warWeapon, bringWeapon } from '../src/utils/strikeTeam.js';

const make = (kind, faction = 'The Union', more = {}) => {
  const heroClass = 'Trederran - ' + kind, set = STRIKE_CLASS_CARDS[heroClass], card = set.classCards[0];
  const h = { id: kind, name: kind, heroClass, selectedClassCard: card, selectedFaction: set.factions.find((f) => f.name === faction), level: 1, ...newHeroBase(STRIKE_HEROES[heroClass], card) };
  return { ...h, gold: 9000, darkStone: 20, currentGrit: 2, maxHealth: h.health, currentHealth: h.health, maxSanity: h.sanity, currentSanity: h.sanity, currentCorruption: 0, xp: 100, ...grantStartingGear(h), ...more };
};
/** A table with fixed dice. Dice that are not given are 4s. */
function table(heroes, state, dice = [], picks = []) {
  const list = new Map(heroes.map((h) => [h.id, h])); let now = state;
  const ctx = { heroes: () => [...list.values()], get: (id) => list.get(id), camp: () => now,
    set(id, change) { const h = list.get(id), p = typeof change === 'function' ? change(h) : change; list.set(id, applyConditionMax(h, { ...h, ...p })); },
    async edit(fn) { now = fn(now); return true; }, async roll(n) { return Array.from({ length: n }, () => (dice.length ? dice.shift() : 4)); },
    async choose() { return picks.length ? picks.shift() : 0; }, async number(_, o) { return o.max; }, async grit(_, r) { return r; }, async drawArtifact() { return { artifact: { id: 'a', name: 'A Thing', value: 200, effects: [] } }; }, me: heroes[0].id };
  return ctx;
}
const at = (loc, hero, more = {}) => { const c = camp.startStay(camp.campOf({})); return { ...c, built: ['warDepot', 'commandPost'], ...more, stay: { ...c.stay, phase: 'visit', visits: { [hero.id]: loc }, ...more.stay } }; };

test('the cards: 5 Locations, 36 Daily Events, 6 Hazards, and entries with a home', () => {
  assert.equal(CAMP_LOCATIONS.length, 5); assert.equal(CAMP_DAILY.length, 36); assert.equal(new Set(CAMP_DAILY.map((e) => e.roll)).size, 36);
  assert.equal(Object.keys(CAMP_HAZARDS).length, 6); assert.equal(new Set(CAMP_ENTRIES.map((e) => e.id)).size, CAMP_ENTRIES.length);
  for (const e of CAMP_ENTRIES) { assert.ok(CAMP_LOCATIONS.some((l) => l.id === e.at), e.id); assert.ok(e.kind !== 'service' || e.run, e.id); }
});
test('the Strike Team goes back to its Camp, and other Heroes do not', () => {
  const m = MISSIONS.find((x) => x.pack === 'Trederran Strike Team');
  assert.equal(townKind({ mission: { card: m.id } }, 'Mines'), 'camp'); assert.equal(townKind({}, 'Mines'), 'frontier');
  assert.equal(townKind({ townKind: 'frontier', mission: { card: m.id } }, 'Mines'), 'frontier');
});
test('Levels: paid together, once per Camp Stay, and the bonus is on every Hero', () => {
  let h = make('Sergeant'), c = at('fieldHospital', h);
  assert.deepEqual(camp.levelCost(c, 'fieldHospital'), { gold: 1600 });
  let out = camp.payInto(h, c, 'level_fieldHospital', 600); assert.equal(out.hero.gold, 8400); assert.equal(camp.levelOf(out.camp, 'fieldHospital'), 1);
  out = camp.payInto({ ...h, ...out.hero }, out.camp, 'level_fieldHospital', 5000); assert.equal(out.hero.gold, 7400); assert.equal(camp.levelOf(out.camp, 'fieldHospital'), 2);
  out = camp.payInto(h, out.camp, 'level_fieldHospital', 3200); assert.equal(camp.levelOf(out.camp, 'fieldHospital'), 2, 'only one Level each Camp Stay');
  assert.equal(camp.levelOf(camp.startStay(out.camp), 'fieldHospital'), 3, 'the rest counts at the next Camp Stay');
  const up = applyConditionMax(h, { ...h, ...camp.bonusPatch(h, out.camp) }); assert.equal(up.maxHealth, h.maxHealth + 1); assert.equal(up.maxSanity, h.maxSanity + 1);
  assert.equal(camp.bonusPatch(up, out.camp), null);
});
test('Camp bonuses: Strike, Grit and Corruption Resistance', () => {
  const h = make('Sergeant'), c = at('campfire', h, { levels: { commandPost: 4, warDepot: 2 } }), up = applyConditionMax(h, { ...h, ...camp.bonusPatch(h, c) });
  assert.equal(heroPool(up).max, heroPool(h).max + 1); assert.equal(calculateCurrentStats(up).stats.Grit, calculateCurrentStats(h).stats.Grit + 1);
  assert.equal(calculateCurrentStats(up).stats['Max Corruption'], calculateCurrentStats(h).stats['Max Corruption'] + 1);
  const go = startAdventure(up, 'm').patch; assert.equal(go.currentStrike, 1); assert.equal(go.currentGrit, 2);
});
test('Camp Upgrades: what they need, and what they unlock', () => {
  const h = make('Engineer'); let c = at('expeditionSupplies', h, { built: [] });
  assert.match(camp.blocked(campEntry('camp_command_post'), h, c), /one Location at Level II/);
  assert.equal(camp.closed(c, 'warDepot') === null, false);
  c = camp.payInto(h, c, 'camp_war_depot', 12).camp; assert.equal(camp.closed(c, 'warDepot'), null);
  c = { ...c, levels: { campfire: 2 } }; c = camp.payInto(h, c, 'camp_command_post', 0).camp; assert.ok(c.built.includes('commandPost'));
  assert.equal(camp.payInto(h, c, 'camp_growing', 0), null);
  c = { ...c, levels: Object.fromEntries(CAMP_LOCATIONS.map((l) => [l.id, 2])) }; assert.ok(camp.payInto(h, c, 'camp_growing', 0).camp.upgrades.includes('camp_growing'));
  assert.equal(camp.payInto(h, { ...c, stay: { ...c.stay, flags: { noBuild: true } } }, 'level_campfire', 100), null);
});
test('limits, Factions, classes and prices', () => {
  const h = make('Engineer', 'Royal Foundry'), c = at('campfire', h), e = (id) => campEntry('camp_' + id);
  assert.match(camp.blocked(e('raider'), h, c), /Level II/); assert.equal(camp.blocked(e('mutant'), h, c), null); assert.match(camp.blocked(e('mutant'), make('Engineer'), c), /Royal Foundry only/);
  assert.match(camp.blocked(e('presence'), h, c), /Sergeant only/);
  let paid = camp.charge(h, c, e('letter')); assert.ok(paid); assert.equal(camp.charge(h, paid.camp, e('letter')), null);
  assert.equal(camp.charge(h, { ...c, stay: { ...c.stay, visits: {} } }, e('letter')), null);
  assert.equal(camp.heroPrice(e('trench_soldier'), make('Engineer', 'Kharkarus Konfederacy'), c).gold, 50);
  assert.equal(camp.priceOf(e('whiskey'), { ...c, stay: { ...c.stay, today: { price: -50 } } }).gold, 25); assert.equal(camp.priceOf(e('tech_stock'), { ...c, stay: { ...c.stay, today: { depot: -200 } } }).gold, 100);
  // Gear Head: Cult of Gears once for each Level.
  const post = at('commandPost', h, { levels: { commandPost: 2 } }); paid = camp.charge(h, post, e('sniper')); assert.equal(camp.charge(h, paid.camp, e('thunder')), null);
  assert.ok(camp.charge({ ...h, ...camp.learnPatch(h, e('gear_head')) }, paid.camp, e('thunder')));
});
test('buying: tokens, weapons, honors, stimms and Weapons of War', () => {
  const h = make('Specialist'), e = (id) => campEntry('camp_' + id);
  assert.ok(goodsPatch(h, e('tonic'), {}).sidebags.items.some((t) => t.name === 'Tonic'));
  const gun = newItem(e('terror_gun').item), opt = getAttackOptions({ ...h, gear: { 'Main Hand': gun, 'Off Hand': gun } }).find((o) => /Terror Gun/.test(o.label)); assert.ok(opt); assert.ok(opt.choices.some((c) => /Strike/.test(JSON.stringify(c.label))));
  assert.equal(camp.blocked(e('kraken'), { ...h, ...camp.learnPatch(h, e('dark_stone_wars')) }, at('campfire', h)), 'Limit 1 Campaign Honor.');
  const known = { ...h, ...camp.learnPatch(h, e('dragon')) }; assert.ok(bringWeapon(known, 'K-2 Dragon Firethrower')); assert.equal(camp.blocked(e('dragon'), known, at('expeditionSupplies', h)), 'You have this.');
});
test('Tech goes only on Weapons of War, and the same Tech can go on twice', () => {
  const h = make('Specialist'), war = warWeapon(h) || null, own = war ? h : { ...h, ...bringWeapon(h, 'DSC-4 Light Machine Gun') }, weapon = warWeapon(own), e = campEntry('camp_tech_suspensor');
  assert.ok(weapon); assert.equal(canAttach(campEntry('camp_construction').upgrade, weapon), false);
  assert.deepEqual(camp.attachPlaces(own, e.upgrade).map((i) => i.id), [weapon.id]);
  const once = { ...own, ...camp.attachHere(own, e.upgrade, weapon.id) }, twice = { ...once, ...camp.attachHere(once, e.upgrade, weapon.id) };
  assert.equal(warWeapon(twice).upgrades.length, 2); assert.equal(new Set(warWeapon(twice).upgrades.map((u) => u.id)).size, 2);
});
test('Tech Mastery gives a Gun 1 more Upgrade Slot', () => {
  const gun = newItem(campEntry('camp_sidearm').item), h = { ...make('Sergeant', 'Royal Foundry'), gear: { 'Main Hand': gun }, inventory: [] }, inlay = campEntry('camp_inlay').upgrade;
  const one = { ...h, ...camp.attachHere(h, inlay, gun.id) }, mesh = campEntry('camp_construction').upgrade, master = { ...one, ...camp.learnPatch(one, campEntry('camp_mastery')) };
  assert.equal(camp.attachPlaces(one, mesh).length, 0); assert.equal(camp.attachPlaces(master, mesh).length, 1);
  const full = { ...master, ...camp.attachHere(master, mesh, gun.id) }; assert.equal(camp.attachPlaces(full, campEntry('camp_grip').upgrade).length, 0); assert.equal(canAttach({ name: 'Else', slotsNeeded: 1, type: 'upgrade' }, full.gear['Main Hand'], full), false);
});
test('the Dark of Night: ones end it, doubles are Hazards, and Camp Upgrades help', () => {
  const c = camp.startStay(camp.campOf({}));
  assert.deepEqual([camp.nightResult(c, [1, 3, 3]).over, camp.nightResult(c, [1, 3, 3]).hazards], [true, [3]]);
  const best = { ...c, upgrades: ['camp_growing', 'camp_thriving', 'camp_legendary'] }, n = camp.nightResult(best, [1, 1, 5, 5]); assert.equal(n.over, false); assert.deepEqual(n.hazards, []);
  assert.equal(camp.nightResult({ ...best, stay: { ...best.stay, flags: n.used } }, [1, 1, 5, 5]).over, true);
  assert.deepEqual(camp.nightResult({ ...c, stay: { ...c.stay, today: { haunted: true } } }, [1, 2]).hazards, [1]);
  assert.equal(camp.startStay({ ...c, levels: { campfire: 3 } }).stay.track, -2); assert.equal(camp.spaceName(-2), '000');
});
test('a Day: event, night, next Day', async () => {
  const h = make('Sergeant'), ctx = table([h], camp.startStay(camp.campOf({})), [2]);
  await runDaily(ctx, 15); assert.equal(ctx.camp().stay.phase, 'visit');
  const night = await runNight(ctx); assert.equal(night.over, false); assert.deepEqual([ctx.camp().stay.track, ctx.camp().stay.phase], [1, 'night']);
  assert.equal(camp.nextDay(ctx.camp()).stay.day, 2);
});
test('every Daily Event and Hazard can be carried out', async () => {
  for (const e of CAMP_DAILY) for (const die of [1, 3, 6]) {
    const heroes = [make('Sergeant', 'The Union', { currentCorruption: 3 }), make('Engineer')], ctx = table(heroes, { ...camp.startStay(camp.campOf({})), built: ['commandPost'] });
    ctx.roll = async (n) => Array(n).fill(die); if (e.run === 'mischief') ctx.roll = async (n, s, l) => (n === 2 && /Daily/.test(l) ? [3, 1] : Array(n).fill(die));
    const { log } = await runDaily(ctx, e.roll); assert.ok(Array.isArray(log), e.name);
  }
  for (const n of [1, 2, 3, 4, 5, 6]) { const c = camp.startStay(camp.campOf({})), ctx = table([make('Sergeant')], { ...c, stay: { ...c.stay, phase: 'visit', track: 1 } }, [n, n]); const r = await runNight(ctx); assert.equal(r.over, n <= 2); assert.ok(r.log.some((l) => l.includes(CAMP_HAZARDS[n].name))); }
});
test('Damage wrecks a Location, and it is repaired at a later Camp Stay', async () => {
  const ctx = table([make('Sergeant')], camp.startStay(camp.campOf({})), [1, 6, 6]); await runDaily(ctx, 31);
  assert.deepEqual(Object.keys(ctx.camp().wrecked), ['campfire']); assert.match(camp.closed(ctx.camp(), 'campfire'), /Wrecked/);
  assert.equal(camp.canRepair(ctx.camp(), 'campfire'), false); const next = camp.startStay(camp.endStay(ctx.camp())); assert.equal(camp.canRepair(next, 'campfire'), true); assert.deepEqual(next.damage, {});
});
test('services: surgery, madness, watch, dice games, and the rest', async () => {
  const hurt = { conditions: { injury: [{ id: 'i', name: 'Leg Injury' }], madness: [{ id: 'm', name: 'Phobia' }] } }, heroes = () => [make('Sergeant', 'Liberation Army', hurt), make('Engineer', 'The Union', { isDead: true, currentHealth: 0, level: 2 })];
  for (const e of CAMP_ENTRIES.filter((x) => x.run)) for (const die of [1, 4, 6]) {
    const ctx = table(heroes(), at(e.at, { id: 'Sergeant' }), []); ctx.roll = async (n) => Array(n).fill(die);
    const asked = ASK[e.run] ? await ASK[e.run](ctx, 'Sergeant', e) : {}; assert.ok(asked, e.id); assert.ok((await runService(ctx, e, asked)).length || e.run === 'ukulele' || e.run === 'briefing', e.id);
  }
  const ctx = table(heroes(), at('fieldHospital', { id: 'Sergeant' }), [6]), was = ctx.get('Sergeant').maxHealth, asked = await ASK.surgery(ctx, 'Sergeant');
  await runService(ctx, campEntry('camp_surgery'), asked); assert.equal(ctx.get('Sergeant').conditions.injury.length, 0); assert.ok(ctx.get('Sergeant').maxHealth >= was + 1);
  const glory = table(heroes(), at('campfire', { id: 'Sergeant' }), [6, 5, 4, 2], [0, 1]); await runService(glory, campEntry('camp_glory_dice')); assert.equal(glory.get('Sergeant').darkStone, 22);
  const back = table(heroes(), at('fieldHospital', { id: 'Sergeant' })); assert.deepEqual((await ASK.resurrect(back)).cost, { darkStone: 6 });
  await runService(back, campEntry('camp_resurrection'), { who: 'Engineer' }); assert.equal(back.get('Engineer').isDead, false);
});
test('a failed Mission damages the Camp once', () => {
  const m = MISSIONS.find((x) => x.name === 'New Foothold'), s = { mission: { id: 'z', card: m.id, result: 'Darkness prevailed' } };
  assert.equal(camp.missionDamage(s), 2); assert.equal(camp.missionDamage({ ...s, camp: { paidMission: 'z' } }), 0); assert.equal(camp.missionDamage({ mission: { ...s.mission, result: 'Completed' } }), 0);
});
test('Camp Storage has room for 10 Dark Stone and 5 Weight for each Hero', () => {
  const h = { ...make('Sergeant'), darkStone: 50 }, c = camp.campOf({}); assert.equal(camp.moveStore(h, c, 'darkStone', 41), null);
  const put = camp.moveStore(h, c, 'darkStone', 40); assert.equal(put.hero.darkStone, 10); assert.equal(camp.moveStore(h, put.camp, 'darkStone', -40).hero.darkStone, 90);
  const item = newItem(campEntry('camp_vest').item), kept = camp.storeItem({ ...h, inventory: [item] }, c, item.id); assert.equal(kept.hero.inventory.length, 0); assert.equal(camp.takeStored(h, kept.camp, item.id).hero.inventory.at(-1).id, item.id);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPS, campEntry } from '../src/data/campSets.js';
import * as camp from '../src/utils/camp.js';
import { ASK, beginStay, goodsPatch, runDaily, runNight, runService } from '../src/utils/campServices.js';
import { applyConditionMax } from '../src/utils/heroConditions.js';
import { startAdventure } from '../src/utils/adventureEffects.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { allyNumbers, hire } from '../src/utils/allies.js';
import { heroPool } from '../src/utils/heroPools.js';
import { newItem } from '../src/utils/items.js';
import { hasKeyword } from '../src/utils/keywords.js';
import { LIBRARY_ENTRIES } from '../src/data/SidebagLibrary.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';
import { townKind } from '../src/utils/townTypes.js';

const KINDS = ['viking', 'conquistador'];
const CLASSES = { viking: ['Viking-Jarl', 'Viking-Huscarl', 'Viking-Raider', 'Viking-Berserker'], conquistador: ['Conquistador-ElCapitan', 'Conquistador-Duelist', 'Conquistador-Explorer', 'Conquistador-Soldier'] };
const make = (heroClass, more = {}) => ({ id: heroClass, name: heroClass, heroClass, level: 3, gold: 20000, darkStone: 60, pelts: 60, xp: 500, currentGrit: 2, maxHealth: 14, currentHealth: 9, maxSanity: 12, currentSanity: 7, currentCorruption: 3, keywords: ['Norse', 'Spanish', 'Holy', 'Showman', 'Soldier'],
  stats: { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 3, Luck: 2, Initiative: 4, Combat: 2, Grit: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '5+', Willpower: '4+' }, gear: {}, sidebags: { capacity: 9, items: ['Raw Meat', 'Rum', 'Tonic', 'Ale'].map((name) => ({ id: name, name, qty: 2 })) },
  inventory: [newItem({ id: 'g1', name: 'Old Coat', type: 'gear', slot: 'Coat', tags: ['Clothing', 'Coat'], upgradeSlots: 3, effects: ['Armor 5+', 'Once per Fight, sneeze.'] }), newItem({ id: 'g2', name: 'Old Hat', type: 'gear', slot: 'Hat', tags: ['Clothing', 'Hat'], upgradeSlots: 3, effects: [] }), newItem({ id: 'g3', name: 'Old Sword', type: 'gear', slot: 'Hand Weapon', tags: ['Hand Weapon'], upgradeSlots: 3, effects: [] }), newItem({ id: 'g4', name: 'Old Shield', type: 'artifact', slot: 'Main Hand', tags: ['Shield'], upgradeSlots: 3, effects: [] })],
  campTokens: { 'Battle Training': 12 }, conditions: { injury: [{ id: 'i', name: 'Mangled Leg', roll: 6, chart: '2D6' }], madness: [{ id: 'm', name: 'Paranoia', roll: 6, chart: '2D6' }], permanent: [], temporary: [] }, ...more });
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function table(kind, { heroes = CLASSES[kind].map((c) => make(c)), dice, picks, level = 4, more = {} } = {}) {
  const list = new Map(heroes.map((h) => [h.id, h])), set = CAMPS[kind];
  const c = camp.startStay({ ...camp.campOf({}, kind), levels: Object.fromEntries(set.locations.map((l) => [l.id, level])), built: set.locations.filter((l) => l.locked).map((l) => l.id), ...more }); let now = { ...c, stay: { ...c.stay, phase: 'visit' } };
  return { heroes: () => [...list.values()], get: (id) => list.get(id), camp: () => now, me: heroes[0].id, set(id, change) { const h = list.get(id), p = typeof change === 'function' ? change(h) : change; list.set(id, applyConditionMax(h, { ...h, ...p })); },
    async edit(fn) { now = fn(now); return true; }, async roll(n, sides = 6) { return Array.from({ length: n }, () => (dice?.length ? dice.shift() : 1 + Math.floor(rnd() * sides))); },
    async choose(_, labels) { assert.ok(labels.every((l) => typeof l === 'string' && !/undefined|NaN/.test(l)), labels.join()); return picks?.length ? picks.shift() : Math.floor(rnd() * labels.length); }, async number(t, o) { assert.ok(!/undefined|NaN/.test(t), t); return o.max; }, async grit(_, r) { return r; },
    async drawArtifact() { return { artifact: { id: 'a', name: 'A Thing', type: 'artifact', effects: ['x'] } }; }, async drawGear() { return { id: 'b', name: 'A Gear', type: 'gear', effects: ['y'] }; } };
}
const sane = (h, why) => { for (const k of ['gold', 'darkStone', 'pelts', 'xp', 'currentGrit', 'currentHealth', 'currentSanity', 'currentCorruption', 'maxHealth', 'maxSanity']) assert.ok(Number.isFinite(h[k]) && h[k] >= 0, `${why}: ${k} ${h[k]}`); };

test('both Camps have all their printed parts', () => {
  const tokens = new Set(LIBRARY_ENTRIES.flatMap((c) => c.entries).map((e) => e.item));
  for (const kind of KINDS) {
    const s = CAMPS[kind]; assert.equal(s.locations.length, 5); assert.equal(new Set(s.daily.map((e) => e.roll)).size, 36); assert.equal(Object.keys(s.hazards).length, 6); assert.equal(new Set(s.entries.map((e) => e.id)).size, s.entries.length);
    for (const e of s.entries) { assert.ok(s.locations.some((l) => l.id === e.at), e.id); assert.ok(e.kind !== 'service' || e.run, e.id); if (e.token) assert.ok(tokens.has(e.token), e.token); if (e.item && ['Hand Weapon', 'Gun', 'Bow'].includes(e.item.slot)) assert.ok(WEAPONS[e.item.id], e.id); if (e.needsUpgrade) assert.ok(campEntry(s.prefix + e.needsUpgrade), e.id); }
  }
});
test('each Camp keeps its own buildings, and the Town follows the campaign setting', () => {
  const built = { ...camp.campOf({}, 'viking'), built: ['vikingForge'] }, other = camp.campOf({ camp: built }, 'conquistador');
  assert.deepEqual(other.built, []); assert.deepEqual(camp.campOf({ camp: other }, 'viking').built, ['vikingForge']);
  const old = { built: ['warDepot'] }, v = camp.campOf({ camp: old }, 'viking'); assert.deepEqual(camp.campOf({ camp: v }, 'trederran').built, ['warDepot']);
  assert.equal(townKind({}, 'Norse Lands'), 'vikingCamp'); assert.equal(townKind({}, 'Spanish Fort'), 'conquistadorCamp'); assert.equal(townKind({}, 'Mines'), 'frontier'); assert.equal(townKind({ townKind: 'frontier' }, 'Norse Lands'), 'frontier');
});
test('everything for sale can be bought and used, many times, without breaking a Hero', async () => {
  for (const kind of KINDS) for (const e of CAMPS[kind].entries.filter((x) => x.kind !== 'camp' && x.kind !== 'ally')) for (let turn = 0; turn < (e.run ? 12 : 1); turn++) {
    const ctx = table(kind, { more: turn % 2 ? { upgrades: CAMPS[kind].entries.filter((x) => x.kind === 'camp').map((x) => x.id) } : {} }), who = ctx.heroes().find((h) => !camp.blocked(e, h, ctx.camp()));
    if (e.run === 'resurrect' || e.run === 'funeral') { const d = CLASSES[kind][1]; ctx.set(d, { status: 'dead', dead: true, isDead: true, currentHealth: 0 }); }
    assert.ok(who, `${e.id}: ${ctx.heroes().map((h) => camp.blocked(e, h, ctx.camp())).join(' / ')}`);
    ctx.me = who.id; await ctx.edit((c) => ({ ...c, stay: { ...c.stay, visits: { [who.id]: e.at } } }));
    const asked = ASK[e.run] ? await ASK[e.run](ctx, who.id, e) : e.upgrade ? await ASK.upgrade(ctx, who.id, e) : {};
    if (!asked) continue;
    const paid = camp.charge(ctx.get(who.id), ctx.camp(), e, asked.cost); assert.ok(paid, e.id);
    ctx.set(who.id, paid.hero); await ctx.edit(() => paid.camp);
    const log = e.run ? await runService(ctx, e, asked) : null;
    if (e.run) { assert.ok(log.length, e.id); assert.ok(!/undefined|NaN|null/.test(log.join(' ')), `${e.id}: ${log.join(' ')}`); assert.notDeepEqual(log, [e.text.join(' ')], `${e.id} does something`); } else if (!['ability', 'boost', 'stash'].includes(e.kind)) assert.ok(goodsPatch(ctx.get(who.id), e, asked), e.id);
    for (const h of ctx.heroes()) sane(h, e.id);
  }
});
const daily = async (t, n) => { await t.edit((c) => ({ ...c, stay: { ...c.stay, phase: 'event' } })); return runDaily(t, n); };
test('every Daily Event and Camp Hazard runs', async () => {
  for (const kind of KINDS) {
    for (const e of CAMPS[kind].daily) for (let i = 0; i < 6; i++) { const ctx = table(kind, { level: i % 2 ? 1 : 4, more: i === 3 ? { upgrades: ['conq_guard_dogs', 'conq_dog_armor'] } : {} }); await beginStay(ctx); const { event, log } = await daily(ctx, e.roll); assert.equal(event.roll, e.roll); assert.ok(!/undefined|NaN/.test(log.join(' ')), `${e.name}: ${log.join(' ')}`); for (const h of ctx.heroes()) sane(h, e.name); }
    for (let n = 1; n <= 6; n++) { const ctx = table(kind, { dice: [n, n] }); await ctx.edit((c) => ({ ...c, stay: { ...c.stay, track: 1 } })); const { log } = await runNight(ctx); assert.ok(log.some((l) => l.startsWith(`Camp Hazard ${n}:`)), `${kind} ${n}: ${log}`); assert.ok(!/undefined|NaN/.test(log.join(' '))); }
  }
});
test('Tattoos, hair, Dueling Tactics and prices follow the cards', async () => {
  const ctx = table('viking'), id = ctx.me, dragon = campEntry('vike_tattoo_dragon'); ctx.picks = null;
  const t = table('viking', { picks: [6] }); await runService(t, dragon, { slot: 'Left Arm' }); let h = t.get(t.me);
  const combat = (x) => calculateCurrentStats(x).stats.Combat; assert.equal(combat(h), 3); assert.equal(combat({ ...h, gear: { Coat: h.inventory[0] } }), 2, 'covered by a Coat');
  h = ctx.get(id); h = { ...h, ...camp.learnPatch(h, campEntry('vike_hair_short')) }; h = { ...h, ...camp.learnPatch(h, campEntry('vike_hair_long')) };
  assert.deepEqual(h.conditions.permanent.filter((c) => c.campOne).map((c) => c.name), ['Long Hair']);
  const c = table('conquistador').camp(), duel = { ...make('Conquistador-Duelist'), campTokens: {} }, step = campEntry('conq_tactic_side_step'); assert.equal(camp.stashRoom(duel, 'tactic', c), 5);
  assert.match(camp.blocked(step, { ...duel, campTokens: { 'Side Step': 3 } }, c), /same/); assert.match(camp.blocked(step, { ...duel, campTokens: { 'Side Step': 2, Deflect: 3 } }, c), /carry 5/);
  assert.equal(camp.priceOf(campEntry('conq_inlay'), c).darkStone, 1, 'Level II: 2 less');
  assert.match(camp.blocked(campEntry('vike_journal'), make('Viking-Jarl'), ctx.camp()), /Huscarl only\.$/);
  const absolve = campEntry('conq_absolve'), sinner = make('Conquistador-Soldier', { keywords: [] }), key = camp.useKey(absolve, sinner.id, c), third = { ...c, stay: { ...c.stay, used: { [key]: 2 } } };
  assert.equal(camp.heroPrice(absolve, sinner, third).gold, 200); assert.equal(camp.heroPrice(absolve, { ...sinner, ...camp.learnPatch(sinner, campEntry('conq_oath')) }, third).gold, 50, 'Holy from the Oath');
  assert.ok(hasKeyword({ ...sinner, ...camp.learnPatch(sinner, campEntry('conq_oath')) }, 'Holy'));
});
test('the forge at Level IV, Elite Allies, and what starts the next Adventure', async () => {
  const c = table('viking', { more: { upgrades: ['vike_elite_allies'] } }).camp(), coat = { ...make('x').inventory[0], upgrades: [{ id: 'u', name: 'Rune' }] }, axe = newItem({ ...campEntry('vike_axe_norse').item, upgrades: [{ id: 'u2', name: 'Rune' }] });
  const base = make('Viking-Jarl', { gear: { Coat: coat, 'Main Hand': axe } }), h = applyConditionMax(base, { ...base, ...camp.bonusPatch(base, c) });
  assert.equal(h.maxHealth, base.maxHealth + 3 + 1, 'Healer II and III, and the coat');
  const plain = getAttackOptions(base).find((o) => o.type === 'melee'), better = getAttackOptions(h).find((o) => o.type === 'melee'); assert.notDeepEqual(better.parts.map((p) => p.damage), plain.parts.map((p) => p.damage));
  const ally = hire({ ...h, allies: [] }, { card: 'viking', kind: 'advanced' }, 0, [h], 'v').allies[0], a = allyNumbers(ally), b = allyNumbers(ally, [h]); assert.equal(b.health, a.health + 2); assert.equal(b.sanity, a.sanity + 2); assert.equal(Number(b.stats.Combat), Number(a.stats.Combat) + 1);
  const wolf = make('Viking-Berserker'); assert.equal(heroPool(wolf)?.name, 'Rage');
  const t = table('viking', { heroes: [wolf], dice: [5, 5, 2] }); await runService(t, campEntry('vike_wolves')); assert.equal(startAdventure(t.get(wolf.id), 'm').patch.currentRage, 2);
});
test('Four Seasons Chess can be won, and a day lost to sickness blocks a visit', async () => {
  const t = table('conquistador', { dice: [8, ...Array(7).fill(5), 8, ...Array(7).fill(5), 8, ...Array(7).fill(5)], picks: [0, 0, 0] }), gold = t.get(t.me).gold, log = await runService(t, campEntry('conq_chess'), { bet: 100 });
  assert.ok(log.includes('You win the game!')); assert.equal(t.get(t.me).gold, gold + 300);
  const s = table('conquistador', { level: 1, dice: Array(40).fill(1) }); await daily(s, 42); assert.match(camp.awayToday(s.camp(), s.me), /Void Disease/); assert.equal(s.get(s.me).maxHealth, 9);
  await s.edit(camp.nextDay); await daily(s, 15); assert.equal(camp.awayToday(s.camp(), s.me), null); assert.equal(s.get(s.me).maxHealth, 14);
});

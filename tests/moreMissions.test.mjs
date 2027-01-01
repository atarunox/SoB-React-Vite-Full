import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, missionById } from '../src/data/missions.js';
import { holdBack } from '../src/utils/holdBack.js';
import { PRINTED_TRACK, holdTarget, missionStart } from '../src/utils/depthTrack.js';
import { startModes } from '../src/utils/adventureModes.js';
import { startThreat, buildThreatGroups } from '../src/utils/threatGroups.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';

const ENEMY_CARDS = { Mines: officialEnemies };
import { WARMASTERS, applyLeader, missionWarmaster } from '../src/data/enemies/threatLeaders.js';
import { getCover } from '../src/utils/combatResolution.js';
import { GRUESOME_FATES, HENCHMAN_CHART, checkItOut } from '../src/data/charts/henchmanChart.js';
import { planCard } from '../src/utils/cardPlan.js';

const posse = (n, level = 1) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, level }));
const m = (card, modes = null) => ({ card, modes });
const track = (card, o) => ({ ...PRINTED_TRACK, depth: 0, darkness: 16, turn: 1, hbtdThreshold: 7, mission: { card }, ...o });

test('Under Siege rolls against the Stage the Darkness is in and pushes it back', () => {
  assert.deepEqual(missionStart(missionById('under_siege'), 3), { darkness: 10 });
  assert.deepEqual([16, 10, 3].map((darkness) => holdTarget(track('under_siege', { darkness }))), [9, 8, 7]);
  const at = track('under_siege', { darkness: 10 });
  const held = holdBack(at, [6, 5]), failed = holdBack(at, [1, 2]), doubled = holdBack(at, [5, 5]);
  assert.deepEqual([held.darkness, held.lastRoll.landedOnBS || held.lastRoll.landedOnGD, failed.darkness, failed.lastRoll.landedOnBS, doubled.darkness], [11, false, 8, true, 10]);
  assert.equal(holdBack(held, [1, 2], { reroll: true }).darkness, 8);
  // Undo the push across the Stage boundary before evaluating the new roll.
  const retry = holdBack(held, [5, 3], { reroll: true });
  assert.deepEqual([retry.lastRoll.threshold, retry.lastRoll.success, retry.darkness], [8,true,11]);
  // Every other Mission holds the Darkness still.
  assert.equal(holdBack(track('first_blood', { darkness: 10 }), [6, 5]).darkness, 10);
});

test('a pack Mission brings its own optional mode', () => {
  assert.deepEqual(startModes([], posse(2), Math.random, 'supply_chain'), { lostArmy: { on: true } });
  assert.equal(startModes([], posse(2), Math.random, 'dark_deal'), null);
  assert.ok(MISSIONS.filter((x) => x.mode).length === 18);
});

test("Missions with their own Threat roll use it", () => {
  const draw = (card, level, die, n = 4) => startThreat('Blasted Wastes', level, ENEMY_CARDS, posse(n), m(card), () => die);
  assert.deepEqual(draw('warmaster_s_fury', 'medium', 4).groups.map((g) => g.baseStats.name), ['Wasteland Scavengers']);
  assert.deepEqual(draw('warmaster_s_fury', 'high', 6, 5).groups.map((g) => [g.baseStats.name, g.count]), [['Wasteland Scavengers', 6], ['Wasteland Scavenger Heavy', 1]]);
  assert.match(draw('warmaster_s_fury', 'medium', 2).groups[0].threatNotes[0], /roll: 2/);
  assert.equal(draw('hell_on_earth', 'medium', 1).groups[0].baseStats.name, 'Hellfire Succubi');
  assert.match(draw('hell_on_earth', 'medium', 3).groups[0].threatNotes.join(), /Cynder/);
  for (const [card, boss] of [['warmaster_s_fury', new RegExp(missionWarmaster(m('warmaster_s_fury')))], ['hell_on_earth', /Hellfire Witch/], ['revenge_of_the_lost_army', /Generalisimo/]])
    for (let i = 0; i < 20; i++) assert.ok(draw(card, 'epic', 5).groups.some((g) => boss.test(g.name)), card);
});

test('the Lost Army leaders match their printed cards', () => {
  const base = () => ({ health: 6, baseHealth: 6, combat: 2, defense: 3, initiative: 4, abilities: [] });
  for (const [n, combat] of [['Lost Army Generalisimo', 4], ['Lost Army Banner Bearer', 2]]) { const e = applyLeader(base(), n); assert.deepEqual([e.health, e.combat], [12, combat], n); }
});

test('Void Magus, Alpha Void Hound and Dark Acolytes have sheets', () => {
  const build = (name, level) => buildThreatGroups({ name, enemies: [{ name, count: 1 }] }, 'Mines', ENEMY_CARDS, posse(2, level))[0]?.baseStats;
  const row = (s) => [s.initiative, s.combat, s.defense, s.health];
  assert.deepEqual([row(build('Alpha Void Hound', 1)), row(build('Alpha Void Hound', 5))], [[7, 6, '*', 15], [8, 8, '*', 24]]);
  assert.deepEqual([row(build('Dark Acolytes', 1)), row(build('Dark Acolytes', 5))], [[5, 3, 3, 8], [6, 5, 3, 10]]);
  assert.deepEqual([row(build('Void Magus', 1)), row(build('Void Magus', 5))], [[7, 2, 2, 25], [8, 3, 2, 30]]);
  // Their Cover is only against some Attacks, so the player is asked.
  assert.equal(getCover(build('Dark Acolytes', 1).abilities), null);
});

test('the Henchman chart is complete and can be carried out', () => {
  for (let n = 2; n <= 12; n++) assert.ok(checkItOut(n), String(n));
  assert.equal(Object.keys(GRUESOME_FATES).length, 36);
  for (const c of [...Object.values(GRUESOME_FATES), ...HENCHMAN_CHART]) if (c.rules) {
    const plan = planCard({ name: c.name, rules: c.rules }), plain = c.rules.map((r) => r.plain);
    for (const s of [...plan.steps, ...plan.triggers.flatMap((t) => t.steps)]) if (s.note) assert.ok(plain.includes(s.note), c.name + ': ' + s.note);
  }
});

test('Warmasters are Warlords with their card applied, and one Warband covers the Fight', () => {
  const at = (name, n = 4) => buildThreatGroups({ name, enemies: [{ name, sheet: 'Wasteland Warlord', count: 1 }, { name: 'Wasteland Scavengers', count: 3 }] }, 'Blasted Wastes', ENEMY_CARDS, posse(n));
  const [ko, crew] = at("Ko'Kon'Tar the Red Destroyer");
  // 12 +3 per Hero, +5 per Hero, 4 +2 Combat, 10 +10 XP.
  assert.deepEqual([ko.baseStats.health, ko.baseStats.combat, Number(ko.baseStats.xp)], [44, 6, 20]);
  assert.equal(crew.traits[0].name, 'Death Claw Raiders');
  const [ree, runners] = at("Ree'Jek of Marn");
  assert.deepEqual([ree.baseStats.initiative, ree.baseStats.combat, ree.baseStats.abilities.some((a) => a.startsWith('Tribal Shield'))], [9, 6, false]);
  assert.deepEqual([runners.traits[0].name, runners.baseStats.defense, runners.keywords.includes('Mutant')], ['Night Runners', 4, true]);
  for (let i = 0; i < 40; i++) {
    const { groups } = startThreat('Blasted Wastes', 'epic', ENEMY_CARDS, posse(5));
    const bands = groups.filter((g) => /Scavenger|Warlord/.test(g.baseStats.name) || WARMASTERS[g.name]).map((g) => g.traits[0]?.name);
    assert.ok(new Set(bands).size <= 1 && bands.every(Boolean), groups.map((g) => g.name).join());
  }
});

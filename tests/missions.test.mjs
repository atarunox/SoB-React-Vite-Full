import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, MISSION_RULES, missionById, missionHold } from '../src/data/missions.js';
import { planCard } from '../src/utils/cardPlan.js';
import { holdBack } from '../src/utils/holdBack.js';
import { PRINTED_TRACK, darknessWon, holdTarget, missionStart, nextDepth, shortSpace } from '../src/utils/depthTrack.js';
import { newMission } from '../src/utils/mission.mjs';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { applyLeader } from '../src/data/enemies/threatLeaders.js';

test('every scanned Mission is complete and its Reward and Failure can be carried out', () => {
  assert.equal(MISSIONS.length, 143);
  assert.equal(new Set(MISSIONS.map((m) => m.id)).size, 143);
  for (const m of MISSIONS) {
    assert.ok(m.pack && m.setup && m.goal && m.rules && m.steps.length, m.name);
    for (const k of ['win', 'lose', 'clueCard', 'failCard', 'doubleCard']) if (m[k]) {
      const p = planCard({ name: m.name, rules: m[k] });
      assert.ok(p.steps.length + p.triggers.length, m.name + ' ' + k);
      // Anything that is not marked as plain text has to be understood.
      const plain = m[k].map((r) => r.plain).filter(Boolean);
      for (const s of [...p.steps, ...p.triggers.flatMap((t) => t.steps)]) if (s.note) assert.ok(plain.includes(s.note), `${m.name} ${k}: ${s.note}`);
    }
  }
  assert.ok(MISSION_RULES.every((r) => r.name && r.effect));
});

test('a Mission changes the Hold Back the Darkness roll as printed', () => {
  assert.deepEqual([missionHold(missionById('captured')), missionHold(missionById('reactor_breach')), missionHold(missionById('hunted')), missionHold(null)], [8, 8, 7, 7]);
  const at = (card) => ({ darkness: 9, turn: 1, hbtdThreshold: 7, growingDreadSpaces: [8], bloodSpatterSpaces: [6], mission: newMission({ card }) });
  const fast = holdBack(at('first_blood'), [2, 3]);
  // Moved over space 8 on the way to 7.
  assert.deepEqual([fast.darkness, fast.lastRoll.landedOnGD, fast.lastRoll.landedOnBS], [7, true, false]);
  assert.equal(holdBack(at('hunted'), [2, 3]).darkness, 8);
  assert.equal(holdBack(fast, [6, 3], { reroll: true }).darkness, 9);
  assert.equal(newMission({}).card, null);
});

test('Derelict Ship, Void Storm and the Inquisitor are in', () => {
  assert.deepEqual([depthChart('Derelict Ship')[3].name, depthChart('Void Storm')[4].name], ['Hull Breach', 'Corrupting Mist']);
  const boss = applyLeader({ health: 5, baseHealth: 5, combat: 1, defense: 3, initiative: 3, abilities: [] }, 'Crimson Hand Inquisitor');
  assert.equal(boss.health, 5);
  assert.match(boss.abilities.join(), /double the bonus Health/);
});

test('the Depth Track is the printed one', () => {
  const s = { ...PRINTED_TRACK, depth: 0, darkness: 16, turn: 1, hbtdThreshold: 7 };
  const name = (l) => l.map((n) => shortSpace(n)).join();
  assert.deepEqual([name(s.growingDreadSpaces), name(s.bloodSpatterSpaces)], ['15,11,6', '13,10,8,4,2']);
  const at = (n, card) => holdTarget({ ...s, depth: 16 - n, hbtdThreshold: missionHold(missionById(card)), mission: { card } });
  assert.deepEqual([16, 11, 10, 6, 5, 0].map((n) => at(n)), [7, 7, 8, 8, 9, 9]);
  assert.deepEqual([at(11, 'reactor_breach'), at(1, 'reactor_breach'), at(1, 'captured')], [8, 10, 8]);
  // An Adventure started on the old 12 space track keeps its flat target.
  assert.equal(holdTarget({ trackLength: 12, depth: 11, hbtdThreshold: 7 }), 7);
  assert.equal(holdBack({ ...s, depth: 8 }, [4, 3]).darkness, 15);
});

test('Missions that use the track differently', () => {
  const s = (card, o) => ({ ...PRINTED_TRACK, depth: 0, darkness: 16, turn: 1, hbtdThreshold: missionHold(missionById(card)), mission: { card }, ...o });
  assert.deepEqual([missionStart(missionById('wanted_undead_or_alive'), 2), missionStart(missionById('wanted_undead_or_alive'), 5), missionStart(missionById('they_re_getting_away'), 3), missionStart(null, 3)], [{ depth: 11 }, { depth: 1 }, { darkness: 6 }, {}]);
  const flee = holdBack(s('they_re_getting_away', { darkness: 7 }), [2, 3]);
  assert.deepEqual([flee.darkness, flee.lastRoll.landedOnBS], [8, true]);
  assert.equal(darknessWon(s('they_re_getting_away')), true);
  assert.equal(darknessWon(s('hunted')), false);
  assert.deepEqual([nextDepth(s('captured', { depth: 10 })), nextDepth(s('wanted_undead_or_alive', { depth: 11 })), nextDepth(s('hunted'))], [9, 11, 1]);
  assert.equal(darknessWon(s('captured', { depth: 5, darkness: 5 })), true);
  assert.deepEqual([holdTarget(s('wanted_undead_or_alive', { depth: 11, darkness: 12 })), holdTarget(s('wanted_undead_or_alive', { depth: 11, darkness: 10 }))], [8, 9]);
  assert.equal(holdBack(s('race_for_the_relics'), [2, 3]).darkness, 16);
  assert.equal(holdBack(s('voyage_of_the_dead'), [2, 3]).lastRoll.landedOnGD, true);
});

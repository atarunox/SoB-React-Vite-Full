import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, MISSION_RULES, missionById, missionHold } from '../src/data/missions.js';
import { planCard } from '../src/utils/cardPlan.js';
import { holdBack } from '../src/utils/holdBack.js';
import { newMission } from '../src/utils/mission.mjs';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { applyLeader } from '../src/data/enemies/threatLeaders.js';

test('every scanned Mission is complete and its Reward and Failure can be carried out', () => {
  assert.equal(MISSIONS.length, 43);
  assert.equal(new Set(MISSIONS.map((m) => m.id)).size, 43);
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

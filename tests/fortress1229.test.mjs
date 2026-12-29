import test from 'node:test';
import assert from 'node:assert/strict';
import { fortressTravelHazardChart as CHART } from '../src/data/charts/fortressTravelHazardChart.js';
import { depthChart } from '../src/data/charts/depthEvents.js';
import { fortressMissions } from '../src/data/fortressMissions.js';
import { MISSION_RULES, missionById, missionHold } from '../src/data/missions.js';
import { planCard } from '../src/utils/cardPlan.js';
import { markedDamage, passingMarkers, MARKER_TYPES } from '../src/utils/statusMarkers.js';
import { resolveFullEnemyAttack } from '../src/utils/combatResolution.js';
import { beginRecovery } from '../src/utils/knockedOut.js';

const understood = (card) => {
  const p = planCard(card), plain = (card.rules || []).map((r) => r.plain).filter(Boolean);
  assert.ok(p.steps.length + p.triggers.length, card.name);
  if (card.rules) for (const s of [...p.steps, ...p.triggers.flatMap((t) => t.steps)]) if (s.note) assert.ok(plain.includes(s.note), `${card.name}: ${s.note}`);
};

test('the Fortress Travel chart covers every 3D6 result and each one can be carried out', () => {
  assert.deepEqual(CHART.map((c) => c.roll), Array.from({ length: 16 }, (_, i) => i + 3));
  CHART.forEach(understood);
});

test('Jargono has its own Depth Events', () => {
  assert.deepEqual(depthChart('Jargono').slice(3).map((e) => e.name), ['Volley of Arrows', 'Tribal Drums', 'Fountain of Life']);
  assert.equal(depthChart('Swamps of Jargono'), depthChart('Jargono'));
  assert.equal(depthChart(null)[3].name, 'Falling Rubble');
  depthChart('Jargono').forEach(understood);
});

test('the Forbidden Fortress Missions are listed with their rules', () => {
  assert.equal(Object.values(fortressMissions).flat().length, 27);
  assert.equal(missionHold(missionById('devoured_by_the_beast')), 8);
  assert.equal(missionById('castle_of_the_dead').clues, 2);
  assert.ok(MISSION_RULES.some((r) => r.name === 'Death Mark'));
});

test('Webbed and Death Mark add to every Enemy Hit, and a KO takes the Death Mark off', async () => {
  const hero = { currentHealth: 20, maxHealth: 20, currentSanity: 10, maxSanity: 10, currentGrit: 0, markers: { web: 1, deathMark: 1, poison: 2 } };
  assert.equal(markedDamage(hero), 3);
  assert.equal(markedDamage({}), 0);
  const ui = { roll: async (n, sides, label) => Array(n).fill(/Defense/.test(label) ? 1 : 6), toast: async () => {} };
  const hurt = async (h) => (await resolveFullEnemyAttack({ ui, hero: h, attack: { combat: 1, toHit: '4+', damage: 2, type: 'melee', abilities: [] }, getStat: (_, k) => (k === 'Defense' ? '4+' : null) })).physicalWounds;
  assert.deepEqual([await hurt({ ...hero, markers: {} }), await hurt(hero)], [2, 5]);
  assert.deepEqual(passingMarkers(hero).markers, { web: 1, deathMark: 0, poison: 0 });
  assert.deepEqual(passingMarkers({}), {});
  assert.equal(beginRecovery({ ...hero, currentHealth: 0 }, 'alone').markers.deathMark, 0);
  assert.equal(MARKER_TYPES.deathMark.most, 1);
  const [mark] = planCard({ name: 'x', rules: ['One Random Hero gains 1 Death Mark token.'] }).steps;
  assert.equal(mark.do.marker, 'deathMark');
});

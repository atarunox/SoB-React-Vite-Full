import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { normalizeEnemyData } from '../src/utils/enemyUtils.js';
import { buildTurnOrder, rolledInitiative } from '../src/utils/turnOrder.js';
import { startThreat } from '../src/utils/threatGroups.js';

const group = (name, brutal, id = 'g1', extra = {}) => {
  const s = normalizeEnemyData(officialEnemies.find((e) => e.name === name), brutal, 3);
  return { id, name, count: 2, baseStats: s, modifiedStats: { ...s }, eliteAbilityList: [], ...extra };
};

test('Wasteland Scavengers roll the Peril Die for Initiative each round, the same on every phone', () => {
  for (const brutal of [false, true]) {
    const seen = new Set();
    for (let round = 1; round <= 60; round++) {
      const [e] = buildTurnOrder([], [group('Wasteland Scavengers', brutal)], {}, round);
      assert.equal(e.initiative, buildTurnOrder([], [group('Wasteland Scavengers', brutal)], {}, round)[0].initiative);
      assert.equal(e.id, 'g1');
      seen.add(e.initiative);
    }
    assert.deepEqual([...seen].sort(), [3, 4, 5, 6]);
  }
});

test('the Devil of Black Rock acts at each Initiative rolled and heals on doubles', () => {
  let several = false, doubles = false;
  for (let round = 1; round <= 60; round++) {
    const g = group('The Devil of Black Rock', false);
    const rolled = rolledInitiative(g, round), order = buildTurnOrder([], [g], {}, round);
    assert.equal(order.length, rolled.length);
    assert.equal(new Set(order.map((e) => e.id)).size, order.length);
    assert.equal(order[0].id, 'g1');
    several ||= rolled.length === 3; doubles ||= /Heals \d/.test(order[0].name);
  }
  assert.ok(several && doubles);
});

test('fixed Initiative is unchanged, and an unplayable Epic deck falls back', () => {
  const g = group('Tentacles', false);
  assert.equal(rolledInitiative(g, 1), null);
  assert.equal(buildTurnOrder([], [g], {}, 1)[0].initiative, Number(g.baseStats.initiative));
  const without = officialEnemies.filter((e) => e.name !== 'Gastral Tyrant');
  const fight = startThreat('Derelict Ship', 'epic', { Mines: without, 'Derelict Ship': without }, [{ level: 1 }, { level: 1 }]);
  assert.ok(fight.groups.length);
  assert.match(fight.groups[0].threatNotes[0], /No Epic card/);
});

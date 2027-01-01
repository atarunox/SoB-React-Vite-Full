import test from 'node:test';
import assert from 'node:assert/strict';
import { beginRecovery, canEarnHelp, cancelRecovery, healPatch, helpUp, isKO, koCharts, koStage, ownToken, revivesLeft, splitRange, startingRevives, useToken } from '../src/utils/knockedOut.js';
import { chartResult, inflictPatch } from '../src/utils/heroConditions.js';
import { newMission } from '../src/utils/mission.mjs';

const hero = (o = {}) => ({ id: 'a', name: 'Ann', heroClass: 'Outlaw', stats: {}, maxHealth: 12, currentHealth: 0, maxSanity: 10, currentSanity: 6, Grit: 2, currentGrit: 1, xp: 5, ...o });
const live = (revives) => ({ active: true, mission: newMission({ goal: 'free', revives }) });

test('0 Health owes an Injury, 0 Sanity a Madness, and a dead Hero nothing', () => {
  assert.deepEqual([koCharts(hero()), koCharts(hero({ currentSanity: 0 })), koCharts(hero({ currentHealth: 3, currentSanity: 0 }))], [['Injury'], ['Injury', 'Madness'], ['Madness']]);
  assert.deepEqual([isKO(hero({ isDead: true })), isKO(hero({ currentHealth: 1 })), isKO({ name: 'New' })], [false, false, false]);
});
test('Revive Tokens follow the number of Heroes on the Reference Summary', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(startingRevives), [2, 1, 1, 0, 1, 0]);
  assert.deepEqual([revivesLeft(live(0), 2), revivesLeft(live(), 2), revivesLeft({ active: false }, 1)], [0, 1, 0]);
});
test('a Revive Token restores the Hero in full with no roll, once', () => {
  const state = live(1), r = useToken(hero({ currentSanity: 0 }), state, 2);
  assert.deepEqual([r.heroes[0].currentHealth, r.heroes[0].currentSanity, r.heroes[0].currentGrit, r.town.mission.revives], [12, 10, 2, 0]);
  assert.equal(useToken(hero(), r.town && { ...state, ...r.town }, 2), null);
  assert.equal(useToken(hero({ currentHealth: 4 }), state, 2), null);
  const own = hero({ fortuneReviveToken: true, conditions: { temporary: [{ name: 'Path of Fortune' }, { name: 'Revive Token (Fortune Teller)' }] } });
  assert.deepEqual([ownToken(own).fortuneReviveToken, ownToken(own).conditions.temporary.length, ownToken(hero())], [false, 1, null]);
  assert.equal(useToken({ ...hero(), ...beginRecovery(hero(), 'rest') }, state, 2).heroes[0].chartRolls.length, 0);
});
test('recovering is a chart roll, then 2D6 with both pools at 1 or more', () => {
  let h = hero();
  assert.equal(healPatch(h, 5, 2), null);
  h = { ...h, ...beginRecovery(h, 'rest') };
  assert.deepEqual([koStage(h), beginRecovery(h, 'rest'), healPatch(h, 5, 2)], ['roll', null, null]);
  h = { ...h, ...inflictPatch(h, 'Injury', chartResult(h, 'Injury', 66).entry, 'x') };
  assert.equal(koStage(h), 'heal');
  const { min, max } = splitRange(h, 7);
  assert.deepEqual([min, max], [1, 7]);
  h = { ...h, ...healPatch(h, 5, 2) };
  assert.deepEqual([h.currentHealth, h.currentSanity, h.ko, koStage(h)], [5, 8, null, null]);
  const both = { ...hero({ currentSanity: 0 }), ko: { how: 'rest', both: true } };
  assert.deepEqual(healPatch(both, 12, 11), { currentHealth: 12, currentSanity: 10, ko: null });
  assert.deepEqual(cancelRecovery({ ko: {}, chartRolls: [{ type: 'Injury', source: 'Town' }, { type: 'Injury', source: 'Knocked out' }] }).chartRolls.length, 1);
});
test('a standing Hero can help, and earns the optional 25 XP once an Adventure', () => {
  const state = live(0), bob = { id: 'b', name: 'Bob', heroClass: 'Lawman', xp: 10, currentHealth: 5, maxHealth: 10, currentSanity: 5, maxSanity: 10 };
  const r = helpUp(hero(), bob, state, true);
  assert.deepEqual([r.heroes[0].ko, r.heroes[1], r.town.mission.koHelpers], [{ how: 'help', by: 'Bob', both: false }, { xp: 35 }, ['b']]);
  assert.equal(canEarnHelp(r.town && { ...state, ...r.town }, bob), false);
  assert.deepEqual([helpUp(hero(), bob, state, false).heroes[1], helpUp(hero(), { ...bob, currentSanity: 0 }, state, true)], [null, null]);
});
test('Revive Tokens follow Heroes who join or leave during the Adventure, less the ones used', () => {
  const at = (revives, revivesFor) => ({ active: true, mission: newMission({ goal: 'free', revives, revivesFor }) });
  // Started alone with 2. A second Hero joins: 1. A fourth: none. Back to one: 2 again.
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => revivesLeft(at(2, 1), n)), [2, 1, 1, 0, 1, 0]);
  assert.deepEqual([revivesLeft(at(0, 4), 5), revivesLeft(at(0, 4), 3)], [1, 1]);
  // One of the two used while alone, then a friend joins: none left. They leave: 1, not 2.
  const used = { ...at(2, 1), ...useToken(hero(), at(2, 1), 1).town };
  assert.deepEqual([revivesLeft(used, 1), revivesLeft(used, 2), revivesLeft(used, 1)], [1, 0, 1]);
  // Used after they joined. Someone leaving gives back the difference only.
  const later = { ...at(2, 1), ...useToken(hero(), at(2, 1), 2).town };
  assert.deepEqual([revivesLeft(later, 2), revivesLeft(later, 1), revivesLeft(later, 4)], [0, 1, 0]);
  // An Adventure saved before this keeps its number.
  assert.equal(revivesLeft(at(1), 4), 1);
});

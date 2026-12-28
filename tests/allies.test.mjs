import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALLY_CARDS } from '../src/data/allies.js';
import * as A from '../src/utils/allies.js';
import { applyChoices, getAttackOptions } from '../src/utils/attackOptions.js';
import { endAdventure } from '../src/utils/adventureEffects.js';
import { scoreBattle } from '../src/utils/battle.mjs';

const mk = (o = {}) => ({ id: 'a', name: 'Ann', gold: 1000, inventory: [], gear: {}, stats: {}, level: 1, ...o });
const hired = (h, spec = {}, price) => ({ ...h, ...A.hire(h, { card: 'blacksmith', kind: 'advanced', ...spec }, price ?? A.hirePrice({ card: 'blacksmith', kind: 'advanced', ...spec }, h), [h], spec.uid || 'x') });
const act = (h, change) => ({ ...h, ...A.changeAlly(h, 'x', change) });
const smith = (h) => h.allies.find((a) => a.uid === 'x');

test('every Ally card has its pictures and six results on each chart', () => {
  const b = ALLY_CARDS.blacksmith;
  for (const s of [b.basic, b.advanced, b.upgrades, b.mutations]) assert.ok(existsSync('public' + s.image), s.image);
  assert.deepEqual([b.upgrades.chart.length, b.mutations.chart.length], [6, 6]);
});
test('hiring pays once, keeps the printed limits, and Standing Army halves it', () => {
  const h = hired(mk());
  assert.deepEqual([h.gold, smith(h).health, smith(h).sanity, A.hire(h, { card: 'blacksmith', kind: 'advanced' }, 600, [h])], [400, 10, 8, null]);
  assert.equal(A.hirePrice({ card: 'ashigaru', kind: 'advanced' }, { upgradeTree: [{ name: 'Standing Army' }] }), 75);
  const two = hired({ ...h, gold: 600 }, { uid: 'y' });
  assert.match(A.hireProblem([two], 'blacksmith', 'advanced'), /Limit 2/);
  assert.equal(A.hireProblem([two], 'blacksmith', 'basic'), '');
  assert.match(A.hireProblem(Array.from({ length: 8 }, (_, i) => mk({ id: i })), 'ashigaru', 'advanced'), /8 models/);
  assert.deepEqual([smith(hired(mk({ gold: 2000 }), { veteran: true })).health, hired(mk({ gold: 2000 }), { veteran: true }).gold], [20, 800]);
});
test('no Health or Sanity left kills an Ally, and he costs his price and $200 an Upgrade to bring back', () => {
  let h = act(hired(mk({ gold: 2000 })), (a) => A.levelUp({ ...a, xp: 3 }, 6));
  assert.deepEqual([smith(h).xp, smith(h).health, A.allyNumbers(smith(h)).health, A.levelUp({ ...smith(h), xp: 3 }, 6)], [0, 12, 12, null]);
  h = act(h, (a) => A.wear(a, { currentHealth: 0 }));
  assert.deepEqual([smith(h).dead, A.keepPrice(smith(h), h), A.allyHelp([h])], [true, 800, []]);
  h = { ...h, ...A.keepOn(h, 'x', [h]) };
  assert.deepEqual([h.gold, smith(h).dead, smith(h).health, smith(h).upgrades], [600, undefined, 12, [6]]);
});
test('Corruption at his Resistance is a Mutation, and the same one twice is the end', () => {
  let a = A.wear(smith(hired(mk())), { currentCorruption: 3 });
  assert.ok(A.mutationDue(a, A.allyNumbers(a)));
  a = A.mutate(a, 3);
  const n = A.allyNumbers(a);
  assert.deepEqual([a.corruption, n.stats.Combat, n.weapon, a.dead], [0, 4, null, undefined]);
  assert.equal(A.allyNumbers({ ...a, upgrades: [1] }).stats.Combat, 5);
  assert.equal(A.mutate(a, 6).grit, 1);
  assert.equal(A.mutate(a, 3).dead, true);
});
test('he fights with his own card: Peril Die, no Critical Hits until the Hammer', () => {
  const a = smith(hired(mk())), opt = (x) => getAttackOptions(A.fighter(x).hero)[0].parts[0];
  assert.deepEqual([opt(a).name, opt(a).dice, opt(a).toHit, opt(a).damageDie, opt(a).canCrit], ['Blacksmith Tools', 3, 5, 'Peril', false]);
  assert.equal(opt({ ...a, upgrades: [5] }).canCrit, true);
  assert.deepEqual([A.fighter(a).stats.Defense, A.fighter(a).stats.Willpower], ['3+', '4+']);
});
test('a Blacksmith lets every Hero put Dark Stone into a Hit', () => {
  const h = hired(mk({ darkStone: 2 })), bob = mk({ id: 'b', darkStone: 1, stats: { Combat: 2, 'Melee To-Hit': '4+' } });
  const option = getAttackOptions(bob, null, A.allyHelp([h, bob]))[0], choice = option.choices.find((c) => c.source === 'Blacksmith');
  assert.deepEqual([choice.change.damage, choice.cost, choice.limit, choice.perHit], [2, { darkStone: 1 }, 'turn', true]);
  assert.equal(applyChoices(option, { [choice.id]: 1 }).oneHit[0].damage, 2);
  assert.ok(option.notes.some((n) => /Re-roll all To Hit rolls of 1/.test(n)));
  assert.equal(A.allyHelp([act(h, (a) => ({ ...a, upgrades: [6], items: [{ id: 'forgesmiths_hammer::1', name: 'h' }] }))])[0].damage, 3);
});
test('what he carries comes from the Hero and goes back when he leaves', () => {
  let h = hired(mk({ darkStone: 2, inventory: [{ id: 'i1', name: 'Axe', weight: 2 }, { id: 'i2', name: 'Anvil', weight: 2 }], sidebags: { capacity: 6, items: [{ name: 'Whiskey', qty: 1 }] } }));
  h = { ...h, ...A.handItem(h, 'x', 'i1') }; h = { ...h, ...A.moveStone(h, 'x', 1) }; h = { ...h, ...A.handToken(h, 'x', 'Whiskey') };
  assert.deepEqual([h.inventory.length, h.darkStone, smith(h).tokens, A.handItem(h, 'x', 'i2')], [1, 1, ['Whiskey'], null]);
  h = { ...h, ...A.dismiss(h, 'x') };
  assert.deepEqual([h.inventory.length, h.darkStone, h.sidebags.items[0].qty, h.allies], [2, 2, 1, []]);
});
test('end of an Adventure: XP for a success, and Allies hired for one Adventure are done', () => {
  let h = hired(mk({ gold: 5000 })); h = hired(h, { uid: 'b', kind: 'basic' }); h = hired(h, { uid: 'f', free: true }, 0); h = hired(h, { uid: 's', card: 'ashigaru' });
  const after = (success) => endAdventure(h, Math.random, success).patch.allies;
  assert.deepEqual(after(true).map((a) => [a.uid, a.xp, !!a.over]), [['x', 1, false], ['f', 1, true], ['s', 1, true]]);
  assert.equal(after(false)[0].xp, 0);
  assert.equal(A.keepPrice(after(true)[1], h), 300);
  assert.equal('allies' in endAdventure(mk()).patch, false);
});
test('a kill by an Ally is not Hero XP', () => {
  const { awards } = scoreBattle([{ id: 'g', count: 1, baseStats: { health: 1, xp: '20' }, figures: { 0: { wounds: 1, killer: 'ally:x' } } }]);
  assert.equal(awards.a, undefined);
});

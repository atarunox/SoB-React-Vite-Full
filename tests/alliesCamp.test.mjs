import test from 'node:test';
import assert from 'node:assert/strict';
import { ALLY_CARDS, ALLY_WEAPONS } from '../src/data/allies.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';
import { allyNumbers, hire, hireProblem, levelUp, mutate, wear } from '../src/utils/allies.js';
import { existsSync } from 'node:fs';

const hero = (heroClass, more = {}) => ({ id: 'h', heroClass, gold: 2000, ...more });
const get = (h, card, kind = 'advanced') => hire(h, { card, kind }, 0, [h], 'a').allies[0];
const NEW = ['footman', 'viking', 'trench_soldier', 'trench_mutant', 'raider', 'grenadier'];

test('the six scanned Allies have whole cards, pictures and weapons', () => {
  for (const id of NEW) {
    const c = ALLY_CARDS[id];
    assert.equal(c.upgrades.chart.length, 6); assert.equal(c.mutations.chart.length, 6);
    for (const p of [c.basic.image, c.advanced.image, c.upgrades.image, c.mutations.image]) assert.ok(existsSync('public' + p), p);
    for (const w of [c.advanced.weapon, ...(c.advanced.weapons || []), ...[...c.upgrades.chart, ...c.mutations.chart].map((x) => x.addWeapon)].filter(Boolean)) { assert.ok(ALLY_WEAPONS.some((x) => x.id === w), w); assert.ok(WEAPONS[w], w); }
  }
});
test('only the right Heroes hire them, up to the printed limit', () => {
  const v = hero('Viking - Raider'), t = hero('Trederran - Sergeant', { selectedFaction: { name: 'The Union' } });
  assert.match(hireProblem([v], 'footman', 'basic', { hero: v }), /Only for Conquistador/);
  assert.equal(hireProblem([t], 'raider', 'advanced', { hero: t }), '');
  assert.match(hireProblem([t], 'trench_mutant', 'basic', { hero: t }), /Royal Foundry/);
  let h = t; for (const id of ['a', 'b']) h = { ...h, ...hire(h, { card: 'raider', kind: 'basic' }, 200, [h], id) };
  assert.match(hireProblem([h], 'raider', 'basic', { hero: h }), /Limit 2/);
});
test('a Trench Soldier with two Mutations becomes a Trench Mutant', () => {
  const a = mutate(mutate(get(hero('Trederran - Sergeant'), 'trench_soldier'), 2), 4), n = allyNumbers(a);
  assert.equal(a.card, 'trench_mutant');
  assert.equal(n.stats.Combat, 5); assert.equal(n.health, 10); assert.equal(n.stats.Move, 'D8');
  assert.ok(!wear(a, { currentSanity: 0 }).dead);
});
test('weapons come and go with Mutations and Upgrades', () => {
  const t = hero('Trederran - Engineer'), r = get(t, 'raider');
  assert.deepEqual(allyNumbers(mutate(r, 1)).weapons, ['ally_raider_sabre']);
  assert.deepEqual(allyNumbers(mutate(r, 3)).weapons, ['ally_raider_sabre', 'ally_corrosive_darkness']);
  const f = levelUp({ ...get(hero('Conquistador'), 'footman'), xp: 1 }, 5);
  assert.deepEqual(allyNumbers(f).weapons, ['ally_iron_halberd', 'ally_harquebus']);
});

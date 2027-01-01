import test from 'node:test';
import assert from 'node:assert/strict';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { promptOf } from '../src/utils/encounterVote.js';
import { diceFor, givenDice, randomHero, randomPatch, rollPatch, weightIcons } from '../src/utils/encounterRolls.js';
import { runPlan, testPool } from '../src/utils/runPlan.js';
import { planCard } from '../src/utils/cardPlan.js';

const hero = (id, more = {}) => ({ id, name: id, heroClass: 'Outlaw', stats: { Agility: 3, Luck: 2, Spirit: 2, Lore: 2, Cunning: 2, Strength: 2 }, currentHealth: 12, maxHealth: 12, currentSanity: 10, maxSanity: 10, xp: 0, ...more });
const all = Object.values(ENCOUNTER_DECKS).flat(), card = (name) => all.find((c) => c.name === name);
const live = (c) => ({ active: true, mission: { tiles: [{}], encounters: [], pending: { drawId: 'd1', card: JSON.stringify(c), entry: { name: c.name } } } });
const noDice = { roll: () => { throw Error('rolled again'); }, peril: () => 3 };

test("the DM's Apply uses what each Hero rolled on their own phone", async () => {
  const c = card('A Spark of Danger'); let s = live(c);
  const prompt = promptOf(s);
  assert.deepEqual([prompt.who, testPool(hero('a'), prompt.spec).count, testPool(hero('a'), prompt.spec, 1).count], ['each', 3, 2]);
  for (const [id, dice] of [['a', [6, 1, 2]], ['b', [1, 6, 6]]]) s = { ...s, ...rollPatch(s, prompt, id, { dice, sides: 6, test: true }) };
  const r = await runPlan({ plan: planCard(c), heroes: [hero('a'), hero('b')], ui: noDice, given: givenDice(s, prompt) });
  assert.deepEqual(r.patches.map((p) => p.xp), [40, 40]);
});
test('a roll is kept once, can be taken back, and never lands on another encounter', () => {
  let s = live(card('A Spark of Danger')); const prompt = promptOf(s);
  s = { ...s, ...rollPatch(s, prompt, 'a', { dice: [1, 2, 3] }) };
  assert.throws(() => rollPatch(s, prompt, 'a', { dice: [6, 6, 6] }), /Already/);
  assert.deepEqual(rollPatch(s, prompt, 'a', { dice: [6, 2, 3] }, { dice: [1, 2, 3] }).encounterRolls.dice.a.dice, [6, 2, 3], 'a Grit re-roll');
  assert.deepEqual(rollPatch(s, prompt, 'a', null).encounterRolls.dice, {});
  const next = { ...s, mission: { ...s.mission, pending: { ...s.mission.pending, drawId: 'd2' } } };
  assert.deepEqual(diceFor(next, promptOf(next)), {});
  assert.throws(() => rollPatch(next, prompt, 'a', { dice: [1] }), /changed/);
});
test('the Random Hero is picked once, and a chosen Hero counts alone', () => {
  let s = live(card('A Spark of Danger')); const prompt = promptOf(s);
  s = { ...s, ...randomPatch(s, prompt, 'b') }; s = { ...s, ...randomPatch(s, prompt, 'a') };
  assert.equal(randomHero(s, prompt), 'b');
  for (const id of ['a', 'b']) s = { ...s, ...rollPatch(s, prompt, id, { dice: [6], test: true }) };
  assert.deepEqual(givenDice(s, prompt, 'b'), { b: [6] });
});
test('A Dark Rift asks for a die for each Weight icon', () => {
  const prompt = promptOf(live(card('A Dark Rift')));
  assert.deepEqual([prompt.spec, prompt.weigh], [null, true]);
  const h = hero('a', { gear: { 'Main Hand': { id: 'axe', name: 'Axe', weight: 2 }, 'Off Hand': { id: 'axe', name: 'Axe', weight: 2 } }, inventory: [{ id: 'map', name: 'Map', weight: 0 }, { id: 'rope', name: 'Rope', weight: 1 }] });
  assert.deepEqual(weightIcons(h), ['Axe', 'Axe', 'Rope']);
});

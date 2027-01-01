import test from 'node:test';
import assert from 'node:assert/strict';
import { dealt, hitWounds, protection, toArmor } from '../src/utils/tableHits.js';

const group = (stats = {}, more = {}) => { const s = { name: 'Brute', health: 10, defense: 3, xp: 20, xpEach: 5, abilities: [], ...stats }; return { id: 'g', name: 'Brute', count: 2, baseStats: s, modifiedStats: s, ...more }; };

test('Defense comes off each hit, and a Critical Hit skips it', () => {
  const p = protection(group());
  assert.deepEqual([{ damage: 7 }, { damage: 3 }, { damage: 5, crit: true }, { damage: 5, ignores: true }].map((h) => hitWounds(h, p).wounds), [4, 0, 5, 5]);
  assert.equal(toArmor([{ damage: 7 }, { damage: 5, crit: true }], p), 9);
  assert.equal(p.armor, null);
});
test('Tough, Endurance and Armor are read from the sheet and its Elite abilities', () => {
  const p = protection(group({ abilities: ['Endurance (3) – Cannot take more than 3 Wounds from any single Hit.', 'Tough – Immune to Critical Hits.'] }, { eliteAbilityList: [{ text: 'Thick Hide – Armor 5+' }] }));
  assert.deepEqual([p.tough, p.cap, p.armor], [true, 3, 5]);
  assert.equal(hitWounds({ damage: 5, crit: true }, p).wounds, 2);
  assert.equal(hitWounds({ damage: 12 }, p).wounds, 3);
});
test('the XP is what Fight results will pay: each Wound without overkill, and the kill', () => {
  const one = dealt(group(), 0, 4, 'kit');
  assert.deepEqual([one.woundXP, one.killXP], [20, 0]);
  const two = dealt(one.group, 0, 9, 'kit');
  assert.deepEqual([two.woundXP, two.killXP], [30, 20]);
  assert.deepEqual([two.group.figures[0].killer, dealt(group(), 0, 4, '').woundXP], ['kit', 0]);
});
test('a "*" Defense is never counted as 0', () => {
  const ghost = group({ defense: '*', abilities: ["Disbelief – This Enemy's Defense is equal to the Attacker's Cunning skill."] });
  const hound = group({ defense: '*', abilities: ["*Void Phasing – A Void Hound's Defense is equal to the current Initiative Level in the turn order."] });
  assert.deepEqual([protection(ghost).unknown, protection(ghost, { cunning: 3 }).defense], [true, 3]);
  assert.deepEqual([protection(hound, { cunning: 3, level: 2 }).unknown, protection(hound, { defense: 5 }).defense, protection(hound, { defense: 5 }).unknown], [true, 5, false]);
  assert.equal(protection(group()).star, null);
});

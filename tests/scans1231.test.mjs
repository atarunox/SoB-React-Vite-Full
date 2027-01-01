import test from 'node:test';
import assert from 'node:assert/strict';
import { depthChart } from '../src/data/charts/depthEvents.js';
import getSkillTree from '../src/data/getSkillTree.js';
import { SKILL_EFFECTS } from '../src/data/attackEffects.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { sheetStats } from '../src/utils/threatDraw.js';
import { eliteStats } from '../src/utils/eliteStats.js';
import { planCard } from '../src/utils/cardPlan.js';

test('the four new Settings and Worlds have their own Depth Events', () => {
  const at = (w, n) => depthChart(w)?.[n - 1].name;
  assert.deepEqual([at('Spanish Fort', 4), at('Norse Lands', 4), at('Valley of the Serpent Kings', 4), at('The Library', 4)], ['Crumbling Stonework', 'Falling Ice', 'Stinging Gorch Flies', 'Defensive Systems']);
  for (const w of ['Spanish Fort', 'Norse Lands', 'Valley of the Serpent Kings', 'The Library']) { assert.equal(depthChart(w).length, 6); for (const e of depthChart(w)) if (e.rules) assert.ok(planCard(e).steps.length + planCard(e).triggers.length, e.name); }
  assert.equal(at('Jargono', 4), 'Volley of Arrows');
});
test('the Jaguar Warrior has the printed 4 by 4 chart', () => {
  const tree = getSkillTree('Jaguar Warrior');
  assert.deepEqual(tree.map((r) => r.length), [4, 4, 4, 4]);
  assert.deepEqual([tree[0][0].name, tree[3][3].name], ['Overpower', 'Swooping Cuts']);
  for (const n of ['Jungle Hunter', 'Shield Swipe', 'Aztec Fury', 'Big Hunt']) assert.ok(SKILL_EFFECTS[n], n);
});
test('the Titan counts Heroes, and every Elite ability makes it bigger', () => {
  const s = sheetStats({ 'Caverns of Cynder': officialEnemies }, 'Caverns of Cynder', 'Thunderforged Titan', false, 4);
  assert.equal(s.health, 100);
  const g = { name: s.name, baseStats: s, modifiedStats: s, eliteAbilityList: s.eliteChart.slice(0, 2).map((text, i) => ({ roll: i + 1, text })) };
  assert.equal(eliteStats(g).stats.health, 120);
  assert.equal(eliteStats(g).stats.combat, 6);
});
test('Vikings and Conquistadors have their charts, with the class exceptions', () => {
  const at = (c, r, k) => getSkillTree(c)[r][k].bonus;
  for (const c of ['Viking - Raider', 'Viking - Jarl', 'Viking - Huscarl', 'Viking - Berserker', 'Conquistador - Explorer', 'Conquistador - El Capitan', 'Conquistador - Soldier', 'Conquistador - Duelist']) assert.deepEqual(getSkillTree(c).map((r) => r.length), [4, 4, 4, 4], c);
  assert.match(at('Viking - Huscarl', 2, 3), /3\+/); assert.match(at('Viking - Jarl', 2, 3), /4\+/);
  assert.match(at('Viking - Berserker', 3, 1), /4\+/); assert.match(at('Conquistador - Duelist', 3, 2), /4\+/);
});

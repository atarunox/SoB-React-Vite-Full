import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { libraryThreats } from '../src/data/enemies/libraryThreats.js';
import { buildThreatGroups, startThreat } from '../src/utils/threatGroups.js';
import { drawThreat, threatPool } from '../src/utils/threatDraw.js';
import { LIBRARY, NORSE } from '../src/utils/settingNames.js';

const sheets = Object.groupBy(officialEnemies, (e) => e.world || 'Mines');
const posse = (n, level = 1) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, name: 'H' + i, level, stats: {} }));
const only = (name, heroes) => buildThreatGroups(libraryThreats.find((c) => c.name === name), LIBRARY, sheets, posse(heroes));
const total = (d) => d.reduce((n, c) => n + c.copies, 0);

test('the pages hold 19 Library Threats, 5 Library Epics and 5 Norse Epics', () => {
  assert.equal(total(libraryThreats.filter((c) => c.level === null)), 19);
  assert.equal(total(libraryThreats.filter((c) => c.level === 'epic' && c.world === LIBRARY)), 5);
  assert.equal(total(libraryThreats.filter((c) => c.world === NORSE)), 5);
});
test('The Library no longer draws only Prometheon Defenders, and every card with a sheet can be drawn', () => {
  for (const heroes of [1, 2, 3, 4, 5, 6]) {
    const seen = new Set();
    for (let i = 0; i < 1500; i++) { const c = drawThreat(LIBRARY, 'medium', sheets, heroes, false); if (c) seen.add(c.name); }
    for (const c of threatPool(LIBRARY, 'medium').cards) assert.equal([...seen].some((n) => n === c.name), c.name !== 'Shadow Lurkers', `${heroes}: ${c.name}`);
  }
});
test('changes printed on the cards', () => {
  const base = (name, heroes) => only(name, heroes)[0].baseStats;
  const yeti = base('Nomadic Yeti', 3), bear = buildThreatGroups({ name: 'x', enemies: [{ heroes: 'all', name: 'Hell Bear', quantity: '1', sheet: 'Hell Bear' }] }, LIBRARY, sheets, posse(3))[0].baseStats;
  assert.deepEqual([yeti.combat, yeti.melee.toHit, yeti.initiative, yeti.ambush], [bear.combat + 2, '4+', bear.initiative + 1, true]);
  assert.equal(Number(base('Nomadic Yeti (Starved)', 3).health), Number(bear.health) - 3);
  const towers = [1, 3, 5].map((n) => base('Archive Towers', n));
  assert.deepEqual(towers.map((t) => [Number(t.health), Number(t.ranged.shots)]), [[6, 2], [12, 2], [12, 4]]);
  const frost = base('Frost Tentacles', 1); assert.deepEqual([Number(frost.health), Number(frost.combat)], [3, 4]); assert.ok(frost.keywords.includes('Frozen'));
  assert.equal(only('Damaged Archive Guardian', 1)[0].figures[0].wounds, 20);
  assert.deepEqual(only('Archive Collectors', 5).map((g) => g.name), ['Targa Librarian', 'Centurions', 'Archive Towers']);
  assert.ok(startThreat('Mines', 'epic', sheets, posse(4), { card: 'sinister_intelligence' }).groups.some((g) => g.name === 'Librarian Prime'));
});

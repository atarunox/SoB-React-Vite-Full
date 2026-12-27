import test from 'node:test';
import assert from 'node:assert/strict';
import cowboy from '../src/data/levelingCharts/cowboyLevelingChart.js';
import doc from '../src/data/levelingCharts/frontierdocLevelingChart.js';
import cowboyTree from '../src/data/skillTrees/skillTree_Cowboy.js';
import mines from '../src/data/lootDecks/mineLootDeck.js';
import { CLASSIC_HEROES } from '../src/data/classicHeroes.js';
import { levelParts, skillEffects } from '../src/utils/progression.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { sanitizeHero } from '../src/utils/sanitizeHero.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { expandLoot } from '../src/utils/drawRewards.js';

const count = (list, f) => list.reduce((n, x) => n + f(x), 0);
test('the Cowboy and Frontier Doc level charts give something for every numbered result', () => {
  for (const [name, chart] of Object.entries({ cowboy, doc })) for (let n = 2; n <= 12; n++) {
    const e = chart[n];
    assert.ok(e, `${name} ${n}`);
    if (e.bonus) assert.equal(levelParts(e).length, count([e.bonus, e.extra].filter(Boolean), (t) => t.split(' and ').length), `${name} ${n}`);
  }
  assert.deepEqual(levelParts(doc[7]), [{ mix: 'D6' }, { mix: 'D6' }]);
  assert.deepEqual(levelParts(doc[5])[1], { options: [{ stat: 'Sanity', amount: 'D8' }] });
});
test('the printed Cowboy Upgrades count their numbers, and conditional ones do not', () => {
  assert.deepEqual(cowboyTree.map((r) => r.length), [4, 4, 4, 4]);
  const by = (n) => skillEffects(cowboyTree.flat().find((s) => s.name === n));
  assert.deepEqual(by('Bar Fight Vet'), { Combat: 1, Strength: 1, Move: 1 });
  assert.deepEqual(by('The Deadlier the Better'), { Grit: 1, Strength: 1 });
  assert.deepEqual([by('Close Companion'), by('Wilderness Mastered')], [{}, {}]);
});
test('a bonus printed on the Hero sheet reaches the Attack', () => {
  const dmg = (heroClass, keywords) => {
    const h = sanitizeHero({ ...newHeroBase(CLASSIC_HEROES[heroClass]), heroClass, name: 'A', gear: {} });
    return getAttackOptions(h, { name: 'X', keywords, defense: 3, health: 5 }).find((o) => o.type === 'melee').parts[0].damage;
  };
  assert.deepEqual([dmg('Preacher', ['Undead']), dmg('Preacher', ['Beast']), dmg('Jargono Native', ['Beast']), dmg('Rancher', ['Undead'])], [1, 0, 1, 0]);
});
test('Loot cards keep their printed XP, also when they turn into an item', () => {
  assert.equal(mines.length, 12);
  assert.ok(mines.every((c) => c.xp === 20));
  const deck = { drawGear: () => ({ id: 'g', name: 'Rope' }), drawMineArtifact: () => ({ id: 'a', name: 'Bell' }), drawOtherWorldArtifact: () => ({ id: 'o', name: 'Orb' }) };
  const drawn = mines.map((c) => expandLoot(deck, c, 'Ann', 'Mines'));
  assert.ok(drawn.every((c) => c.lootXp === 20));
  assert.deepEqual(drawn.filter((c) => c._isExpanded).map((c) => c.name).sort(), ['Bell', 'Rope', 'Rope']);
  assert.equal(expandLoot(deck, mines.find((c) => c.name.startsWith("What's")), 'Ann', 'Jargono').name, 'Rope');
});

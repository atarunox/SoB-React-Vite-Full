import test from 'node:test';
import assert from 'node:assert/strict';
import { activateEnemies, changeFigure, changeMarker, figures, survivors } from '../src/utils/battle.mjs';
import { resolveActivationMarkers } from '../src/utils/statusMarkers.js';
import { resolveFullEnemyAttack } from '../src/utils/combatResolution.js';

const group = { id:'a', count:3, baseStats:{ health:8, abilities:['Regeneration (2)'] } };
test('overkill stays on the target and regeneration skips defeated figures', async () => {
  const wounded = changeFigure(changeFigure(group, 1, 10), 2, 3);
  assert.deepEqual(survivors(wounded).map(f => f.index), [0,2]);
  const result = await activateEnemies(wounded);
  assert.deepEqual(figures(result.group).map(f => f.hp), [8,0,7]);
  assert.deepEqual(figures(group).map(f => f.hp), [8,8,8]);
  assert.equal(figures(changeFigure(wounded, 1, -1))[1].hp, 1);
});
test('poison and burning hurt their own figure, and bleeding does no Wounds each turn', async () => {
  let g = changeMarker(group, 0, 'bleeding', 1);
  g = changeMarker(g, 0, 'poison', 3);
  g = changeMarker(g, 2, 'fire', 2);
  const rolls = [[2,3,6]];
  const result = await activateEnemies(g, () => rolls.shift());
  const list = figures(result.group);
  assert.deepEqual(list.map(f => f.hp), [7,8,6]);
  assert.deepEqual([list[0].markers.poison, list[0].markers.bleeding, list[2].markers.fire], [2,1,1]);
});
test('markers on a Hero follow the official token reference', async () => {
  const run = async (markers, dice) => {
    let hero = { stats:{ Strength:3 }, markers };
    const asked = [];
    const r = await resolveActivationMarkers({ hero, heroId:'h', updateHero:(_, f) => { hero = f(hero); }, ui:{ roll: async (n) => { asked.push(n); return dice.shift(); } } });
    return [r.wounds, hero.markers, asked];
  };
  assert.deepEqual(await run({ potentPoison:3 }, [[3,4,6]]), [3, { potentPoison:2 }, [3]]);
  assert.deepEqual(await run({ web:2 }, [[5,1,2]]), [0, { web:1 }, [3]]);
  assert.deepEqual(await run({ snare:1 }, [[1,2,5]]), [0, { snare:0 }, [3]]);
  assert.deepEqual(await run({ stunned:3 }, [[4]]), [0, { stunned:2 }, [1]]);
  assert.deepEqual(await run({ noise:2 }, [[5]]), [0, { noise:0 }, [1]]);
  assert.deepEqual(await run({ voidVenom:1, bleeding:2 }, []), [0, { voidVenom:1, bleeding:2 }, []]);
});
test('Brutal Death Blow doubles only unblocked qualifying D8 hits', async () => {
  const rolls = [[8, [[4,6,8]]], [6, [[1,2,5]]], [8, [[3,4]]]];
  const result = await resolveFullEnemyAttack({
    hero:{ currentHealth:20, defense:'4+' },
    attack:{ combat:3, die:8, toHit:'4+', damage:'D8', doubleOn:6 },
    ui:{ roll(n, sides) {
      const [expected, [dice]] = rolls.shift();
      assert.equal(sides, expected);
      assert.equal(n, dice.length);
      return dice;
    }},
  });
  assert.equal(result.physicalWounds,11);
});

import { scoreBattle, victory, attackProfile } from '../src/utils/battle.mjs';
import { normalizeEnemyData } from '../src/utils/enemyUtils.js';
import { hexcrawlEnemies } from '../src/data/enemyCards/hexcrawlEnemies.js';

test('XP splits real damage between attackers and excludes overkill', () => {
  const enemy = { count:1, baseStats:{ health:5, xp:'10+5' } };
  const partial = changeFigure(enemy, 0, 3, undefined, 'a');
  assert.equal(victory([partial]), false);
  const killed = changeFigure(partial, 0, 12, undefined, 'b');
  assert.equal(victory([killed]), true);
  const { awards } = scoreBattle([killed]);
  assert.deepEqual(awards.a, {killXP:0, woundXP:15, bonusLoot:0});
  assert.deepEqual(awards.b, {killXP:10, woundXP:10, bonusLoot:0});
});
test('Prospector awards numeric kill XP and one bonus card on either difficulty', () => {
  const raw = hexcrawlEnemies.find(e => e.name === 'Prospector');
  for (const brutal of [true,false]) {
    const baseStats = normalizeEnemyData(raw,brutal);
    const defeated = changeFigure({count:1,baseStats},0,99,undefined,'hero');
    assert.deepEqual(scoreBattle([defeated]).awards.hero, {killXP:brutal?60:30,woundXP:0,bonusLoot:1});
  }
});
test('ranged ability overrides use the matching weapon variant', () => {
  const raw = hexcrawlEnemies.find(e => e.abilities.some(a => a.startsWith('Hunting Rifle')));
  const normal = attackProfile(normalizeEnemyData(raw,false),'ranged');
  const brutal = attackProfile(normalizeEnemyData(raw,true),'ranged');
  assert.equal(normal.shots,1);
  assert.equal(normal.damage,6);
  assert.deepEqual(brutal,{toHit:'3+', damage:8, shots:2});
});
test('Grave Shovels prevents defense rerolls and armor', async () => {
  const rolls = [[6],[1]];
  const result = await resolveFullEnemyAttack({
    hero: {currentHealth:10, currentGrit:2, defense:'4+', armor:'3+'},
    attack: { type:'melee', combat:1, toHit:'3+', damage:6, abilities:['Grave Shovels: Ignore Armor'] },
    ui: { roll: () => rolls.shift(), promptChoice: () => assert.fail('Unexpected reroll') },
  });
  assert.equal(result.physicalWounds,6);
});

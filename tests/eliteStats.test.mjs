import test from 'node:test';
import assert from 'node:assert/strict';
import { eliteBoost, eliteStats, liveStats } from '../src/utils/eliteStats.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { fortressEnemies } from '../src/data/enemyCards/fortressEnemies.js';
import { sheetStats } from '../src/utils/threatDraw.js';
import { enemyMax, scoreBattle, changeFigure } from '../src/utils/battle.mjs';
import { addTrait, removeTrait } from '../src/utils/enemyTraitCards.js';
import { buildTurnOrder } from '../src/utils/turnOrder.js';

const ENEMY_CARDS = { Mines: officialEnemies, Fortress: fortressEnemies };
const boost = (t, n = '') => eliteBoost(t, n).stats;
const base = { name: 'Sand Crabs', health: 6, combat: 2, defense: 3, initiative: 4, move: 5, damage: 2, melee: { toHit: '4+', damage: 2 }, xp: '10', xpEach: '5', heroes: 4, abilities: [] };
const group = (...elites) => ({ id: 'g', name: 'Sand Crabs', count: 2, baseStats: { ...base }, modifiedStats: { ...base }, eliteAbilityList: elites.map((text, i) => ({ roll: i + 1, text })) });

test('plain boosts are read off the ability', () => {
  assert.deepEqual(boost('Lightning Speed – +2 Move, +2 Initiative, and +1 Combat'), { move: 2, initiative: 2, combat: 1 });
  assert.deepEqual(boost('Scars of the Hunt – +5 Health per Hero and +1 Combat.'), { perHero: 5, combat: 1 });
  assert.deepEqual(boost('Hissing Heads – Hell Vermin Melee To Hit is now 3+.', 'Hell Vermin'), { set: { meleeToHit: '3+' } });
  assert.deepEqual(boost('Jagged Claws – Hell Bear Combat Hits are +2 Damage and ignore Armor.', 'Hell Bear'), { meleeDamage: 2 });
  assert.deepEqual(boost('Screech – +1 Initiative and gains Fear (1) - Any Hero starting adjacent takes 1 Horror Hit.'), { initiative: 1 });
});
test('conditions, other Enemies and single weapons are left to the DM', () => {
  for (const t of ['Bounce Bullets – +1 Defense against Gun Hits.', 'Clattering Swarm – Gains +1 Damage and +1 Move if more than 2 Sand Crabs on board.',
    'Dark Arts – +2 Health and +1 Combat for each Darkness card that Remains in Play.', 'Massive Helmet – All other Enemies are +2 Health.',
    'Spirit Hunters – Ghost Warriors gain an extra +1 Combat and +1 Damage against Heroes with Spirit 3 or higher.', 'Multi-Laser – The Defense Laser is +2 Shots.']) {
    assert.deepEqual(eliteBoost(t, 'Ghost Warriors'), { stats: {}, left: true }, t);
  }
  assert.deepEqual(eliteBoost('Death Soldier – +8 Health and +1 Shot with the Daimyo Pistol.'), { stats: { health: 8 }, left: true });
});
test('the Fight uses the boosts, a repeat adds up, and taking one off undoes it', () => {
  const shell = 'Crusty Shells – +3 Health (may be increased multiple times)';
  const g = group(shell, shell, 'Rage – +2 Combat and +1 Initiative');
  assert.equal(enemyMax(g), 12);
  assert.equal(liveStats(g).combat, 4);
  assert.equal(buildTurnOrder([], [g], {}, 1)[0].initiative, 5);
  assert.equal(enemyMax({ ...g, eliteAbilityList: g.eliteAbilityList.slice(1) }), 9);
  assert.equal(g.modifiedStats.health, 6);
  assert.equal(enemyMax({ ...g, healthOverride: 20 }), 20);
  assert.equal(eliteStats(g).done.length, 3);
});
test('each Elite ability is worth 5 XP more for a kill', () => {
  let g = group('Rage – +2 Combat', 'Swift – +2 Initiative');
  g = changeFigure(g, 0, 99, undefined, 'h1');
  assert.equal(scoreBattle([g]).awards.h1.killXP, 20);
});
test('Trait cards still go on and come off cleanly', () => {
  const g = group('Rage – +2 Combat'), card = { name: 'Big', text: 'Big - It is big.', stats: { health: 4 } };
  const on = addTrait(g, card);
  assert.equal(liveStats(on).health, 10); assert.equal(liveStats(on).combat, 4);
  assert.equal(liveStats(removeTrait(on, 'Big')).health, 6);
});
test('every printed chart gives sane numbers', () => {
  let n = 0;
  for (const [world, deck] of Object.entries(ENEMY_CARDS)) for (const card of deck) for (const brutal of [false, true]) {
    const s = sheetStats(ENEMY_CARDS, world, card.name, brutal, 4);
    if (!s) continue;
    for (const text of s.eliteChart || []) {
      const out = eliteStats({ name: s.name, baseStats: s, modifiedStats: s, eliteAbilityList: [{ roll: 1, text }] });
      for (const k of ['health', 'defense', 'initiative', 'move']) if (Number.isFinite(Number(s[k])) && s[k] !== '' && s[k] != null) assert.ok(Number(out.stats[k]) >= Number(s[k]) - 2, `${s.name}: ${text}`);
      if (out.done.length) n++;
    }
  }
  assert.ok(n > 700, String(n));
});

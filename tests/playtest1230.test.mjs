import test from 'node:test';
import assert from 'node:assert/strict';
import { fillPools } from '../src/utils/sanitizeHero.js';
import { fillForAdventure, heroPool } from '../src/utils/heroPools.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { ruleLines } from '../src/utils/ruleText.js';
import { splitStrikes } from '../src/utils/positions.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { RULES_BY_NAME } from '../src/data/encounters/encounterRules.js';

test('a new Hero is saved at full Health and Sanity, not blank', () => {
  assert.deepEqual(fillPools({ health: 10, sanity: 12 }), { health: 10, sanity: 12, maxHealth: 10, currentHealth: 10, maxSanity: 12, currentSanity: 12 });
  const hurt = { health: 10, sanity: 12, maxHealth: 14, currentHealth: 0, maxSanity: 12, currentSanity: 3 };
  assert.equal(fillPools(hurt), hurt, 'a saved Hero is left alone, even at 0');
});

test('the Preacher wears the Holy Book, and it gives Faith', () => {
  const { gear, inventory } = grantStartingGear({ heroClass: 'Preacher' });
  assert.deepEqual([gear.Book?.name, inventory.length], ['Holy Book', 0]);
  assert.equal(heroPool({ heroClass: 'Preacher', gear }).max, 3);
  assert.equal(heroPool({ heroClass: 'Preacher', gear: {} }).max, 2);
});

test('the Gunslinger has six Dead Eye Shots, loaded again each Adventure', () => {
  const pool = heroPool({ heroClass: 'Gunslinger', currentDeadEye: 2 });
  assert.deepEqual([pool.value, pool.max, pool.refills], [2, 6, false]);
  assert.deepEqual(fillForAdventure({ heroClass: 'Gunslinger', currentDeadEye: 2 }), { currentDeadEye: 6 });
  assert.deepEqual(fillForAdventure({ heroClass: 'Gambler' }), {});
});

test('every Encounter card has something for the DM to read', () => {
  const blank = Object.values(ENCOUNTER_DECKS).flat().filter((c) => !c.effect && !c.effects?.length && !c.test && !c.rollTable
    && !(c.choices || []).some((o) => o.label) && !ruleLines(c.rules).length && !RULES_BY_NAME[c.name]);
  assert.deepEqual(blank.map((c) => c.name), []);
  assert.deepEqual(ruleLines(['A.', { plain: 'B.', when: { hero: 'fail' } }, { action: 'Take it', text: 'Draw.' }]), ['A.', 'If failed: B.', 'Take it: Draw.']);
});

test('Enemies split evenly between standing Heroes', () => {
  const group = { id: 'g', name: 'Stranglers', count: 5, baseStats: { health: 3 } };
  const heroes = [{ id: 'a', currentHealth: 5 }, { id: 'b', currentHealth: 5 }, { id: 'c', currentHealth: 0 }];
  const split = splitStrikes({}, group, heroes, heroes[1]);
  assert.deepEqual([split.b?.length, split.a?.length, split.c], [3, 2, undefined]);
});

test('Elemental Blast is a Ranged Attack paid with Mana, and each Hit counts as D3', async () => {
  const { getAttackOptions } = await import('../src/utils/attackOptions.js');
  const { equippedAttack, unavailable } = await import('../src/utils/equippedAttack.js');
  const hero = { id: 'a', heroClass: 'Sorcerer', level: 1, currentHealth: 10, currentSanity: 14, currentGrit: 0, stats: { Combat: 2, 'Ranged To-Hit': '4+', 'Melee To-Hit': '5+' }, gear: {} };
  const blast = getAttackOptions(hero).find((o) => o.id === 'spell:elemental_blast');
  assert.deepEqual([blast.parts[0].dice, blast.parts[0].range, blast.cost], [1, 8, { mana: 2 }]);
  assert.equal(unavailable(blast, hero, []), undefined);
  assert.match(unavailable(blast, { ...hero, currentMana: 1 }, []), /2 Mana/);
  let patch = {};
  const roll = async (n, sides) => Array(n).fill(sides === 3 ? 3 : 5);
  const out = await equippedAttack({ option: blast, picks: {}, scopes: { turn: 't', fight: 'f', adventure: 'a' }, hero, enemy: { defense: 2 }, ui: { roll }, heroId: 'a', updateHero: (_, p) => { patch = p; }, rollOnly: true });
  assert.deepEqual([out.hits.length, patch.currentMana], [3, 2]);
  assert.equal(getAttackOptions({ ...hero, heroClass: 'Geisha' }).some((o) => /blast/.test(o.id)), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFullEnemyAttack } from '../src/utils/combatResolution.js';
import { activateEnemies } from '../src/utils/battle.mjs';
import { activationHorror } from '../src/utils/enemyMechanics.js';
import { pendingReinforcements, addReinforcements } from '../src/utils/reinforcements.js';

const hero = { id: 'h', maxHealth: 20, currentHealth: 20, maxSanity: 20, currentSanity: 20, currentCorruption: 0, maxCorruption: 5, currentGrit: 0 };
const base = { Defense: '4+', Willpower: '4+' };
// Rolls are used in order. Running out, or leaving some over, fails the test.
async function attack(abilities, rolls, { stats = base, ...over } = {}) {
  const queue = [...rolls], writes = [];
  const result = await resolveFullEnemyAttack({
    ui: { roll: async (n) => { const next = queue.shift(); assert.ok(next, 'unexpected roll'); assert.equal(next.length, n); return next; }, toast: () => {}, promptChoice: async () => 0 },
    hero: { ...hero }, heroId: 'h', getStat: (_, k) => stats[k], updateHero: (_, p) => writes.push(p),
    attack: { type: 'melee', combat: 1, toHit: '4+', damage: 2, abilities, name: 'Test', ...over },
  });
  assert.equal(queue.length, 0, 'rolls left over');
  return { ...result, writes, text: result.log.join('\n') };
}

test('a plain hit still allows Defense', async () => {
  assert.equal((await attack([], [[4], [4]])).physicalWounds, 0);
  assert.equal((await attack([], [[4], [3]])).physicalWounds, 2);
});
test('a roll that ignores Defense skips the save for that hit only', async () => {
  const r = await attack(['Rend – To Hit rolls of 6 ignore Defense.'], [[6, 4], [5]], { combat: 2 });
  assert.equal(r.physicalWounds, 2);
});
test('hits that always ignore Armor roll no Armor', async () => {
  const r = await attack(["Slashing Claws – This Enemy's Combat Hits ignore Armor."], [[4], [1]], { stats: { ...base, Armor: '2+' } });
  assert.equal(r.physicalWounds, 2);
  const ranged = await attack(["Slashing Claws – This Enemy's Combat Hits ignore Armor."], [[4], [1], [2, 1]], { type: 'ranged', stats: { ...base, Armor: '2+' } });
  assert.equal(ranged.physicalWounds, 1);
});
test('a poison marker needs a hit that wounds', async () => {
  const card = ['Bog Venom – A hero that takes 1 or more Wounds from a BogBat Combat Hit also gains a Poison marker'];
  assert.equal((await attack(card, [[4], [5]])).writes.length, 0);
  assert.deepEqual((await attack(card, [[4], [1]])).writes, [{ markers: { poison: 1 } }]);
});
test('damage printed as dice is rolled for each hit', async () => {
  assert.equal((await attack([], [[4], [1], [3], [5]], { damage: '2D6' })).physicalWounds, 8);
});
test('corruption from an attack allows Willpower and writes the real field', async () => {
  const r = await attack(['Taint – To Hit rolls of 6 also cause 1 Corruption Hit.'], [[6], [5], [1]]);
  assert.deepEqual(r.writes, [{ currentCorruption: 1 }]);
});

const group = (over = {}) => ({ id: 'g', name: 'Test', count: 1, baseStats: { health: 10, abilities: [] }, ...over });
test('dice healing is rolled per wounded figure', async () => {
  const g = group({ baseStats: { health: 10, abilities: ['Unstoppable – Regeneration (D6) - At the start of each turn, this Enemy Heals D6 Wounds.'] }, figures: { 0: { wounds: 7 } } });
  const { group: next } = await activateEnemies(g, async () => [4]);
  assert.equal(next.figures[0].wounds, 3);
});
test('an Elite upgrade replaces the printed Fear', () => {
  const fear = 'Fear (1) – A Hero starting their Activation adjacent automatically takes 1 Horror Hit.';
  const up = (text) => activationHorror(group({ baseStats: { health: 5, abilities: [fear] }, eliteAbilityList: [{ roll: 1, text }] })).map((h) => [h.hits, h.range]);
  assert.deepEqual(up('Rotten Evil – All Hungry Dead are now Fear (2).'), [[2, 'adjacent']]);
  assert.deepEqual(up('Sinister Masks – Dread Inquisitor Fear (1) is replaced with Terror (1).'), [[1, 'tile']]);
  assert.deepEqual(up('Headless Horseman – +4 Health; Fear increases to (5).'), [[5, 'adjacent']]);
  assert.deepEqual(up('Blind Terror – +1 Combat'), [[1, 'adjacent']]);
});
test('Fear and Terror on one card both count', () => {
  const list = activationHorror(group({ baseStats: { health: 5, abilities: ['Fear (1) – A Hero starting their Activation adjacent takes 1 Horror Hit.', 'Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.'] } }));
  assert.deepEqual(list.map((h) => h.hits), [1, 2]);
});

const eggs = group({ id: 'e', name: 'Egg Sacks', count: 3, baseStats: { health: 5, abilities: ['Spawn – At the end of each turn, roll 2 dice for the Egg Sack. For each roll of 4+, place 1 new Void Spider adjacent to it.'] } });
test('reinforcements are asked for once a round, then join a matching group', () => {
  const field = { fightId: 'f', groups: [eggs], turn: { round: 1 } };
  assert.equal(pendingReinforcements(field).length, 0);
  field.turn.round = 2;
  const [owed] = pendingReinforcements(field);
  assert.equal(owed.dice, 6);
  assert.equal(pendingReinforcements({ ...field, turn: { round: 2, resolved: { [owed.key]: true } } }).length, 0);
  const spiders = group({ id: 's', name: 'Void Spiders', count: 2 });
  assert.equal(addReinforcements([eggs, spiders], eggs, 'Void Spider', 2, {}, 4)[1].count, 4);
  assert.equal(addReinforcements([eggs], eggs, 'Void Spider', 2, {}, 4), null);
});

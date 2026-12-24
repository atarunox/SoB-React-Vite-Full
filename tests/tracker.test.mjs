import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER, TRACK, saveWithHistory, historyFor } from '../src/utils/saveHistory.mjs';
import { filterHexWorlds } from '../src/utils/hexContent.js';
import { resolveDefensePerHitThenArmorPerWound as physical,
  resolveWillpowerPerHitThenSpiritArmorPerWound as horror,
  resolveCorruptionHits as corruption } from '../src/utils/combatResolution.js';

function memory() {
  const store = new Map();
  return { getItem: k => store.get(k) ?? null, setItem: (k,v) => store.set(k,v) };
}
const hero = { id: 'a', currentHealth: 8, currentSanity: 4, currentCorruption: 1 };
test('a deletion checkpoint survives subsequent rapid edits', () => {
  const db = memory();
  const other = { id: 'b' };
  for (const list of [[hero], [hero, other], [other], [{ ...other, xp: 10 }], [{ ...other, xp: 20 }]]) {
    saveWithHistory(ROSTER, list, db);
  }
  assert.ok(historyFor(ROSTER, db).some(h => h.value.length === 2));
});
test('deleting the last hero retains the previous roster, even after repeated empty saves', () => {
  const db = memory();
  for (const list of [[hero], [], []]) saveWithHistory(ROSTER, list, db);
  assert.deepEqual(historyFor(ROSTER, db).map(h => h.value), [[hero]]);
});
test('invalid data never replaces a valid save', () => {
  const db = memory();
  saveWithHistory(ROSTER, [hero], db);
  assert.throws(() => saveWithHistory(ROSTER, [{}], db));
  assert.deepEqual(JSON.parse(db.getItem(ROSTER)), [hero]);
});
test('adventure history is bounded and identical saves do not rotate it', () => {
  const db = memory();
  for (const turn of [1,2,3,4,5,5]) saveWithHistory(TRACK, { turn, depth: 1, darkness: 11 }, db);
  assert.equal(historyFor(TRACK, db)[0].value.turn, 4);
  assert.ok(historyFor(TRACK, db).length <= 3);
});
test('history quota failure preserves the newest primary save', () => {
  const db = memory();
  saveWithHistory(ROSTER, [hero], db);
  const set = db.setItem;
  db.setItem = (k,v) => { if (k !== ROSTER) throw Error('quota'); set(k,v); };
  assert.throws(() => saveWithHistory(ROSTER, [], db), /quota/);
  assert.equal(db.getItem(ROSTER), '[]');
});
test('world toggle is reversible without mutating the deck', () => {
  const cards = [{ name: 'Mines' }, { name: 'Hexcrawl' }];
  assert.deepEqual(filterHexWorlds(cards, false), [cards[0]]);
  assert.equal(filterHexWorlds(cards, true).length, 2);
});
function fight(...rolls) {
  return { hero, heroId: hero.id, hits: 2, woundsPerHit: 3,
    ui: { roll(n) { const dice = rolls.shift(); assert.equal(dice.length, n); return dice; } },
    getStat: (_, key) => ({ Defense: '4+', Armor: '5+', Willpower: '5+', 'Spirit Armor': '6+' })[key] };
}
test('Defense per hit then Armor per wound', async () => {
  assert.equal((await physical(fight([3,4],[2,5,6]))).wounds, 1);
});
test('physical damage stops at zero health', async () => {
  assert.equal((await physical({ ...fight([1,2],[1,1,1,1,1,1]), hero: {currentHealth: 2} })).wounds, 2);
});
test('horror uses Spirit Armor and caps damage at remaining sanity', async () => {
  assert.equal((await horror(fight([1,5],[1,6,3]))).wounds, 2);
  assert.equal((await horror({ ...fight([1,5],[1,6,3]), hero: {currentSanity: 0} })).wounds, 0);
});
test('corruption uses Willpower and writes currentCorruption', async () => {
  const writes = [];
  await corruption({ ...fight([4,5]), updateHero: (...args) => writes.push(args) });
  assert.deepEqual(writes, [['a', { currentCorruption: 2 }]]);
});

test('D8 enemy hits use D6 hero saves and include horror damage', async () => {
  const { resolveFullEnemyAttack } = await import('../src/utils/combatResolution.js');
  const rolls = [[8,7,6,1], [1,4], [2,2], [1], [6]];
  const sides = [];
  const options = fight(...rolls);
  const roll = options.ui.roll;
  options.ui.roll = (n, die) => { sides.push(die); return roll(n); };
  const result = await resolveFullEnemyAttack({
    ...options, count: 2, attack: { die: 8, combat: 2, toHit: '7+', damage: 2 },
    horror: { hits: 1 },
  });
  assert.deepEqual(sides, [8,6,6,6,6]);
  assert.equal(result.physicalWounds, 2);
  assert.equal(result.sanityWounds, 0);
});
test('split healing spends the full usable roll and respects both caps', async () => {
  const { resolvePostCombatHealing } = await import('../src/utils/combatResolution.js');
  const writes = [];
  await resolvePostCombatHealing({
    hero: { ...hero, maxHealth: 9, maxSanity: 6 }, heroId: hero.id,
    ui: { roll: () => [3], promptChoice: (_, choices) => {
      assert.equal(choices.length, 1);
      return 0;
    } },
    updateHero: (_, patch) => writes.push(patch),
  });
  assert.deepEqual(writes, [{currentHealth: 9, currentSanity: 6}]);
});
test('critical hits bypass defense unless the enemy is Tough', async () => {
  const { resolveHeroAttack } = await import('../src/utils/combatResolution.js');
  for (const [abilities, expected] of [[[], 5], [['Tough'], 2]]) {
    const result = await resolveHeroAttack({
      ...fight([6],[5]), weapon: {type: 'melee', toHit: '4+'},
      dicePool: 1, enemy: { defense: 3, abilities },
    });
    assert.equal(result.totalWounds, expected);
  }
});

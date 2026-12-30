import test from 'node:test';
import assert from 'node:assert/strict';
import { fortressEnemies } from '../src/data/enemyCards/fortressEnemies.js';
import { FORTRESS_ARTIFACTS } from '../src/data/items/fortressArtifacts.js';
import { ENCOUNTER_DECKS, advancedEncounter } from '../src/data/encounters/index.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { WORLD_CARDS, drawableWorlds } from '../src/data/worldCards.js';
import { copiesOf } from '../src/data/items/itemCopies.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { fatesFor } from '../src/data/charts/henchmanChart.js';
import { missionById, missionWorld } from '../src/data/missions.js';
import { missionThreat } from '../src/utils/adventureModes.js';
import { activationHorror, groupMechanics } from '../src/utils/enemyMechanics.js';
import { normalizeEnemyData } from '../src/utils/enemyUtils.js';
import { buildTurnOrder } from '../src/utils/turnOrder.js';
import { expandLoot } from '../src/utils/drawRewards.js';
import { startThreat } from '../src/utils/threatGroups.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
const ENEMY_CARDS = { any: officialEnemies };
import { planCard } from '../src/utils/cardPlan.js';
import { tileMarks, pieceOf } from '../src/utils/tileCards.js';

const F = 'Forbidden Fortress', n = (cards) => cards.reduce((a, c) => a + (c.copies || 1), 0);
const foe = (name, brutal = false) => ({ id: name, name, count: 1, baseStats: normalizeEnemyData(fortressEnemies.find((e) => e.name === name), brutal, 4) });

test('Fortress decks hold what was scanned', () => {
  assert.deepEqual([n(MAP_DECKS[F]), MAP_DECKS[F].length, n(ENCOUNTER_DECKS[F])], [40, 30, 107]);
  assert.equal(FORTRESS_ARTIFACTS.reduce((a, i) => a + copiesOf(i, 'OW'), 0), 88);
  for (const c of MAP_DECKS[F]) if (c.advancedEncounter) assert.ok(advancedEncounter(c.advancedEncounter.name, ENCOUNTER_DECKS[F]), c.name);
  for (const i of FORTRESS_ARTIFACTS) assert.ok(cardPicture(i.id), i.id);
});

test('every Fortress Encounter has something to do or to read', () => {
  for (const c of ENCOUNTER_DECKS[F]) for (let i = 0; i < (c.choices?.length || 1); i++) {
    const p = planCard(c, { choice: c.choices ? i : null });
    assert.ok(p.steps.length + p.triggers.length, c.name);
  }
  const plan = planCard(ENCOUNTER_DECKS[F].find((c) => c.name === 'Dark Reflection'));
  assert.deepEqual(plan.steps.at(-1).times, { of: 'sanityLost', per: 2 });
});

test('the Fortress is a place to start and one of the World cards', () => {
  assert.ok(WORLD_CARDS.some((w) => w.name === F));
  assert.ok(drawableWorlds().some((w) => w.name === F) && !drawableWorlds().some((w) => w.name === 'Hexcrawl'));
  assert.equal(missionWorld(missionById('riders_of_the_storm')), F);
  assert.equal(missionWorld(missionById('if_it_bleeds')), null);
});

test('Fortress Loot: Gear is Gear, an Artifact is a Fortress Artifact', () => {
  const asked = [], deck = { drawGear: () => ({ id: 'g', name: 'G' }), drawMineArtifact: () => { throw Error('Mine'); }, drawOtherWorldArtifact: (t) => (asked.push(t), { id: 'a', name: 'A' }) };
  assert.equal(expandLoot(deck, { name: 'Gear', effect: 'Draw a Gear card' }, 'x', F)._isExpanded ? 'ok' : 'plain', 'ok');
  expandLoot(deck, { name: 'Artifact', effect: 'Draw an Artifact card' }, 'x', F);
  assert.deepEqual(asked.filter((t) => t !== F), []);
});

test('sheets: Horror, Tough and Initiative come out as printed', () => {
  assert.deepEqual(activationHorror(foe('Shadow Wraith')).map((h) => [h.hits, h.range]), [[1, 'tile'], [4, 'adjacent']]);
  assert.deepEqual(activationHorror(foe('Oni Warlord')).map((h) => h.hits), [1, 'D6']);
  assert.deepEqual(groupMechanics(foe('Komuso Summoners', true)).horror.map((h) => [h.hits, h.range, h.when]), [[3, 'tile', 'enemyStart'], [3, 'adjacent', 'enemyStart']]);
  assert.equal(groupMechanics(foe('Onmorake')).regeneration, null);
  const order = (g, level) => buildTurnOrder([{ id: 'h', name: 'H', level, currentHealth: 5, currentSanity: 5, stats: { Initiative: 4 } }], [g], {}, 1).find((e) => e.type === 'enemy').initiative;
  assert.deepEqual([order(foe('Temple Dogs'), 1), order(foe('Temple Dogs'), 6)], [1, 6]);
  const one = order(foe('Sho-Riu, the Dragon King'), 3), two = order(foe('Sho-Riu, the Dragon King', true), 3);
  assert.ok(one >= 3 && one <= 6 && two >= 6 && two <= 12);
});

test('villains, Common Enemies and the new Missions', () => {
  const at = (card, level, die) => missionThreat({ card }, level, () => (die - 1) / 6);
  assert.equal(at('showdown_the_red_ronin', 'epic', 1).pool.cards[0].enemies[0].name, 'The Red Ronin');
  assert.equal(at('showdown_the_nobu_taskmaster', 'low', 3).pool, undefined);
  const posse = Array.from({ length: 4 }, (_, i) => ({ id: 'h' + i, name: 'H' + i, level: 1 }));
  for (const card of ['showdown_the_undead_daimyo', 'takobake_assault', 'overthrow', 'starving_dead', 'fury_and_flame']) {
    const t = startThreat(F, 'epic', ENEMY_CARDS, posse, { card });
    assert.ok(t.groups[0].baseStats.health > 0, card);
  }
  const hunted = startThreat('Mines', 'low', ENEMY_CARDS, posse, { card: 'forge_of_vengeance' });
  assert.match(hunted.groups[0].name, /Deathbringers/);
});

test('an Ashigaru has his own fates, and the Broken T-Junction turns three ways', () => {
  assert.match(fatesFor(true)[61].rules[0], /Spectral Horde/);
  assert.match(fatesFor(false)[61].rules[0], /Void Spiders/);
  const row = { key: 'jargono_broken_t_junction_passage', world: 'Jargono' };
  assert.equal(new Set([0, 1, 2, 3].map((t) => pieceOf(row, t).id)).size, 3);
  assert.equal(tileMarks({ mission: { tiles: [] } }, 1).length, 0);
});

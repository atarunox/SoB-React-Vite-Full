import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, missionById, missionWorld } from '../src/data/missions.js';
import { STARTS } from '../src/data/maps/startTiles.js';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { startMap, startOf } from '../src/utils/startMap.js';
import { explorePatch, placeOf } from '../src/utils/positions.js';
import { layoutTiles, newTileFit } from '../src/utils/tileLayout.js';
import { drawCard, newMission, progress } from '../src/utils/mission.mjs';
import { drawnTiles, knownRow, knownWays, layoutFrom, leaveMine } from '../src/utils/overland.js';
import { holdDue, turnSeen } from '../src/utils/holdDue.js';
import { holdBack } from '../src/utils/holdBack.js';

const posse = ['a', 'b'].map((id) => ({ id, name: id, currentHealth: 9, maxHealth: 9 }));
const begin = (m, world, mine) => { const { tiles, places } = startMap(m, world, posse, mine); return { active: true, trackLength: 16, depth: 0, darkness: 16, turn: 1, lastRoll: null, mission: newMission({ goal: 'tiles', target: 3, card: m?.id, tiles, mine, saved: !!mine }), ...places }; };
const explore = (s, row) => { const next = { ...s, ...explorePatch(s, posse), mission: { ...s.mission, tiles: [...s.mission.tiles, row] } }; return { ...next, ...newTileFit(next) }; };
const card = (world, name) => { const c = MAP_DECKS[world].find((x) => x.name === name); return { key: c.id, name, world, image: c.image, cycle: 0, depth: 1 }; };

test('without a Mission, or with a standard one, the Heroes start on the Entrance', () => {
  const s = begin(null, 'City of the Ancients');
  assert.deepEqual(s.mission.tiles.map((t) => t.name), ['Mine Entrance']);
  assert.deepEqual([placeOf(s, 'a'), progress(s.mission)], [[1], 0]);
  assert.equal(startMap(null, 'Forbidden Fortress').tiles[0].name, 'Fortress Entrance');
  assert.equal(startMap(null, 'Caverns of Cynder').tiles[0].name, 'Caverns of Cynder Entrance');
  const two = explore(s, card('Mines', 'A Mining Room')), map = layoutTiles(two);
  assert.deepEqual([map[1].from, map[1].loose, placeOf(two, 'a'), progress(two.mission)], [1, false, [2], 1]);
  assert.ok(map[0].exits.every((e) => e.used), 'the Entrance has one Door');
});
test('each exception is a real Mission, and its printed tiles are in that World', () => {
  for (const [id, { on, then = [], world }] of Object.entries(STARTS)) {
    const m = missionById(id);
    assert.ok(m, id);
    const at = world || missionWorld(m) || 'Mines', { tiles } = startMap(m, id === 'deadly_harvest' ? 'Belly of the Beast' : at, posse);
    assert.equal(tiles.length, on === false ? 0 : 1 + then.length, id);
    if (on) assert.equal(tiles[0].name, on, id);
  }
  // Every other setup text that names a different start must be in the table.
  for (const m of MISSIONS) if (/straight to|in place of the Entrance|start on a |Village Adventure Board|start on A /i.test(m.setup || '')) assert.ok(STARTS[m.id], m.id);
});
test('a tile the Entrance leads to is joined, out of the deck, and the Heroes wait on the Entrance', () => {
  const s = begin(missionById('race_for_the_relics'), 'Mines');
  assert.deepEqual(s.mission.tiles.map((t) => t.name), ['Mine Entrance', 'Cross Passage']);
  assert.deepEqual([layoutTiles(s)[1].from, placeOf(s, 'a'), s.depth, progress(s.mission)], [1, [1], 0, 0]);
  const deck = MAP_DECKS.Mines.filter((c) => c.name === 'Cross Passage'), one = [{ ...deck[0], copies: 1 }, { id: 'x', name: 'X' }];
  for (let i = 0; i < 20; i++) assert.equal(drawCard(one, drawnTiles(s), 'Mines').card.id, 'x');
  const next = explore(s, card('Mines', 'A Mining Room'));
  assert.deepEqual([layoutTiles(next)[2].loose, layoutTiles(next)[2].from, placeOf(next, 'a')], [false, 2, [3]]);
  assert.equal(startOf(missionById('reactor_breach')).world, 'Derelict Ship');
});
test("a Mine's map saved before the Entrance had a tile of its own still opens", () => {
  const old = { active: true, mission: { id: 'oldgame1', mine: 3, saved: true, tiles: [card('Mines', 'A Mining Room')] } };
  const layout = layoutFrom({ ...old, ...newTileFit(old) });
  const s = { ...begin(null, 'Mines', 3), overland: { mines: { 3: { layout } } } };
  const ways = knownWays(s);
  assert.deepEqual(ways.map((w) => [w.tile.name, w.on]), [['A Mining Room', 1]]);
  const back = { ...s, mission: { ...s.mission, tiles: [...s.mission.tiles, knownRow(ways[0].tile, 1)] }, 'fit:2': { from: 1, exit: 0 }, 'link:2': [1] };
  const saved = leaveMine(back, 'left').mines[3];
  assert.deepEqual([saved.layout.map((t) => [t.name, t.from]), saved.visits[0].tiles], [[['Mine Entrance', null], ['A Mining Room', 'start']], 1]);
});
test('Hold Back the Darkness is due once at the start of each turn', () => {
  const calm = { groups: [], turn: { round: 1 } }, fight = (round, fightId = 'f') => ({ fightId, groups: [{ id: 'g', name: 'X', count: 1, baseStats: { health: 3 } }], turn: { round } });
  let s = begin(null, 'Mines');
  const roll = (field) => { s = { ...s, ...holdBack(s, [3, 5]) }; s.lastRoll = { ...s.lastRoll, seen: turnSeen(s, field) }; };
  assert.equal(holdDue(s, calm), true, 'the first turn');
  roll(calm); assert.equal(holdDue(s, calm), false);
  assert.equal(holdDue(s, fight(1)), false, 'an Attack in the middle of the turn');
  assert.equal(holdDue(s, fight(2)), true);
  s = explore(s, card('Mines', 'A Mining Room'));
  assert.equal(holdDue({ ...s, mission: { ...s.mission, pending: {} } }, calm), false, 'the tile is not resolved yet');
  assert.equal(holdDue(s, fight(1)), true, 'the turn after exploring');
  roll(fight(1)); assert.equal(holdDue(s, fight(1)), false);
  assert.equal(holdDue(s, fight(2)), true);
  assert.equal(holdDue({ ...s, active: false }, fight(2)), false);
});

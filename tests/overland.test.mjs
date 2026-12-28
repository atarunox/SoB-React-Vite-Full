import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MINES, OVERLAND, TOWNS, mineOf } from '../src/data/hexcrawl/overlandMap.js';
import { asAdventure, changeMine, closed, drawnTiles, enterMine, gatesOf, hasNewWay, hexAt, hexCenter, hexDistance, knownFit, knownRow, knownWays, leaveMine, mineMark, mineState, minesByDistance, newWay, overlandOf, visitResult } from '../src/utils/overland.js';
import { fitKey, layoutTiles, newTileFit } from '../src/utils/tileLayout.js';
import { drawCard, newMission } from '../src/utils/mission.mjs';
import { mineCards } from '../src/data/maps/mineCards.js';
import { MAP_DECKS } from '../src/data/maps/index.js';

test('Mines and Towns stand on the hexes of the printed map', () => {
  assert.ok(fs.existsSync('public' + OVERLAND.image));
  assert.deepEqual([MINES.length, TOWNS.length], [17, 19]);
  for (const s of [...MINES, ...TOWNS]) {
    const [x, y] = hexCenter([s.c, s.r]);
    assert.ok(Math.hypot(x - s.x, y - s.y) < 8, s.name);
    assert.deepEqual(hexAt(s.x, s.y), [s.c, s.r], s.name);
  }
  // Distances printed on the Mine Tracker.
  const away = (mine, town) => { const a = mineOf(mine), b = TOWNS.find((t) => t.n === town); return hexDistance([a.c, a.r], [b.c, b.r]); };
  assert.deepEqual([[4, 5], [4, 4], [4, 2], [6, 6], [9, 8], [11, 14], [13, 16], [14, 10], [16, 20], [18, 17], [20, 17]].map(([m, t]) => away(m, t)), [4, 7, 10, 3, 7, 4, 9, 9, 7, 1, 5]);
});

const DECK = { Mines: mineCards, 'Blasted Wastes': MAP_DECKS['Blasted Wastes'] };
const start = (overland, mine, saved = true) => ({ overland: enterMine(overlandOf({ overland }), mine), mission: newMission({ mine, saved }) });
/** Explore as AdventureJourney does. */
function explore(s, world, on = null, name = null) {
  const deck = name ? DECK[world].filter((c) => c.name === name) : DECK[world].filter((c) => !/Nest|Altar/.test(c.name));
  const { card, entry } = drawCard(deck, drawnTiles(s), world);
  const next = { ...s, mission: { ...s.mission, tiles: [...s.mission.tiles, { ...entry, image: card.image }] } };
  return { ...next, ...(newWay(next, 0, on) || newTileFit(next)) };
}
function revisit(s, { tile, on }) {
  const next = { ...s, mission: { ...s.mission, tiles: [...s.mission.tiles, knownRow(tile, 1)] } };
  return { ...next, ...knownFit(next, tile, on) };
}
const place = (s, i) => { const t = layoutTiles(s)[i]; return [t.box.map((v) => Math.round(v * 10)), t.quarter]; };

test('a Mine keeps its tiles and Gates in the same places for the next visit', () => {
  let one = start({}, 9);
  one = explore(one, 'Mines', null, 'Cross Passage');
  one = explore(one, 'Mines');
  one = explore(one, 'Blasted Wastes', 1, 'Wrecked Airlock');
  one = explore(one, 'Blasted Wastes', null, 'Broken Freighter');
  const names = one.mission.tiles.map((t) => t.name), before = names.map((_, i) => place(one, i));
  const overland = leaveMine(one, 'left'), mine = mineState(overland, 9);
  assert.equal(mine.layout.length, 4);
  assert.deepEqual(gatesOf(mine), [{ world: 'Blasted Wastes', tiles: 1 }]);
  assert.doesNotMatch(JSON.stringify(overland), /undefined|data:/);
  // The saved map draws the same.
  assert.deepEqual(names.map((_, i) => place(asAdventure(mine.layout), i)), before);

  // Back again: straight to the Gate, without the second Mines tile.
  let two = start(overland, 9);
  assert.equal(hasNewWay(two), false);
  assert.deepEqual(knownWays(two).map((w) => w.tile.name), [names[0]]);
  two = revisit(two, knownWays(two)[0]);
  const ways = knownWays(two);
  assert.deepEqual(ways.map((w) => [w.tile.name, w.gate, w.on]), [[names[1], false, 1], [names[2], true, 1]]);
  two = revisit(two, ways[1]);
  assert.deepEqual(place(two, 1), before[2]);
  // A new tile does not take the doorway to a saved one, and saved cards are not drawn twice.
  for (let i = 0; i < 3; i++) if (hasNewWay(two)) two = explore(two, 'Mines');
  const taken = mine.layout[1], old = new Set(mine.layout.filter((t) => !(DECK[t.world].find((c) => c.id === t.key)?.copies > 1)).map((t) => t.world + t.key)); // The deck holds some tiles twice.
  layoutTiles(two).forEach((t, i) => { if (!two.mission.tiles[i].u) assert.ok(!(t.from === 1 && t.exit === taken.exit) && !old.has(two.mission.tiles[i].world + two.mission.tiles[i].key), t.name); });
  const later = mineState(leaveMine(two, 'done'), 9);
  assert.ok(later.layout.length > 4);
  assert.ok(names.every((n) => later.layout.some((t) => t.name === n)));
  assert.equal(new Set(later.layout.map((t) => t.u)).size, later.layout.length);
  const full = asAdventure(later.layout);
  // By id: the deck can bring a second tile with the same name.
  mine.layout.forEach((t, i) => assert.deepEqual(place(full, later.layout.findIndex((x) => x.u === t.u)), before[i], t.name));
  // Every tile comes after the one it hangs on.
  later.layout.forEach((t, i) => assert.ok(!t.from || later.layout.findIndex((x) => x.u === t.from) < i));
});

test('an Adventure without the saved map leaves it alone', () => {
  const overland = leaveMine(explore(start({}, 6), 'Mines'), 'done');
  const other = explore(start(overland, 6, false), 'Mines');
  assert.deepEqual(knownWays(other), []);
  assert.deepEqual(mineState(leaveMine(other, 'failed'), 6).layout, mineState(overland, 6).layout);
  assert.equal(leaveMine({ overland, mission: newMission({}) }, 'done'), overland);
});

test('marks, statuses and distances', () => {
  let ov = overlandOf({});
  assert.equal(mineMark(ov, 4), 'new');
  const visit = (result, id) => { ov = leaveMine({ overland: ov, mission: { ...newMission({ mine: 4 }), id } }, result); };
  visit('failed', 'a'); assert.equal(mineMark(ov, 4), 'failed');
  visit('done', 'b'); visit('left', 'c'); assert.equal(mineMark(ov, 4), 'done');
  visit('left', 'c'); assert.equal(mineState(ov, 4).visits.length, 3);
  ov = changeMine(ov, 4, { status: 'sealed' }); assert.equal(mineMark(ov, 4), 'sealed');
  ov = enterMine(ov, 4); assert.deepEqual([mineState(ov, 4).status, ov.party, ov.last], ['active', [3, 2], 4]);
  assert.equal(minesByDistance(ov)[0].n, 4);
  ov = changeMine(changeMine(ov, 4, { status: 'overrun' }), 20, { status: 'overrun' });
  assert.deepEqual([closed(ov, 4), closed(ov, 20)], [true, false]);
  assert.throws(()=>enterMine(ov,4), /Mine unavailable/);
  assert.throws(()=>enterMine(changeMine(ov,4,{status:'destroyed'}),4), /Mine unavailable/);
  assert.equal(enterMine(ov,20).last,20);
  assert.deepEqual([visitResult('win', false, false), visitResult('lose', false, true), visitResult(undefined, true, true), visitResult(undefined, false, true), visitResult(undefined, false, false)], ['done', 'failed', 'failed', 'done', 'left']);
});

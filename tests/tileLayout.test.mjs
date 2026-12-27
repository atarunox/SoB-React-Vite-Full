import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mineCards } from '../src/data/maps/mineCards.js';
import { TILE_PIECES } from '../src/data/maps/tilePieces.js';
import { adjustPatch, figureSpots, fitPatch, layoutTiles, newTileFit, overlaps, pieceOf, tileImage } from '../src/utils/tileLayout.js';
import { joined } from '../src/utils/positions.js';

const board = (...keys) => ({ mission: { tiles: keys.map((key) => ({ key, name: key, world: 'Mines' })) } });
const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.001, `${a} is not ${b}`));

test('Mines drawer and saved route both resolve the printed card and board piece', () => {
  for (const card of mineCards) {
    assert.ok(fs.existsSync('public' + card.image));
    for (const row of [card, {world:'Mines', name:card.name}, {world:'City of the Ancients', key:card.id}]) {
      assert.equal(tileImage(row), card.image);
      assert.equal(pieceOf(row).id, pieceOf(card).id);
    }
  }
  assert.equal(tileImage({world:'Jargono',name:'Cross Passage'}), '');
});

test('every Mines card has its cut-out tile and picture', () => {
  for (const c of mineCards) for (const turn of [0, 1]) {
    const { id } = pieceOf({ key: c.id, world: 'Mines' }, turn);
    assert.ok(id, c.name);
    assert.ok(fs.existsSync(`public/assets/images/tiles/mine/${id}.webp`), id);
  }
  // The D6 numbers beside the doorways cover 1 to 6 once, as printed.
  for (const [id, p] of Object.entries(TILE_PIECES)) {
    const dice = p.exits.filter((e) => e.roll).flatMap((e) => { const [a, b] = e.roll.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
    if (dice.length) assert.deepEqual(dice.sort(), [1, 2, 3, 4, 5, 6], id);
    for (const e of p.exits) assert.ok(e.x >= 0 && e.x <= p.w && e.y >= 0 && e.y <= p.h, id);
  }
});

test('a new tile meets the doorway and turns to face it', () => {
  for (let exit = 0; exit < 3; exit++) {
    const s = { ...board('a_mining_room', 'a_rail_split'), 'fit:2': { from: 1, exit } };
    const [a, b] = layoutTiles(s);
    close(b.door, a.exits[exit].at);
    assert.equal(b.quarter, [3, 0, 1][exit]);
    // The new tile lies outside the doorway, not on top of the old one.
    assert.deepEqual([b.box[2] <= a.box[0] + 0.5, b.box[3] <= a.box[1] + 0.5, b.box[0] >= a.box[2] - 0.5][exit], true);
  }
});

test('three left turns keep turning, and tiles further on move with a tile', () => {
  const s = { ...board('cross_passage', 'cross_passage', 'long_passage'), 'fit:2': { from: 1, exit: 0 }, 'fit:3': { from: 2, exit: 0 } };
  assert.deepEqual(layoutTiles(s).map((t) => t.quarter), [0, 3, 2]);
  const moved = { ...s, ...fitPatch(s, 2, 1, 2) };
  assert.deepEqual(layoutTiles(moved).map((t) => t.quarter), [0, 1, 0]);
});

test('moving a tile to another doorway also changes what it is next to', () => {
  const s = { ...board('cross_passage', 'long_passage', 'mid_passage'), 'link:3': [2] };
  const next = { ...s, ...fitPatch(s, 3, 1, 0) };
  assert.ok(joined(next, 1, 3) && !joined(next, 2, 3));
  assert.equal(layoutTiles(next)[2].from, 1);
});

test('without a choice a tile takes a free doorway that is clear', () => {
  const s = board('cross_passage', 'long_passage', 'short_passage', 'short_passage');
  Object.assign(s, { 'link:3': [1], 'link:4': [1] });
  const t = layoutTiles(s);
  assert.deepEqual(t.map((x) => x.exit), [null, 1, 0, 2]);
  assert.deepEqual(t.flatMap((x) => overlaps(t, x.n)), []);
  // Two tiles never share a doorway, even if two phones chose the same one.
  const same = layoutTiles({ ...s, 'fit:2': { from: 1, exit: 1 }, 'fit:3': { from: 1, exit: 1 } });
  assert.notEqual(same[2].exit, same[1].exit);
});

test('a dead end puts the next tile beside the map', () => {
  const t = layoutTiles(board('vampire_nest', 'cross_passage'));
  assert.equal(t[1].loose, true);
  assert.deepEqual(overlaps(t, 2), []);
});

test('Corner Passage both ways, nudges and other worlds', () => {
  const s = board('cross_passage', 'corner_passage');
  assert.equal(layoutTiles({ ...s, ...newTileFit(s, 0) })[1].id, 'corner_passage_left');
  const right = { ...s, ...newTileFit(s, 1) };
  assert.equal(layoutTiles(right)[1].id, 'corner_passage_right');
  assert.equal(layoutTiles({ ...right, ...adjustPatch(right, 2, { turn: 0 }) })[1].id, 'corner_passage_left');
  const nudged = { ...right, ...adjustPatch(right, 2, { dx: 0.5, spin: 1 }) };
  close([layoutTiles(nudged)[1].door[0] - layoutTiles(right)[1].door[0]], [0.5]);
  assert.equal(layoutTiles(nudged)[1].quarter, 1);
  const jungle = layoutTiles({ mission: { tiles: [{ key: 'cross_passage', name: 'Cross Passage', world: 'Jargono' }, { key: 'x', name: 'X', world: 'Jargono' }] } });
  assert.deepEqual(jungle.map((t) => t.id), [null, null]);
  // City of the Ancients has no Map cards of its own here, so it draws from the Mines.
  assert.equal(pieceOf({ key: 'cross_passage', world: 'City of the Ancients', image: mineCards.find((c) => c.id === 'cross_passage').image }).id, 'cross_passage');
});

test('a figure on an edge is drawn in the doorway', () => {
  const t = layoutTiles(board('cross_passage', 'long_passage'));
  const [a, b] = figureSpots(t, [{ key: 'a', on: [1, 2] }, { key: 'b', on: [2] }]);
  close([a.x, a.y], t[1].door);
  close([b.x, b.y], t[1].spot);
});

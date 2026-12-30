import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAP_DECKS } from '../src/data/maps/index.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { SCAVENGE_TIMES, pieceImage, scavenged, tileMarks } from '../src/utils/tileCards.js';
import { heroesFor } from '../src/utils/positions.js';
import { boardPieces, horrorSign } from '../src/utils/boardPieces.js';
import { passageEncounters } from '../src/data/encounters/bellyEncounters.js';
import { mineCards } from '../src/data/maps/mineCards.js';
import { TILE_PIECES } from '../src/data/maps/tilePieces.js';
import { canTurn, deadEnd, doorPatch, figureSpots, fitPatch, layoutTiles, markPatch, needsPassage, newTileFit, nudgePatch, overlaps, passageBefore, pieceOf, scavengePatch, tileImage, turnPatch } from '../src/utils/tileLayout.js';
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
  assert.match(tileImage({world:'Jargono',name:'Cross Passage'}), /jargono_cross_passage/);
  assert.equal(tileImage({world:'Trederra',name:'Cross Passage'}), '');
});

test('every Map card in every world has its cut-out tile and picture', () => {
  const seen = new Set();
  for (const [world, deck] of Object.entries(MAP_DECKS)) for (const c of deck) for (const turn of [0, 1, 2]) {
    const { id } = pieceOf({ key: c.id, world, image: c.image }, turn);
    assert.ok(id, world + ' ' + c.name);
    assert.ok(fs.existsSync('public' + pieceImage(id)), pieceImage(id));
    seen.add(id);
  }
  assert.equal(seen.size, Object.keys(TILE_PIECES).length);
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
  assert.equal(layoutTiles({ ...right, ...turnPatch(right, 2) })[1].id, 'corner_passage_left');
  const nudged = { ...right, ...nudgePatch(right, 2, { dx: 0.5 }) };
  close([layoutTiles(nudged)[1].door[0] - layoutTiles(right)[1].door[0]], [0.5]);
  const jungle = layoutTiles({ mission: { tiles: [{ key: 'cross_passage', name: 'Cross Passage', world: 'Trederra' }, { key: 'x', name: 'X', world: 'Jargono' }] } });
  assert.deepEqual(jungle.map((t) => t.id), [null, null]);
  // City of the Ancients has no Map cards of its own here, so it draws from the Mines.
  assert.equal(pieceOf({ key: 'cross_passage', world: 'City of the Ancients', image: mineCards.find((c) => c.id === 'cross_passage').image }).id, 'cross_passage');
});

test('turning a tile keeps it joined and faces each doorway in turn', () => {
  let s = { ...board('cross_passage', 'a_mining_room', 'long_passage'), 'fit:2': { from: 1, exit: 1 }, 'fit:3': { from: 2, exit: 0 } };
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const t = layoutTiles(s);
    seen.push(t[1].quarter);
    close(t[1].door, t[0].exits[1].at);
    // The doorway that meets the old tile faces straight back at it.
    assert.equal((t[1].exits[t[1].doorIndex].quarter + 2) % 4, t[0].exits[1].quarter);
    assert.ok(!overlaps(t, 2).includes(1));
    close(t[2].door, t[1].exits[t[2].exit].at);
    s = { ...s, ...turnPatch(s, 2) };
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3]);
  assert.equal(layoutTiles(s)[1].quarter, seen[0]);
  assert.equal(layoutTiles({ ...s, ...turnPatch(s, 1) })[0].quarter, 1, 'the first tile turns the whole map');
  assert.equal(canTurn(layoutTiles(board('cross_passage', 'vampire_nest'))[1]), false);
});

test('closed doors are not explored through, and open again', () => {
  let s = board('cross_passage');
  s = { ...s, ...doorPatch(s, 1, 1) };
  assert.equal(layoutTiles(s)[0].exits[1].shut, true);
  const two = { ...s, mission: board('cross_passage', 'long_passage').mission };
  assert.notEqual(newTileFit(two)['fit:2'].exit, 1);
  s = { ...s, ...doorPatch(s, 1, 0) }; s = { ...s, ...doorPatch(s, 1, 2) };
  const none = { ...s, mission: two.mission };
  assert.equal(layoutTiles({ ...none, ...newTileFit(none) })[1].loose, true);
  assert.equal(layoutTiles({ ...s, ...doorPatch(s, 1, 1) })[0].exits[1].shut, false);
  // Placing or turning a tile keeps its closed doors.
  let k = board('cross_passage', 'a_mining_room'); k = { ...k, ...doorPatch(k, 2, 0) };
  assert.deepEqual(fitPatch(k, 2, 1, 2)['fit:2'].shut, [0]);
  assert.deepEqual(nudgePatch(k, 2, { dy: 1 })['fit:2'].shut, [0]);
});

test('with every door closed there, exploring uses the newest tile that has one', () => {
  const s = { ...board('cross_passage', 'vampire_nest', 'long_passage'), 'fit:2': { from: 1, exit: 0 }, 'link:3': [2] };
  assert.deepEqual([newTileFit(s)['fit:3'].from, newTileFit(s)['link:3']], [1, [1]]);
});

test('a figure on an edge is drawn in the doorway', () => {
  const t = layoutTiles(board('cross_passage', 'long_passage'));
  const [a, b] = figureSpots(t, [{ key: 'a', on: [1, 2] }, { key: 'b', on: [2] }]);
  close([a.x, a.y], t[1].door);
  close([b.x, b.y], t[1].spot);
});

test('Interior tiles shelter Heroes from the weather', () => {
  const s = { mission: { tiles: [{ key: 'scavengers_shanty', name: "Scavenger's Shanty", world: 'Blasted Wastes' }, { key: 'cross_passage', name: 'Cross Passage', world: 'Blasted Wastes' }] }, 'at:a': [1], 'at:b': [2] };
  assert.deepEqual(heroesFor('every Hero that is not on an Interior Map Tile takes 2 Hits', s, [{ id: 'a' }, { id: 'b' }]).ids, ['b']);
});

test('advanced encounters are marked on their tile', () => {
  const s = board('spiders_lair', 'cross_passage');
  s.mission.tiles[0].advanced = 'Void Lair'; s.mission.encounters = [];
  assert.deepEqual(tileMarks(s, 1).map((m) => [m.name, m.status]), [['Void Lair', 'ready']]);
  assert.deepEqual(tileMarks(s, 2), []);
  s.mission.encounters = [{ name: 'Void Lair', tile: 1, activeCard: JSON.stringify({ name: 'Void Lair' }) }, { name: 'Creaking Timbers', tile: 2, activeCard: '{"name":"Creaking Timbers"}' }];
  assert.deepEqual([tileMarks(s, 1)[0].status, tileMarks(s, 1).length, tileMarks(s, 2)[0].name], ['play', 1, 'Creaking Timbers']);
  s.mission.encounters[0].activeCard = null;
  assert.equal(tileMarks(s, 1)[0].status, 'done');
  // The DM can say so by hand, and placing the tile again keeps it.
  const set = { ...s, ...markPatch(s, 1, 'play') };
  assert.equal(tileMarks(set, 1)[0].status, 'play');
  assert.equal(doorPatch(set, 1, 1)['fit:1'].adv, 'play');
  assert.deepEqual(tileMarks({ mission: { encounters: [], tiles: [{ key: 'targa_cryo_chamber', world: 'Targa Plateau' }] } }, 1).map((m) => m.name), ['Cryo Tubes']);
});

test('the map shows the Lantern and how an Enemy frightens', () => {
  const g = (abilities) => ({ id: 'g', name: 'Beast', count: 2, baseStats: { health: 3, abilities } });
  const terror = 'Terror (2) – Any Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.';
  const fear = 'Fear (1) – Any Hero starting their Activation adjacent automatically takes 1 Horror Hit.';
  assert.deepEqual([horrorSign(g([fear, terror])).letter, horrorSign(g([fear])).letter, horrorSign(g([]))], ['T', 'F', null]);
  const pieces = boardPieces({ ...board('cross_passage'), lanternBearerId: 'b' }, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], [g([terror])]);
  assert.deepEqual(pieces.map((p) => [p.key, !!p.light, p.horror?.name ?? null]), [['a', false, null], ['b', true, null], ['g', false, 'Terror (2)']]);
});

test('a tile is Scavenged by the size of the party, or as often as its encounter says', () => {
  const s = { ...board('cross_passage', 'long_passage') }; s.mission.encounters = [];
  const on = (x, n = 1, by) => ({ ...x, ...scavengePatch(x, n, 1, by) });
  assert.deepEqual(scavenged(s, 1), { done: 0, max: 1 });
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((h) => scavenged(s, 1, h).max), [1, 1, 2, 2, 3, 3]);
  let one = on(on(s));
  assert.deepEqual([scavenged(one, 1), scavenged(one, 2).done], [{ done: 1, max: 1 }, 0]);
  assert.equal(on(one, 1, -1)['fit:1'].scav, 0);
  // Moving the tile, its doors or its encounter keeps the marker.
  for (const p of [nudgePatch(one, 1, { dx: 1 }), doorPatch(one, 1, 0), turnPatch(one, 1), markPatch(one, 1, 'done')]) assert.equal(p['fit:1'].scav, 1);
  one.mission = { ...one.mission, encounters: [{ name: 'Buried Loot', tile: 1, activeCard: '{"name":"Buried Loot"}' }] };
  assert.deepEqual(scavenged(on(one), 1), { done: 2, max: 5 });
  one.mission.encounters[0].name = 'Fresh Salvage';
  assert.deepEqual([scavenged(one, 1).max, scavenged(one, 1, 4).max], [5, 6]);
  one.mission.encounters[0].name = 'Flooded Passage';
  assert.equal(scavenged(one, 1, 6).max, 3);
});

test('every "may be Scavenged N times" card is counted', () => {
  const printed = {};
  for (const card of [...Object.values(ENCOUNTER_DECKS).flat(), ...passageEncounters]) {
    const extra = JSON.stringify(card).match(/Scavenged (?:up to )?(\d+) extra times/);
    if (extra && card.remainsInPlay) printed[card.name] = `+${extra[1]}`;
    const m = JSON.stringify(card).match(/Scavenged?[^".]{0,30}?(up to|an extra) (\d+) times/i);
    if (m && card.remainsInPlay) printed[card.name] = m[1] === 'up to' ? Number(m[2]) : `+${m[2]}`;
  }
  assert.deepEqual(SCAVENGE_TIMES, printed);
});

test('a dead end brings a Cross Passage when no other Door is open', () => {
  const placed = (s) => ({ ...s, ...newTileFit(s) });
  let s = placed(board('long_passage'));
  s = placed({ ...s, depth: 1, trackLength: 12, mission: { tiles: [...s.mission.tiles, { key: 'vampire_nest', name: 'Vampire Nest', world: 'Mines', cycle: 0, depth: 2 }] }, 'at:a': [2], 'at:b': [1, 2], 'at:c': null });
  assert.equal(needsPassage(s), true);
  const { tiles, depth, patch } = passageBefore(s);
  const after = { ...s, ...patch, depth, mission: { tiles } }, map = layoutTiles(after);
  assert.deepEqual(tiles.map((t) => t.name), ['long_passage', 'Cross Passage', 'Vampire Nest']);
  assert.deepEqual([depth, map[1].from, map[2].from, map.some((t) => t.loose), overlaps(map, 3)], [2, 1, 2, false, []]);
  assert.deepEqual([after['at:a'], after['at:b'], after['at:c'], joined(after, 2, 3), joined(after, 1, 2), joined(after, 1, 3)], [[3], [1, 3], null, true, true, false]);
  assert.deepEqual([needsPassage(after), deadEnd(after), map[1].exits.filter((e) => !e.used).length], [false, false, 2]);
  // Another open Door, or a tile that goes on: nothing extra. A closed Door does not count.
  let two = placed(board('t_junction_passage'));
  two = placed({ ...two, mission: { tiles: [...two.mission.tiles, { key: 'vampire_nest', name: 'Vampire Nest', world: 'Mines' }] } });
  assert.deepEqual([needsPassage(two), deadEnd(two)], [false, true]);
  const open = layoutTiles(two)[0].exits.find((e) => !e.used);
  assert.equal(needsPassage({ ...two, ...doorPatch(two, 1, open.index) }), true);
  assert.equal(needsPassage(placed(board('long_passage'))), false);
  const altar = { mission: { tiles: [{ key: 'altar_of_the_beast', name: 'Altar Of The Beast', world: 'Blasted Wastes' }] } };
  assert.equal(needsPassage(altar), true);
  assert.match(passageBefore(altar).tiles[0].image, /blasted_wastes/);
});

test('every Map card with the Cross Passage rule is a dead end, and no other', () => {
  for (const [world, deck] of Object.entries(MAP_DECKS)) for (const c of deck)
    assert.equal(deadEnd({ mission: { tiles: [{ key: c.id, name: c.name, world }] } }), /Cross Path/.test(c.note || ''), world + ' ' + c.name);
});

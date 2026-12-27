// Fits the explored Map Tiles together the way they lie on the table.
// Tile N keeps its place in "fit:<N>" on the shared Adventure:
//   { from, exit, turn, spin, dx, dy }
// from/exit: the tile and doorway it was entered through. turn: which way a Corner
// Passage goes. spin (quarter turns), dx and dy (squares) are fixes made by hand.
// Tiles placed on this one move with it. Everything is measured in board squares.
import { mineCards } from '../data/maps/mineCards.js';
import { TILE_PIECES, TILE_TURNS } from '../data/maps/tilePieces.js';
import { linkKey, linksOf, tileCount } from './positions.js';

export const fitKey = (tile) => `fit:${tile}`;
const SIDES = ['N', 'E', 'S', 'W'];
// A world whose tiles have not been cut out yet shows a plain square.
const PLAIN = { w: 4, h: 4, entry: [2, 4], spot: [2, 2], exits: [{ side: 'W', x: 0, y: 2, roll: '' }, { side: 'N', x: 2, y: 0, roll: '' }, { side: 'E', x: 4, y: 2, roll: '' }] };

// Drawer draws store id, mission draws store key. Older saves may only have a name.
function mineCard(row) {
  if (!row || (row.world && !['Mines', 'City of the Ancients'].includes(row.world)
    && !/\/maps\/mine\//.test(row.image || ''))) return;
  return mineCards.find(c => c.id === (row.key || row.id))
    || mineCards.find(c => c.image === row.image || c.name === row.name);
}

export const tileImage = row => row?.image || mineCard(row)?.image || '';

/** { id, piece, turns } for an explored tile. `id` is null without a picture. Only the Mines are cut out so far. */
export function pieceOf(row, turn = 0) {
  const key = mineCard(row)?.id;
  const turns = TILE_TURNS[key];
  const id = turns ? turns[turn ? 1 : 0] : TILE_PIECES[key] ? key : null;
  return { id, piece: id ? TILE_PIECES[id] : PLAIN, turns: !!turns };
}

const spinPoint = ([x, y], quarter) => [[x, y], [-y, x], [-x, -y], [y, -x]][quarter];
function put(n, row, fit, at, quarter) {
  const { id, piece, turns } = pieceOf(row, fit.turn);
  const q = (quarter + (fit.spin || 0) + 4) % 4;
  const origin = [at[0] + (fit.dx || 0), at[1] + (fit.dy || 0)];
  const world = (p) => { const [x, y] = spinPoint([p[0] - piece.entry[0], p[1] - piece.entry[1]], q); return [origin[0] + x, origin[1] + y]; };
  const corners = [world([0, 0]), world([piece.w, piece.h])];
  const box = [Math.min(corners[0][0], corners[1][0]), Math.min(corners[0][1], corners[1][1]), Math.max(corners[0][0], corners[1][0]), Math.max(corners[0][1], corners[1][1])];
  return { n, name: row?.name || 'Map Tile', id, turns, turn: fit.turn ? 1 : 0, quarter: q, origin, piece, box, door: origin, spot: world(piece.spot), from: null, exit: null, loose: false,
    exits: piece.exits.map((e, index) => ({ index, roll: e.roll, at: world([e.x, e.y]), quarter: (SIDES.indexOf(e.side) + q) % 4, used: false })) };
}
// Rooms are not square, so their corners may cross a little without touching.
const overlap = (a, b) => { const s = 0.9; return a[0] + s < b[2] - s && b[0] + s < a[2] - s && a[1] + s < b[3] - s && b[1] + s < a[3] - s; };

/** Every explored tile with its place on the map. */
export function layoutTiles(state) {
  const out = [];
  for (let n = 1; n <= tileCount(state); n++) {
    const row = state.mission.tiles[n - 1];
    const fit = state[fitKey(n)] || {};
    if (n === 1) { out.push(put(n, row, fit, [0, 0], 0)); continue; }
    const parent = out[(fit.from >= 1 && fit.from < n ? fit.from : linksOf(state, n)[0] ?? n - 1) - 1];
    const on = (exit) => put(n, row, fit, exit.at, exit.quarter);
    let exit = fit.exit != null && parent.exits[fit.exit];
    if (exit && exit.used) exit = null;
    if (!exit) {
      // Straight on first, then the others. Prefer a way that is clear.
      const free = parent.exits.filter((e) => !e.used).sort((a, b) => (b.quarter === parent.quarter) - (a.quarter === parent.quarter));
      exit = free.find((e) => !out.some((t) => t !== parent && overlap(on(e).box, t.box))) || free[0];
    }
    let tile;
    if (exit) { tile = on(exit); exit.used = true; exit.to = n; } else {
      // No doorway left, such as after a Gate. Keep it beside the map.
      const right = Math.max(...out.map((t) => t.box[2])), bottom = Math.max(...out.map((t) => t.box[3]));
      const { piece } = pieceOf(row, fit.turn);
      tile = put(n, row, fit, [right + 1 + piece.entry[0], bottom], 0); tile.loose = true;
    }
    tile.from = parent.n; tile.exit = exit ? exit.index : null;
    out.push(tile);
  }
  return out;
}
export const overlaps = (tiles, n) => { const t = tiles[n - 1]; return tiles.filter((o) => o !== t && o.n !== t.from && o.from !== t.n && overlap(o.box, t.box)).map((o) => o.n); };
export function mapBox(tiles, pad = 0.8) {
  const b = tiles.reduce((a, t) => [Math.min(a[0], t.box[0]), Math.min(a[1], t.box[1]), Math.max(a[2], t.box[2]), Math.max(a[3], t.box[3])], [Infinity, Infinity, -Infinity, -Infinity]);
  return { x: b[0] - pad, y: b[1] - pad, w: b[2] - b[0] + 2 * pad, h: b[3] - b[1] + 2 * pad };
}

/** Put tile n on a doorway of an earlier tile. They are now joined, so Terror and light follow. */
export function fitPatch(state, n, from, exit) {
  const old = layoutTiles(state)[n - 1];
  const links = linksOf(state, n).filter((m) => m !== old.from && m !== from);
  return { [fitKey(n)]: { from, exit, turn: old.turn, spin: 0, dx: 0, dy: 0 }, [linkKey(n)]: [from, ...links] };
}
/** Fix a tile by hand: `turn`, or a change of `spin`, `dx` or `dy`. */
export function adjustPatch(state, n, change) {
  const t = layoutTiles(state)[n - 1], fit = state[fitKey(n)] || {};
  return { [fitKey(n)]: { from: t.from, exit: t.exit, turn: change.turn ?? t.turn, spin: ((fit.spin || 0) + (change.spin || 0) + 4) % 4, dx: (fit.dx || 0) + (change.dx || 0), dy: (fit.dy || 0) + (change.dy || 0) } };
}
/** The place of a tile just explored, saved so later changes elsewhere do not move it. */
export function newTileFit(state, turn = 0) {
  const n = tileCount(state);
  const next = { ...state, [fitKey(n)]: { turn } };
  const t = layoutTiles(next)[n - 1];
  return { [fitKey(n)]: { from: t.from, exit: t.exit, turn: pieceOf(state.mission.tiles[n - 1]).turns ? turn : 0, spin: 0, dx: 0, dy: 0 } };
}

/** Where to draw figures: on open floor, or in the doorway for one standing on two tiles. */
export function figureSpots(tiles, pieces, size = 1) {
  const groups = new Map();
  for (const p of pieces) { const key = p.on.join('+'); groups.set(key, [...(groups.get(key) || []), p]); }
  const out = [];
  for (const [key, list] of groups) {
    const [a, b] = key.split('+').map((n) => tiles[n - 1]);
    if (!a) continue;
    const at = !b ? a.spot : b.from === a.n ? b.door : [(a.spot[0] + b.spot[0]) / 2, (a.spot[1] + b.spot[1]) / 2];
    const wide = Math.min(3, Math.ceil(Math.sqrt(list.length))), rows = Math.ceil(list.length / wide);
    list.forEach((p, i) => { const r = Math.floor(i / wide), inRow = Math.min(wide, list.length - r * wide); out.push({ piece: p, x: at[0] + (i % wide - (inRow - 1) / 2) * size * 1.08, y: at[1] + (r - (rows - 1) / 2) * size * 1.08 }); });
  }
  return out;
}

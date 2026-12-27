// Fits the explored Map Tiles together the way they lie on the table.
// Tile N keeps its place in "fit:<N>" on the shared Adventure:
//   { from, exit, door, turn, spin, dx, dy, shut }
// from/exit: the tile and doorway it was entered through. door: which of its own
// doorways meets that one, normally the printed way in. turn: which way a Corner
// Passage goes. shut: its closed doorways. spin (quarter turns, for a tile that is
// not on a doorway), dx and dy (squares) are fixes made by hand.
// Doorways are numbered as in tilePieces.js, with the printed way in as the last.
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
const doorsOf = (piece) => [...piece.exits, { side: 'S', x: piece.entry[0], y: piece.entry[1], roll: '' }];
/** A tile with one doorway at `at`. `toward` is the way you walk in, as quarter turns from up. */
function put(n, row, fit, at, toward) {
  const { id, piece, turns } = pieceOf(row, fit.turn);
  const doors = doorsOf(piece), entry = doors.length - 1;
  const door = toward != null && doors[fit.door] ? fit.door : entry;
  const quarter = ((toward ?? 0) + 2 - SIDES.indexOf(doors[door].side) + (fit.spin || 0) + 8) % 4;
  const pivot = [doors[door].x, doors[door].y];
  const origin = [at[0] + (fit.dx || 0), at[1] + (fit.dy || 0)];
  const world = (p) => { const [x, y] = spinPoint([p[0] - pivot[0], p[1] - pivot[1]], quarter); return [origin[0] + x, origin[1] + y]; };
  const corners = [world([0, 0]), world([piece.w, piece.h])];
  const box = [Math.min(corners[0][0], corners[1][0]), Math.min(corners[0][1], corners[1][1]), Math.max(corners[0][0], corners[1][0]), Math.max(corners[0][1], corners[1][1])];
  const shut = Array.isArray(fit.shut) ? fit.shut : [];
  return { n, name: row?.name || 'Map Tile', id, turns, turn: fit.turn ? 1 : 0, quarter, origin, pivot, piece, box, door: origin, doorIndex: door, spot: world(piece.spot), from: null, exit: null, loose: false,
    exits: doors.map((e, index) => ({ index, roll: e.roll, at: world([e.x, e.y]), quarter: (SIDES.indexOf(e.side) + quarter) % 4, used: index === door, shut: index !== door && shut.includes(index) })) };
}
// Rooms are not square, so their corners may cross a little without touching.
const overlap = (a, b) => { const s = 0.9; return a[0] + s < b[2] - s && b[0] + s < a[2] - s && a[1] + s < b[3] - s && b[1] + s < a[3] - s; };

/** Every explored tile with its place on the map. */
export function layoutTiles(state) {
  const out = [];
  for (let n = 1; n <= tileCount(state); n++) {
    const row = state.mission.tiles[n - 1];
    const fit = state[fitKey(n)] || {};
    if (n === 1) { out.push(put(n, row, fit, [0, 0], null)); continue; }
    const parent = out[(fit.from >= 1 && fit.from < n ? fit.from : linksOf(state, n)[0] ?? n - 1) - 1];
    const on = (exit) => put(n, row, fit, exit.at, exit.quarter);
    let exit = fit.exit != null && parent.exits[fit.exit];
    if (exit && (exit.used || exit.shut)) exit = null;
    if (!exit) {
      const ahead = (parent.exits[parent.doorIndex].quarter + 2) % 4;
      // Straight on first, then the others. Prefer a way that is clear.
      const free = parent.exits.filter((e) => !e.used && !e.shut).sort((a, b) => (b.quarter === ahead) - (a.quarter === ahead));
      exit = free.find((e) => !out.some((t) => t !== parent && overlap(on(e).box, t.box))) || free[0];
    }
    let tile;
    if (exit) { tile = on(exit); exit.used = true; exit.to = n; tile.exits[tile.doorIndex].to = parent.n; } else {
      // No doorway left, such as after a Gate. Keep it beside the map.
      const right = Math.max(...out.map((t) => t.box[2])), bottom = Math.max(...out.map((t) => t.box[3]));
      const { piece } = pieceOf(row, fit.turn);
      tile = put(n, row, fit, [right + 1 + piece.entry[0], bottom], null); tile.loose = true;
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

const saved = (state, t) => {
  const fit = state[fitKey(t.n)] || {};
  return { from: t.from, exit: t.exit, door: fit.door ?? null, turn: t.turn, spin: fit.spin || 0, dx: fit.dx || 0, dy: fit.dy || 0, shut: Array.isArray(fit.shut) ? fit.shut : [] };
};
/** Put tile n on a doorway of an earlier tile. They are now joined, so Terror and light follow. */
export function fitPatch(state, n, from, exit) {
  const old = layoutTiles(state)[n - 1];
  const links = linksOf(state, n).filter((m) => m !== old.from && m !== from);
  return { [fitKey(n)]: { ...saved(state, old), from, exit, spin: 0, dx: 0, dy: 0 }, [linkKey(n)]: [from, ...links] };
}
/** Nudge a tile by dx and dy squares. */
export function nudgePatch(state, n, { dx = 0, dy = 0 }) {
  const fit = saved(state, layoutTiles(state)[n - 1]);
  return { [fitKey(n)]: { ...fit, dx: fit.dx + dx, dy: fit.dy + dy } };
}
/** Can this tile face another way? One with a single doorway only fits one way. */
export const canTurn = (t) => t.turns || t.from == null || t.loose || t.exits.length > 1;
/**
 * Turn a tile to its next way round. On a doorway it always stays joined: another
 * of its own doorways meets it. The first tile turns the whole map.
 */
export function turnPatch(state, n) {
  const t = layoutTiles(state)[n - 1], fit = saved(state, t);
  if (t.from == null || t.loose) return { [fitKey(n)]: { ...fit, spin: (fit.spin + 1) % 4 } };
  if (t.turns) return { [fitKey(n)]: { ...fit, turn: t.turn ? 0 : 1, door: null } };
  const door = (t.doorIndex + 1) % t.exits.length;
  return { [fitKey(n)]: { ...fit, spin: 0, door, shut: fit.shut.filter((d) => d !== door) } };
}
/** Close a doorway, or open it again. */
export function doorPatch(state, n, door) {
  const fit = saved(state, layoutTiles(state)[n - 1]);
  return { [fitKey(n)]: { ...fit, shut: fit.shut.includes(door) ? fit.shut.filter((d) => d !== door) : [...fit.shut, door] } };
}
/** The place of a tile just explored, saved so later changes elsewhere do not move it. */
export function newTileFit(state, turn = 0) {
  const n = tileCount(state), turned = pieceOf(state.mission.tiles[n - 1]).turns && turn ? 1 : 0;
  const tried = (from) => { const next = { ...state, [fitKey(n)]: { turn: turned, ...(from ? { from } : {}) } }; return layoutTiles(next)[n - 1]; };
  let t = tried();
  // No open doorway there: take the newest tile that has one.
  for (let from = n - 1; t.loose && from >= 1; from--) { const other = tried(from); if (!other.loose) t = other; }
  const patch = { [fitKey(n)]: { from: t.from, exit: t.exit, door: null, turn: turned, spin: 0, dx: 0, dy: 0, shut: [] } };
  if (n > 1 && !t.loose && !linksOf(state, n).includes(t.from)) patch[linkKey(n)] = [t.from];
  return patch;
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

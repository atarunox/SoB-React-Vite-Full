// Hexcrawl on the Overland Map: where the Posse is, what happened at each Mine, and
// the map of each Mine, so it can be explored again with every tile and Gate in the
// same place. It lives on the shared Adventure as `overland` and outlasts Adventures:
//   { day, party: [column, row], last, mines: { <number>: Mine }, towns: { <number>: { destroyed } } }
//   Mine: { status, visits: [{ id, day, title, result, tiles }], gates: [world], layout: [tile] }
// A saved tile keeps the row it was explored with and its place, as in tileLayout.js.
// `u` names it for good; `from` is the `u` of the tile it hangs on. `gate` is a Gate
// on it nobody went through yet. A tile in another World than its `from` is past a Gate.
import { MINES, OVERLAND, TOWNS, mineOf } from '../data/hexcrawl/overlandMap.js';
import { fitKey, fitPatch, layoutTiles, newTileFit } from './tileLayout.js';
import { linkKey, tileCount } from './positions.js';

export const STATUSES = { active: 'Active', sealed: 'Sealed', destroyed: 'Destroyed', overrun: 'Overrun' };
export const RESULTS = { done: 'Completed', failed: 'Failed', left: 'Not finished' };
const EMPTY = { day: 1, party: null, last: null, mines: {}, towns: {} };
export const overlandOf = (state) => ({ ...EMPTY, ...(state?.overland || {}) });
export const mineState = (ov, n) => ({ status: 'active', visits: [], gates: [], layout: [], ...(ov?.mines?.[n] || {}) });
export const changeMine = (ov, n, patch) => ({ ...ov, mines: { ...ov.mines, [n]: { ...mineState(ov, n), ...patch } } });

/* ---------------- The hexes ---------------- */
const { hexW, hexH, x0, y0 } = OVERLAND;
export const hexCenter = ([c, r]) => [x0 + (r & 1 ? hexW / 2 : 0) + c * hexW, y0 + r * hexH];
/** The hex at a point of the picture: the one whose middle is nearest. */
export function hexAt(x, y) {
  const row = Math.round((y - y0) / hexH);
  let best = null;
  for (let r = row - 1; r <= row + 1; r++) {
    const c = Math.round((x - x0 - (r & 1 ? hexW / 2 : 0)) / hexW), [hx, hy] = hexCenter([c, r]);
    const d = Math.hypot(hx - x, hy - y);
    if (!best || d < best.d) best = { d, hex: [c, r] };
  }
  return best.hex;
}
/** Hexes from one to the other. */
export function hexDistance([c1, r1], [c2, r2]) {
  const q = (c, r) => c - (r - (r & 1)) / 2;
  const dq = q(c1, r1) - q(c2, r2), dr = r1 - r2;
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
}
export const siteAt = (hex) => (hex ? [...MINES, ...TOWNS].find((s) => s.c === hex[0] && s.r === hex[1]) || null : null);
/** Mines with their distance from the Posse, nearest first. Without a Posse, by number. */
export const minesByDistance = (ov) => MINES.map((m) => ({ ...m, away: ov.party ? hexDistance(ov.party, [m.c, m.r]) : null }))
  .sort((a, b) => a.away - b.away || a.n - b.n);
export const nearestTown = (ov, n) => { const m = mineOf(n); return TOWNS.filter((t) => !ov.towns[t.n]?.destroyed).map((t) => ({ ...t, away: hexDistance([m.c, m.r], [t.c, t.r]) })).sort((a, b) => a.away - b.away)[0] || null; };

/** What to show for a Mine: its status, or how the visits went. Once Completed it stays so. */
export function mineMark(ov, n) {
  const { status, visits } = mineState(ov, n);
  if (status !== 'active') return status;
  if (!visits.length) return 'new';
  return visits.some((v) => v.result === 'done') ? 'done' : visits.at(-1).result;
}
export const MARKS = { new: 'Not visited', ...RESULTS, sealed: 'Sealed', destroyed: 'Destroyed', overrun: 'Overrun' };
/** Nobody can go into a Destroyed or Overrun Mine, except the Ruins of Brimstone for the last Mission. */
export const closed = (ov, n) => Number(n) !== 20 && ['destroyed', 'overrun'].includes(mineState(ov, n).status);

/* ---------------- Worlds ---------------- */
export const homeWorld = (w) => (!w || w === 'City of the Ancients' || w === 'Mines' ? 'Mines' : w);
/** Every Gate known in a Mine: { world, tiles } with how many tiles in it is, or null when it was noted by hand. */
export function gatesOf(mine) {
  const by = Object.fromEntries(mine.layout.map((t) => [t.u, t])), deep = (t) => (t ? (t.start ? 0 : 1) + deep(by[t.from]) : 0);
  const found = [];
  for (const t of mine.layout) {
    if (t.from && by[t.from] && homeWorld(by[t.from].world) !== homeWorld(t.world)) found.push({ world: homeWorld(t.world), tiles: deep(by[t.from]) });
    if (t.gate) found.push({ world: homeWorld(t.gate), tiles: deep(t) });
  }
  for (const world of mine.gates) if (!found.some((g) => g.world === world)) found.push({ world, tiles: null });
  return found;
}

/* ---------------- A Mine's saved map ---------------- */
const ROW = ['key', 'name', 'world', 'advanced', 'note', 'passage', 'image', 'start'];
/** The saved tiles as an Adventure, so the same code draws them. */
export function asAdventure(layout) {
  const at = Object.fromEntries(layout.map((t, i) => [t.u, i + 1])), out = { mission: { tiles: layout } };
  layout.forEach((t, i) => { out[fitKey(i + 1)] = fitOf(t, at[t.from]); out[linkKey(i + 1)] = at[t.from] ? [at[t.from]] : []; });
  return out;
}
const fitOf = (t, from) => ({ from: from ?? null, exit: t.exit ?? null, door: t.door ?? null, turn: t.turn || 0, spin: t.spin || 0, dx: t.dx || 0, dy: t.dy || 0, shut: t.shut || [] });

/** The Mine's map with everything explored in this Adventure added to it. */
export function layoutFrom(state, old = []) {
  const rows = state.mission?.tiles || [];
  if (!rows.length) return old;
  const ids = rows.map((row, i) => row.u || `${String(state.mission.id).slice(0, 8)}-${i + 1}`);
  // Another way in than the saved one would be a different Mine.
  if (old.length && !old.some((t) => !t.from && t.u === ids[0])) return old;
  const now = layoutTiles(state).map((t, i) => {
    const fit = state[fitKey(i + 1)] || {}, row = rows[i];
    return { u: ids[i], from: t.from ? ids[t.from - 1] : null, exit: t.exit ?? null, door: fit.door ?? null, turn: t.turn, spin: fit.spin || 0, dx: fit.dx || 0, dy: fit.dy || 0, shut: Array.isArray(fit.shut) ? fit.shut : [],
      ...Object.fromEntries(ROW.filter((k) => row[k] && !(k === 'image' && String(row[k]).startsWith('data:'))).map((k) => [k, row[k]])), ...(row.gate ? { gate: row.gate } : {}) };
  });
  const seen = new Set(ids), all = [...old.filter((t) => !seen.has(t.u)), ...now], out = [], placed = new Set([null]);
  // Every tile after the one it hangs on.
  for (let more = true; more;) { more = false; for (const t of all) if (!placed.has(t.u) && placed.has(t.from)) { out.push(t); placed.add(t.u); more = true; } }
  return out;
}

// Maps saved before the Entrance was a Map Tile of its own: their first tile hangs on its Door.
const ENTRY = { u: 'start', from: null, exit: null, door: null, turn: 0, spin: 0, dx: 0, dy: 0, shut: [], key: 'start', name: 'Mine Entrance', world: 'Mines', start: true };
const withStart = (layout) => (!layout.length || layout.some((t) => t.u === 'start') ? layout : [ENTRY, ...layout.map((t) => (t.from ? t : { ...t, from: 'start', exit: 0 }))]);
function savedLayout(state) {
  const { layout } = mineState(overlandOf(state), state.mission.mine);
  return state.mission.tiles[0]?.u === 'start' ? withStart(layout) : layout;
}

/** Saved tiles that can be explored next: { tile, on } where `on` is the tile number they hang on. */
export function knownWays(state) {
  const m = state.mission;
  if (!m?.mine || !m.saved) return [];
  const layout = savedLayout(state), rows = m.tiles, have = rows.map((r) => r.u);
  if (!rows.length) return layout.filter((t) => !t.from).map((tile) => ({ tile, on: 0 }));
  return layout.filter((t) => t.from && !have.includes(t.u) && have.includes(t.from)).map((tile) => {
    const on = have.indexOf(tile.from) + 1;
    return { tile, on, gate: homeWorld(rows[on - 1].world) !== homeWorld(tile.world) };
  });
}
/** Gates on tiles in play that nobody has been through: { world, on }. */
export const openGates = (state) => (state.mission?.tiles || []).flatMap((t, i) => (t.gate ? [{ world: t.gate, on: i + 1 }] : []));

/** The row of a saved tile, for the Adventure. */
export const knownRow = (tile, depth, cycle = 0) => ({ ...Object.fromEntries(ROW.filter((k) => tile[k]).map((k) => [k, tile[k]])), u: tile.u, cycle, depth, image: tile.image || '', advanced: tile.advanced || '', ...(tile.gate ? { gate: tile.gate } : {}) });
/** Its place. `state` already holds the new row. */
export function knownFit(state, tile, on) {
  const n = tileCount(state);
  return { [fitKey(n)]: fitOf(tile, on || null), [linkKey(n)]: on ? [on] : [] };
}
/**
 * The place of a new tile: never on a doorway that leads to a saved tile. `from` puts it on that
 * tile. Null when every open doorway already leads somewhere known.
 */
export function newWay(state, turn = 0, from = null) {
  const n = tileCount(state), plain = newTileFit(state, turn), before = { ...state, mission: { ...state.mission, tiles: state.mission.tiles.slice(0, -1) } };
  if (n < 2) return plain;
  const taken = new Set(knownWays(before).map(({ tile, on }) => `${on}:${tile.exit}`));
  const fit = plain[fitKey(n)];
  if (!from && !taken.has(`${fit.from}:${fit.exit}`)) return plain;
  const tiles = layoutTiles(before), order = [...new Set([from, fit.from, ...tiles.map((t) => t.n).reverse()].filter(Boolean))];
  for (const at of from ? [from] : order) {
    const exit = tiles[at - 1]?.exits.find((e) => !e.used && !e.shut && !taken.has(`${at}:${e.index}`));
    if (exit) { const next = { ...state, ...plain }; return { ...plain, ...fitPatch(next, n, at, exit.index) }; }
  }
  return from ? { ...plain, [linkKey(n)]: [from] } : null;
}
/** Is there an open doorway that does not lead to a saved tile? */
export function hasNewWay(state) {
  const known = knownWays(state);
  if (!known.length) return true;
  if (!tileCount(state)) return false;
  const taken = new Set(known.map(({ tile, on }) => `${on}:${tile.exit}`));
  return layoutTiles(state).some((t) => t.exits.some((e) => !e.used && !e.shut && !taken.has(`${t.n}:${e.index}`)));
}
/** Cards of the saved map are still on the table's list, so they are not drawn a second time. */
export function drawnTiles(state) {
  const m = state.mission;
  const rows = m.tiles.filter((t) => t.key !== 'start');
  if (!m?.mine || !m.saved) return rows;
  const have = new Set(m.tiles.map((t) => t.u)), cycle = {};
  for (const t of m.tiles) cycle[t.world] = t.cycle ?? 0;
  return [...savedLayout(state).filter((t) => t.key !== 'start' && !have.has(t.u)).map((t) => ({ key: t.key, name: t.name, world: t.world, cycle: cycle[t.world] ?? 0 })), ...rows];
}

/* ---------------- Coming and going ---------------- */
/** The Posse goes into a Mine. A Sealed one becomes Active again. */
export function enterMine(ov, n) {
  const m = mineOf(n);
  if (!m || closed(ov,n)) throw Error('Mine unavailable');
  const { status } = mineState(ov, n);
  return { ...changeMine(ov, n, { status: status === 'sealed' ? 'active' : status }), party: [m.c, m.r], last: m.n };
}
export const visitResult = (end, darkness, objective) => (end === 'win' || (!end && objective && !darkness) ? 'done' : end === 'lose' || darkness ? 'failed' : 'left');
/** `overland` after the Adventure in this Mine is over. */
export function leaveMine(state, result) {
  const ov = overlandOf(state), m = state.mission;
  if (!m?.mine) return state.overland || null;
  const mine = mineState(ov, m.mine);
  const visit = { id: m.id, day: ov.day, title: m.title || 'Exploration', result, tiles: m.tiles.filter((t) => !t.start).length };
  return changeMine(ov, m.mine, { visits: [...mine.visits.filter((v) => v.id !== m.id), visit].slice(-20), layout: m.saved || !mine.layout.length ? layoutFrom(state, savedLayout(state)) : mine.layout });
}

/* ---------------- Notes the Posse shares ---------------- */
export const placeKey = (hex) => { const s = siteAt(hex); return s ? `${s.kind}-${s.n}` : `hex-${hex[0]}-${hex[1]}`; };
/** The hex and name behind a note's key. */
export function placeOf(key) {
  const [kind, a, b] = key.split('-'), s = kind === 'hex' ? null : [...MINES, ...TOWNS].find((x) => x.kind === kind && x.n === Number(a));
  return s ? { hex: [s.c, s.r], name: s.name } : { hex: [Number(a), Number(b)], name: 'Open country' };
}
export const notesAt = (ov, key) => ov?.notes?.[key] || [];
export function addNote(ov, key, note) {
  const text = String(note.text || '').trim().slice(0, 300);
  return text ? { ...ov, notes: { ...ov.notes, [key]: [...notesAt(ov, key), { id: note.id, by: note.by || 'Posse', text, day: ov.day }].slice(-30) } } : null;
}
export function removeNote(ov, key, id) {
  const { [key]: list = [], ...others } = ov.notes || {}, left = list.filter((x) => x.id !== id);
  return { ...ov, notes: left.length ? { ...others, [key]: left } : others };
}
/** Other Worlds found so far, each with the Mines that have a Gate to it. */
export function worldsFound(ov) {
  const out = {};
  for (const m of MINES) for (const g of gatesOf(mineState(ov, m.n))) (out[g.world] ??= []).push({ n: m.n, name: m.name, tiles: g.tiles });
  return Object.entries(out).map(([world, mines]) => ({ world, mines })).sort((a, b) => a.world.localeCompare(b.world));
}

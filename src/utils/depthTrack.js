// The Depth Track as printed (Bryan's photo, Dec 27 2026).
// The app counts steps from the Mine Entrance (0) to Darkness Starts (16). The printed numbers run the other way, 15 to 1.
import { missionById } from '../data/missions.js';

const num = (v) => Number(v) || 0;
const steps = (...printed) => printed.map((n) => 16 - n);
export const PRINTED_TRACK = { trackLength: 16, growingDreadSpaces: steps(15, 11, 6), bloodSpatterSpaces: steps(13, 10, 8, 4, 2) };
const missionOf = (s) => missionById(s?.mission?.card);
const length = (s) => num(s?.trackLength) || 16;

export const spaceName = (at, len = 16) => (at <= 0 ? 'Mine Entrance' : at >= len ? 'Darkness Starts' : String(len - at));
/** For small labels. */
export const shortSpace = (at, len = 16) => (at <= 0 ? 'Entrance' : at >= len ? 'Start' : String(len - at));
/** 0, 1 or 2: the Stage with 7+, 8+ or 9+. A track of another length has no Stages. */
export const stageOf = (at) => (at <= 5 ? 0 : at <= 10 ? 1 : 2);

/** What Hold Back the Darkness needs now: the Stage the Posse is in, unless the Mission fixes it. */
export function holdTarget(s) {
  const m = missionOf(s), base = num(s?.hbtdThreshold) || 7;
  if (typeof m?.hold === 'number') return m.holdBelow && num(s.depth) > num(s.darkness) ? Math.max(base, m.holdBelow) : base;
  return base + (length(s) === 16 && s?.trackLength ? stageOf(num(m?.holdBy === 'darkness' ? s.darkness : s.depth)) : 0);
}

/** Where the Darkness ends after moving forward n spaces (or back, below 0). In one Mission forward is down the track. */
export const moveDarkness = (s, n) => Math.max(0, Math.min(length(s), num(s.darkness) - (missionOf(s)?.flee ? -n : n)));
/** Special spaces it moved onto or over. */
export function crossed(s, from, to) {
  const over = (at) => (to < from ? at < from && at >= to : at > from && at <= to);
  const bs = (s.bloodSpatterSpaces || []).filter(over);
  // Voyage of the Dead: every other space is Growing Dread.
  const all = missionOf(s)?.allDread ? Array.from({ length: length(s) + 1 }, (_, i) => i).filter((i) => i > 0 && i < length(s) && !(s.bloodSpatterSpaces || []).includes(i)) : s.growingDreadSpaces || [];
  return { dread: all.filter(over), blood: bs };
}
/** Did the Darkness win? Usually by reaching the entrance. */
export function darknessWon(s) {
  const m = missionOf(s);
  if (m?.flee) return num(s.darkness) >= length(s);
  return num(s.darkness) <= 0 || (m?.posse === 'up' && num(s.darkness) <= num(s.depth));
}
/** Posse marker after a new Map Tile. */
export function nextDepth(s) {
  const way = missionOf(s)?.posse;
  return Math.max(0, Math.min(length(s), num(s.depth) + (way === 'up' ? -1 : way === 'still' ? 0 : 1)));
}
/** Marker places a Mission starts with. */
export function missionStart(m, heroes, len = PRINTED_TRACK.trackLength) {
  const at = m?.start || {};
  const posse = Array.isArray(at.posse) ? at.posse[Math.min(2, Math.max(0, Math.ceil(heroes / 2) - 1))] : at.posse;
  return { ...(posse ? { depth: len - posse } : {}), ...(at.darkness ? { darkness: len - at.darkness } : {}) };
}

// Preserve printed numbers, omitting spaces outside a shorter custom track.
export function trackForLength(len) {
  const spaces = list => list.map(n => n + len - PRINTED_TRACK.trackLength).filter(n => n > 0 && n < len);
  return {trackLength:len, growingDreadSpaces:spaces(PRINTED_TRACK.growingDreadSpaces),
    bloodSpatterSpaces:spaces(PRINTED_TRACK.bloodSpatterSpaces)};
}

export function resizeTrack(state, len) {
  const old = state.trackLength;
  if (!Number.isInteger(len) || len < 6 || len > 20 || old === len) return null;
  const move = n => n === 0 ? 0 : n + len - old;
  const tiles = state.mission?.tiles || [];
  if ([state.depth,state.darkness,...tiles.map(t => t.depth)].some(n => n > 0 && move(n) <= 0)) return null;
  return {...trackForLength(len),depth:move(state.depth),darkness:move(state.darkness),lastRoll:null,
    ...(state.mission ? {mission:{...state.mission,rev:state.mission.rev+1,
      tiles:tiles.map(t=>t.depth == null ? t : {...t,depth:move(t.depth)})}} : {})};
}

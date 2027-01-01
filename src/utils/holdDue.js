// Is it the start of a new turn, with Hold Back the Darkness still to roll?
import { darknessWon } from './depthTrack.js';
import { survivors } from './battle.mjs';
import { tileCount } from './positions.js';

const fighting = (field) => (field?.groups || []).some((g) => survivors(g).length);
/** What was on the table at the roll. Saved with it. */
export const turnSeen = (state, field) => ({ tiles: tileCount(state), fight: fighting(field) ? field.fightId || 'fight' : null, round: field?.turn?.round || 1 });
/**
 * Due on the first turn, after a Map Tile has been explored and resolved, and in every new round of a Fight.
 * A Fight that breaks out in the middle of a turn is not a new turn until its second round.
 */
export function holdDue(state, field) {
  const m = state?.active && state.mission;
  if (!m || m.pending || darknessWon(state)) return false;
  if (!state.lastRoll) return true;
  const before = state.lastRoll.seen, now = turnSeen(state, field);
  if (!before) return false;
  if (now.tiles > before.tiles) return true;
  return !!now.fight && now.round > (now.fight === before.fight ? before.round : 1);
}

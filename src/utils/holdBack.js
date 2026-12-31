// Hold Back the Darkness. Doubles cause a Depth Event instead of moving the Darkness.
import { missionById } from '../data/missions.js';
import { crossed, holdTarget, moveDarkness } from './depthTrack.js';
import { rollND, rollPeril } from './diceHelpers.js';

export const holdBackDice = async (peril) => (peril ? [await rollPeril(), await rollPeril()] : rollND(2));

/** The Adventure after this roll. A re-roll replaces the last roll: its step of Darkness and its turn are taken back. */
export function holdBack(prev, dice, { rolledBy = 'DM', peril = false, reroll = false, now = Date.now() } = {}) {
  const last = prev.lastRoll;
  const undo = reroll && last?.from !== undefined && last.to === prev.darkness;
  const from = undo ? last.from : prev.darkness;
  const roll = dice[0] + dice[1], double = dice[0] === dice[1] ? dice[0] : null;
  const target = holdTarget({ ...prev, darkness: from }), success = roll >= target;
  const moves = !success && !double;
  const race = missionById(prev.mission?.card)?.id === 'race_for_the_relics'; // The Crimson Hand markers move instead.
  const mission = missionById(prev.mission?.card);
  const back = success && !double && mission?.pushBack;
  const to = back ? moveDarkness({ ...prev, darkness: from }, -1) : moves && !race ? moveDarkness({ ...prev, darkness: from }, mission?.fast || (mission?.lurch && target - roll >= 2) ? 2 : 1) : from;
  // Spaces only trigger while the Darkness moves forward.
  const over = crossed(prev, from, back ? from : to);
  return {
    ...prev, darkness: to, turn: prev.turn + (reroll ? 0 : 1),
    lastRoll: {
      roll, dice, double, threshold: target, success, rolledBy, diceType: peril ? 'peril' : '2d6', timestamp: now, from, to,
      landedOnGD: over.dread.length > 0, landedOnBS: over.blood.length > 0,
    },
  };
}

// Hold Back the Darkness. Doubles cause a Depth Event instead of moving the Darkness.
import { missionById } from '../data/missions.js';
import { rollND, rollPeril } from './diceHelpers.js';

export const holdBackDice = async (peril) => (peril ? [await rollPeril(), await rollPeril()] : rollND(2));

/** The Adventure after this roll. A re-roll replaces the last roll: its step of Darkness and its turn are taken back. */
export function holdBack(prev, dice, { rolledBy = 'DM', peril = false, reroll = false, now = Date.now() } = {}) {
  const last = prev.lastRoll;
  const undo = reroll && last?.from !== undefined && last.to === prev.darkness;
  const from = undo ? last.from : prev.darkness;
  const roll = dice[0] + dice[1], double = dice[0] === dice[1] ? dice[0] : null;
  const success = roll >= prev.hbtdThreshold;
  const moves = !success && !double;
  const to = moves ? Math.max(0, from - (missionById(prev.mission?.card)?.fast ? 2 : 1)) : from;
  const crossed = (spaces) => moves && !!spaces?.some((n) => n < from && n >= to);
  return {
    ...prev, darkness: to, turn: prev.turn + (reroll ? 0 : 1),
    lastRoll: {
      roll, dice, double, threshold: prev.hbtdThreshold, success, rolledBy, diceType: peril ? 'peril' : '2d6', timestamp: now, from, to,
      landedOnGD: crossed(prev.growingDreadSpaces), landedOnBS: crossed(prev.bloodSpatterSpaces),
    },
  };
}

import { explored, progress } from './mission.mjs';
import { darknessWon } from './depthTrack.js';

// Destinations are suggestions only. Never draw, roll or advance on navigation.
export function exploreStep(state, drawer) {
  const m = state.mission;
  const offer = (label, target) => drawer === target ? null : [label, target];
  if (!state.active) return m?.arrival ? offer('Open Town Phase','townPhase') : null;
  if (!m) return offer('Resume adventure','adventure');
  if (m.pending?.card) return offer('Encounter waiting · Review','encounters');
  if (m.pending) return offer('Resolve tile '+m.tiles.length,'map');
  if (darknessWon(state)) return offer('Darkness won · Review mission','adventure');
  if (m.goal && m.goal !== 'free' && progress(m) >= m.target)
    return offer('Objective met · Review mission','adventure');
  return offer(explored(m).length ? 'Continue on map' : 'First tile · Open map','map');
}

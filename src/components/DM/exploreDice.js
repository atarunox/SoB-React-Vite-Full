import { manualRoll } from '../IncomingHits';

// A cancelled tabletop roll must leave the encounter and any Grit cost untouched.
export function exploreDice(count, label, peril = false) {
  try {
    return manualRoll(count, 6, peril ? label + ' · two Peril dice' : label, peril ? 3 : 1);
  } catch (error) {
    if (error.name === 'AbortError') return null;
    throw error;
  }
}

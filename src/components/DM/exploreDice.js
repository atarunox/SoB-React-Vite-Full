import { manualRoll } from '../IncomingHits';

// Only replace dice. Selecting a random card still uses the shuffled deck.
export function withModeDice(manual, draw) {
  try { return draw(manual ? label => manualRoll(1,6,label)[0] : undefined); }
  catch (error) {
    if (error.name === 'AbortError') return undefined;
    throw error;
  }
}

export function scoreDie(manual) {
  if (!manual) return 1 + Math.floor(Math.random()*3);
  try { return manualRoll(1,3,'The Brains · Score Tokens')[0]; }
  catch (error) {
    if (error.name === 'AbortError') return null;
    throw error;
  }
}

// A cancelled tabletop roll must leave the encounter and any Grit cost untouched.
export function exploreDice(count, label, peril = false) {
  try {
    return manualRoll(count, 6, peril ? label + ' · two Peril dice' : label, peril ? 3 : 1);
  } catch (error) {
    if (error.name === 'AbortError') return null;
    throw error;
  }
}

// The Map and Encounter cards of a World, with its twin's when the DM joined them (see PAIRS in themes.js).
import { MAP_DECKS } from '../data/maps/index.js';
import { ENCOUNTER_DECKS } from '../data/encounters/index.js';
import { LIBRARY, NORSE, deckWorlds } from './themes.js';

const EMPTY = [NORSE, LIBRARY]; // not scanned: no borrowing from the Mines
const from = (decks) => (world) => {
  const own = deckWorlds(world).flatMap((w) => decks[w] || []);
  return own.length || EMPTY.includes(world) ? own : decks.Mines;
};
export const mapDeckOf = from(MAP_DECKS);
export const encounterDeckOf = from(ENCOUNTER_DECKS);
/** Goes in the name of a saved pile, so joining two decks starts a fresh one. */
export const deckKey = (world) => world + (deckWorlds(world).length > 1 ? '+' : '');
export const isUnscanned = (world) => EMPTY.includes(world) && !encounterDeckOf(world).length;

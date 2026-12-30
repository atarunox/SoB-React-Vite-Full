// Which Darkness and Growing Dread decks are on the table: the Mines ones, or the Forbidden Fortress ones.
// A Mission keeps the decks of the World it began in, even after a Gate, unless the DM allows theme crossover. `mission.home` is saved at the start.
import { DARKNESS_CARDS } from '../data/darknessCards.js';
import { GROWING_DREAD_CARDS } from '../data/growingDreadCards.js';
import { FORTRESS_DARKNESS, FORTRESS_DREAD } from '../data/fortressDarkness.js';
import { fullDeck } from '../data/deckCopies.js';
import { homeOf } from './threatDraw.js';
import { FORTRESS, crossThemesOn } from './themes.js';

export { FORTRESS };
/** 'Forbidden Fortress' or 'Mines'. */
export const homeDeck = (world, state) => homeOf(world, state?.active && !crossThemesOn(state) ? state.mission?.home : null);
export const darknessDeckFor = (home) => (home === FORTRESS ? FORTRESS_DARKNESS : DARKNESS_CARDS);
export const dreadDeckFor = (home) => (home === FORTRESS ? FORTRESS_DREAD : GROWING_DREAD_CARDS);
const sideOf = (card) => card?.home || 'Mines';
/** The saved pile if it is the right one, or a fresh shuffle of the right deck. Scanned cards have no side. */
export function rightPile(pile, home, fresh) {
  const own = (pile || []).filter((c) => !c.scanned && !c.createdAt);
  return own.length && own.every((c) => sideOf(c) === home) ? pile : fresh();
}
export const drawAny = (cards, random = Math.random) => { const deck = fullDeck(cards); return deck[Math.floor(random() * deck.length)]; };
/** The Growing Dread pile to draw from right now. */
export const freshDread = (pile, home, random = Math.random) => rightPile(pile, home, () => fullDeck(dreadDeckFor(home)).map((c) => [random(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => c));

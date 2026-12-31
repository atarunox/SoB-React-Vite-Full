// Which Darkness and Growing Dread decks are on the table: the Mines, Forbidden Fortress, Spanish Fort or Norse ones.
// A Mission keeps the decks of the World it began in, even after a Gate, unless the DM allows theme crossover. `mission.home` is saved at the start.
import { DARKNESS_CARDS } from '../data/darknessCards.js';
import { GROWING_DREAD_CARDS } from '../data/growingDreadCards.js';
import { FORTRESS_DARKNESS, FORTRESS_DREAD } from '../data/fortressDarkness.js';
import { SPANISH_DARKNESS, SPANISH_DREAD } from '../data/spanishDarkness.js';
import { SCAVENGE_CARDS, SPANISH_SCAVENGE } from '../data/scavengeCards.js';
import { LOOT_DECKS } from '../data/lootDecks.js';
import { fullDeck } from '../data/deckCopies.js';
import { homeOf } from './threatDraw.js';
import { FORTRESS, NORSE, SPANISH, crossThemesOn, themeOf } from './themes.js';

export { FORTRESS, NORSE, SPANISH };
/** 'Mines', 'Forbidden Fortress', 'Spanish Fort' or 'Norse Lands'. */
export const homeDeck = (world, state) => homeOf(world, state?.active && !crossThemesOn(state) ? state.mission?.home : null);
// The Norse decks have not been scanned. They stay empty, and never borrow from another setting.
const DARK = { [FORTRESS]: FORTRESS_DARKNESS, [SPANISH]: SPANISH_DARKNESS, [NORSE]: [] };
const DREAD = { [FORTRESS]: FORTRESS_DREAD, [SPANISH]: SPANISH_DREAD, [NORSE]: [] };
export const darknessDeckFor = (home) => DARK[home] || DARKNESS_CARDS;
export const dreadDeckFor = (home) => DREAD[home] || GROWING_DREAD_CARDS;
export const scavengeDeckFor = (home) => ({ [SPANISH]: SPANISH_SCAVENGE, [NORSE]: [] })[home] || SCAVENGE_CARDS;
/** The Loot deck of a World: its own, or that of its setting. */
export const lootDeckFor = (world, home = themeOf(world)) => LOOT_DECKS[world] || (home === NORSE ? [] : LOOT_DECKS[home]) || LOOT_DECKS.Mines;
export const DECK_LABEL = { [FORTRESS]: 'Fortress ', [SPANISH]: 'Spanish Fort ', [NORSE]: 'Norse ' };
const sideOf = (card) => card?.home || 'Mines';
/** The saved pile if it is the right one, or a fresh shuffle of the right deck. Scanned cards have no side. */
export function rightPile(pile, home, fresh) {
  const own = (pile || []).filter((c) => !c.scanned && !c.createdAt);
  return own.length && own.every((c) => sideOf(c) === home) ? pile : fresh();
}
export const drawAny = (cards, random = Math.random) => { const deck = fullDeck(cards); return deck[Math.floor(random() * deck.length)]; };
/** The Growing Dread pile to draw from right now. */
export const freshDread = (pile, home, random = Math.random) => rightPile(pile, home, () => fullDeck(dreadDeckFor(home)).map((c) => [random(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => c));

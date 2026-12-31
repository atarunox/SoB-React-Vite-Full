import {includedWorld} from './expansions.js';
import { FORTRESS, LIBRARY, NORSE, SPANISH, VALLEY } from './settingNames.js';
// The four campaign settings: Western (the Mines and its OtherWorlds), Forbidden Fortress (Feudal Japan), the Spanish Fort and the
// Norse Lands. A game keeps to the setting its Mission began in. With the DM's "theme crossover" on, World cards can lead into any
// of them, and there its decks are used.
export { FORTRESS, LIBRARY, NORSE, SPANISH, VALLEY };
export const FORTRESS_WORLDS = [FORTRESS, 'Forest of the Dead', 'Belly of the Beast', 'Haunted Castle', 'Fire Caves', 'Deep Forest', 'Island Castle', 'Dark Swamp'];
const HOME = { ...Object.fromEntries(FORTRESS_WORLDS.map((w) => [w, FORTRESS])), [SPANISH]: SPANISH, [VALLEY]: SPANISH, [NORSE]: NORSE, [LIBRARY]: NORSE };
export const SETTING_LABEL = { Mines: 'Western', [FORTRESS]: FORTRESS, [SPANISH]: SPANISH, [NORSE]: 'Norse' };
/** 'Mines', 'Forbidden Fortress', 'Spanish Fort' or 'Norse Lands': whose decks a World uses. */
export const themeOf = (world) => HOME[world] || 'Mines';
/** The home Worlds themselves. There a Gear card is Gear, and an Artifact is their own. */
export const isHomeWorld = (world) => world === 'Mines' || [FORTRESS, SPANISH, NORSE].includes(world);

/** Saved with the shared Adventure. Off unless the DM turns it on. */
export const crossThemesOn = (adventure) => adventure?.crossThemes === true;
// Rules without the Adventure at hand (Threat cards, shop events, decks) read these copies. AdventureContext keeps them right.
let crossing = false;
export const setCrossing = (on) => { crossing = !!on; };
export const isCrossing = () => crossing;

// Two Worlds were printed twice, in different sets. They stay apart unless the DM joins them.
export const PAIRS = [
  { key: 'combineJargono', label: 'Combine the two Jargono decks', worlds: ['Jargono', VALLEY], text: 'the Valley of the Serpent Kings cards and your original Swamps of Jargono' },
  { key: 'combineTarga', label: 'Combine the two Targa decks', worlds: ['Targa Plateau', LIBRARY], text: 'the Norse Targa cards (The Library) and your original Targa Plateau' },
];
let combined = {};
export const setCombined = (state) => { combined = Object.fromEntries(PAIRS.map(({ key }) => [key, state?.[key] === true])); };
const ALIAS = { 'Swamps of Jargono': 'Jargono', Targa: 'Targa Plateau' };
const pairOf = (world) => PAIRS.find((p) => p.worlds.includes(ALIAS[world] || world));
/** The Worlds whose cards are shuffled together for this one: usually only itself. The World you are in comes first. */
export function deckWorlds(world) {
  const pair = pairOf(world);
  if (!pair || !combined[pair.key]) return [world];
  return [world, ...pair.worlds.filter((w) => w !== (ALIAS[world] || world))];
}
/** The World printed in another set with the same tiles and places, joined or not. */
export const twinOf = (world) => pairOf(world)?.worlds.find((w) => w !== (ALIAS[world] || world)) || null;

/** Of these World cards, the ones that belong with `home`. */
export const themeWorlds = (cards, home, cross = crossing) => cards.filter(c=>includedWorld(c)&&(cross||themeOf(c.name??c)===home));
/** For "draw a World card, then an Artifact": castles, caves and forests on Earth give the normal Fortress Artifacts. */
const OWN_ARTIFACTS = [FORTRESS, 'Forest of the Dead', 'Belly of the Beast'];
export const artifactWorlds = (cards, home, cross = crossing) => themeWorlds(cards, home, cross)
  .map((c) => (themeOf(c.name) === FORTRESS && !OWN_ARTIFACTS.includes(c.name) ? { ...c, name: FORTRESS } : c));
/** The OtherWorlds an effect can send you to. */
export const otherWorlds = (home, western, cross = crossing) => {
  const own = { [FORTRESS]: OWN_ARTIFACTS.slice(1), [SPANISH]: [VALLEY], [NORSE]: [LIBRARY] };
  if (!cross) return (own[home] || western).filter(includedWorld);
  return [...western, ...own[FORTRESS], ...(combined.combineJargono ? [] : own[SPANISH]), ...(combined.combineTarga ? [] : own[NORSE])].filter(includedWorld);
};

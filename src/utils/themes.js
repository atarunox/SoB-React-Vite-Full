import {includedWorld} from './expansions.js';
// The two themes: Western (the Mines and its OtherWorlds) and Forbidden Fortress (Feudal Japan and its own).
// A game keeps to the theme its Mission began in. With the DM's "theme crossover" setting on, World cards can
// lead into the other theme, and there its decks are used.
export const FORTRESS = 'Forbidden Fortress';
export const FORTRESS_WORLDS = [FORTRESS, 'Forest of the Dead', 'Belly of the Beast', 'Haunted Castle', 'Fire Caves', 'Deep Forest', 'Island Castle', 'Dark Swamp'];
/** 'Forbidden Fortress' or 'Mines': whose decks a World uses. */
export const themeOf = (world) => (FORTRESS_WORLDS.includes(world) ? FORTRESS : 'Mines');

/** Saved with the shared Adventure. Off unless the DM turns it on. */
export const crossThemesOn = (adventure) => adventure?.crossThemes === true;
// Rules without the Adventure at hand (Threat cards, shop events) read this copy. ThemeSync keeps it right.
let crossing = false;
export const setCrossing = (on) => { crossing = !!on; };
export const isCrossing = () => crossing;

/** Of these World cards, the ones that belong with `home`. */
export const themeWorlds = (cards, home, cross = crossing) => cards.filter(c=>includedWorld(c)&&(cross||themeOf(c.name??c)===home));
/** For "draw a World card, then an Artifact": castles, caves and forests on Earth give the normal Fortress Artifacts. */
const OWN_ARTIFACTS = [FORTRESS, 'Forest of the Dead', 'Belly of the Beast'];
export const artifactWorlds = (cards, home, cross = crossing) => themeWorlds(cards, home, cross)
  .map((c) => (themeOf(c.name) === FORTRESS && !OWN_ARTIFACTS.includes(c.name) ? { ...c, name: FORTRESS } : c));
/** The OtherWorlds an effect can send you to. */
export const otherWorlds = (home, western, cross = crossing) => (cross ? [...western, ...OWN_ARTIFACTS.slice(1)] : home === FORTRESS ? OWN_ARTIFACTS.slice(1) : western).filter(includedWorld);

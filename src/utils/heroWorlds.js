// Which Hero classes a game allows. The DM's choice is shared through the Adventure.
// "Adventures" Heroes (Vikings, Conquistadors and so on) belong to neither world,
// so they are always offered.
import { HEROES } from '../data/heroes.js';

export const HERO_WORLDS = ['Western', 'Forbidden Fortress'];
const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  .replace(/^bandido$/, 'bandida').replace(/^usmarshall$/, 'usmarshal').replace(/^lawman$/, 'lawman')
  .replace(/^sorceress$/, 'sorcerer').replace(/^travellingmonk$/, 'travelingmonk');

/** The group a class is printed in, or null for a custom class. */
export const worldOf = (heroClass) => Object.keys(HEROES).find((world) =>
  Object.keys(HEROES[world]).some((name) => keyOf(name) === keyOf(heroClass))) || null;

/** Allowed unless the DM turned it off, so games already running do not change. */
export const crossWorldOn = (adventure) => adventure?.crossWorldHeroes !== false;
export const heroWorldOf = (adventure) => (HERO_WORLDS.includes(adventure?.heroWorld) ? adventure.heroWorld : HERO_WORLDS[0]);

const allowed = (world, adventure) => crossWorldOn(adventure) || !HERO_WORLDS.includes(world) || world === heroWorldOf(adventure);
export const heroCategories = (adventure) => Object.keys(HEROES).filter((world) => allowed(world, adventure));

/** Heroes already in the Posse that the setting would not allow today. They are never removed. */
export const outsideHeroes = (heroes, adventure) => (heroes || []).filter((h) => h && !allowed(worldOf(h.heroClass || h.class), adventure));

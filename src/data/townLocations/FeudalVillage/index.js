// The Feudal Village: twelve Locations. The first six are the Forbidden Fortress core set.
import * as core from './core.js';
import { teaHouse } from './teaHouse.js';
import { brotherhoodTemple, gamblingParlor, sacredGarden, samuraiLord, villageCamp, westernTradingPost } from './expanded.js';
import { spread } from './build.js';

const list = [core.houseOfHealing, core.swordsmith, core.tavern, core.guardHouse, core.shrine, core.villageMarket,
  teaHouse, samuraiLord, gamblingParlor, sacredGarden, brotherhoodTemple, westernTradingPost];
const whole = (l) => ({ ...l, town: 'FeudalVillage', type: 'Shop', printed: l.events, events: spread(l.events) });
/** Every Location, with one event for each 2D6 result. */
export const FEUDAL_LOCATIONS = list.map(whole);
/** The Camp Site is always there, and is never a Random Location. */
export const VILLAGE_CAMP = whole(villageCamp);
const everywhere = [...FEUDAL_LOCATIONS, VILLAGE_CAMP];
/** In the order of the core Village map (1 House of Healing ... 6 Village Market). */
export const FEUDAL_VILLAGE_IDS = FEUDAL_LOCATIONS.map((l) => l.id);
export const FEUDAL_CORE_IDS = FEUDAL_VILLAGE_IDS.slice(0, 6);
export const feudalLocation = (id) => everywhere.find((l) => l.id === id) || null;
/** Every item, token, upgrade and service sold here. */
export const FEUDAL_ENTRIES = everywhere.flatMap((l) => l.tabs.flatMap((t) => t.entries.map((e) => ({ ...e, shopId: l.id }))));
export const feudalEntry = (id) => FEUDAL_ENTRIES.find((e) => e.id === id) || null;
/** Upgrades and items that can be bought, for the item search and saved Heroes. */
export const FEUDAL_GOODS = FEUDAL_ENTRIES.filter((e) => e.type === 'gear' || e.type === 'upgrade');

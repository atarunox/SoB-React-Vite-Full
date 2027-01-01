// What the Specialty Town in play changes. It is saved with the shared adventure,
// so every phone in Town sees the same prices, closed Locations and offers.
//   townType, townToday [event names], townLasting [event names],
//   townDestroyed [shop ids], townOffers, townBought, townPriceUp (Gold added to every price)
import { LOCATIONS, mapTown } from './overlandTowns.js';
import { TOWN_TYPES } from '../data/townTypes.js';
import { VILLAGE_TYPES } from '../data/townLocations/FeudalVillage/villageTypes.js';
import { FEUDAL_VILLAGE_IDS } from '../data/townLocations/FeudalVillage/index.js';
import { VILLAGE_SIZES, VILLAGE_TYPE_ROLL } from '../data/townLocations/FeudalVillage/expanded.js';
import { MISSIONS } from '../data/missions.js';
import { FORTRESS, NORSE, SPANISH, homeDeck } from './homeDecks.js';
import { CAMPS } from '../data/campSets.js';

/** The Trederran Strike Team goes back to its Camp. */
const STRIKE_MISSIONS = new Set(MISSIONS.filter((m) => m.pack === 'Trederran Strike Team').map((m) => m.id));
/** Which Town the Heroes are in: 'frontier', 'wastes', 'feudal', or a Camp: 'camp' (Trederran), 'vikingCamp' or 'conquistadorCamp'. The DM can pick one, or it follows the World and the Mission. */
export function townKind(adventure, world) {
  if (Object.hasOwn(TOWN_KINDS, adventure?.townKind ?? '')) return adventure.townKind;
  if (!adventure?.camp && adventure?.overland?.camp && !adventure.overland.camp.ended && !adventure.active) return 'camp';
  if (STRIKE_MISSIONS.has(adventure?.mission?.card)) return 'camp';
  if (['Blasted Wastes', 'Canyons', 'The Canyons'].includes(world)) return 'wastes';
  const home = homeDeck(world, adventure);
  return { [FORTRESS]: 'feudal', [NORSE]: 'vikingCamp', [SPANISH]: 'conquistadorCamp' }[home] || 'frontier';
}
export const TOWN_KINDS = { frontier: 'Frontier Town', wastes: 'Blasted Wastes Town', feudal: 'Feudal Village', ...Object.fromEntries(Object.values(CAMPS).map((c) => [c.town, c.name])) };

/** Puts a Village together: Random Locations for its size, with what its type always or never has. */
export function buildVillage(size, typeId, random = Math.random) {
  const type = VILLAGE_TYPES[typeId], sizes = ['small', 'medium', 'large'];
  // A Fishing Village is one size smaller. A Trading Port has the tall ship as an extra Location.
  const real = type?.smaller ? sizes[Math.max(0, sizes.indexOf(size) - 1)] : size;
  const count = VILLAGE_SIZES[real].locations - (type?.smaller && size === 'small' ? 1 : 0);
  const extra = typeId === 'tradingPort' ? ['westernTradingPost'] : [], out = (type?.always || []).filter((id) => !extra.includes(id));
  const left = FEUDAL_VILLAGE_IDS.filter((id) => !out.includes(id) && !extra.includes(id) && !(type?.never || []).includes(id));
  while (out.length < count && left.length) out.push(...left.splice(Math.floor(random() * left.length), 1));
  return { villageSize: real, villageLocations: [...out, ...extra] };
}
export const rollVillageType = (total) => VILLAGE_TYPE_ROLL[total] || null;

/** Clears the day, or the whole Town Stay. */
export const newTownDay = { townDaily: null, townToday: [] };
export const noTown = { ...newTownDay, townType: null, townLasting: [], townDestroyed: [], townOffers: [], townBought: [], townVisitCounts: {}, townPriceUp: 0, villageSize: null, villageLocations: null };

export function townRules(adventure) {
  // Hexcrawl: a Town on the Overland Map keeps its type and its own Locations.
  const here = mapTown(adventure), own = here?.town.locations || null, ours = here ? [...here.town.built, ...here.town.builds.map((b) => b.id)] : [];
  const typeId = adventure?.townType || here?.town.type || null;
  const type = TOWN_TYPES[typeId] || VILLAGE_TYPES[typeId] || null;
  const village = Array.isArray(adventure?.villageLocations) ? adventure.villageLocations : null, notHere = (id) => !!village && FEUDAL_VILLAGE_IDS.includes(id) && !village.includes(id);
  const inPlay = new Set([...(adventure?.townToday || []), ...(adventure?.townLasting || [])]);
  const has = (name) => !!type && inPlay.has(name);
  const destroyed = adventure?.townDestroyed || [];
  const discount = type?.name === 'Mining Town' && !has('Blast Mining Accident');
  return {
    type, typeId, has, destroyed, here,
    /** Hexcrawl: this Town never had it, or it is gone for good. */
    absent: (shopId) => notHere(shopId) || !!own && LOCATIONS.includes(shopId) && !own.includes(shopId),
    /** Why a Location cannot be visited in this Town, or null. */
    closed: (shopId) => (type?.never?.includes(shopId) ? `${type.name} never has this Location.` : notHere(shopId) ? 'This Village does not have that Location.' : destroyed.includes(shopId) ? 'This Location is closed or destroyed.'
      : own && LOCATIONS.includes(shopId) && !own.includes(shopId) ? `${here.name} does not have this Location.` : null),
    price(shopId, cost, item = null) {
      // Villages: cheaper Side Bag Tokens, Outlaw Warlord prices, and 2 less Dark Stone.
      if (type?.feudal && cost && typeof cost !== 'string') {
        const c = typeof cost === 'object' ? { ...cost } : { gold: cost };
        if (typeId === 'mountain' && item?.grantsToken && c.gold) c.gold = Math.max(0, c.gold - 10);
        if (typeId === 'outlawHaven' && shopId === 'samuraiLord' && c.gold) c.gold = Math.max(0, c.gold - 100);
        if (type.stoneDiscount && Number(c.darkStone) > 0) c.darkStone = Math.max(1, c.darkStone - type.stoneDiscount);
        cost = typeof cost === 'object' ? c : c.gold;
      }
      const delta = discount && shopId === 'generalStore' ? -25 : type?.name === 'River Town' ? 10 : 0, up = Number(adventure?.townPriceUp) || 0;
      const built = ours.includes(shopId);
      if ((!delta && !up && !built) || cost == null || typeof cost === 'string') return cost;
      const gold = Number(typeof cost === 'object' ? cost.gold : cost) || 0;
      if (gold <= 0) return cost;
      let next = (delta < 0 ? Math.max(Math.min(gold, 25), gold + delta) : gold + delta) + up;
      // The Posse built it: $25 or 10% off, whichever is more, but never below $25.
      if (built) next = Math.max(Math.min(next, 25), next - Math.max(25, Math.floor(next / 10)));
      return typeof cost === 'object' ? { ...cost, gold: next } : next;
    },
    darkStone: type?.darkStone ? (has('Dark Stone Overflowing') ? 100 : type.darkStone) : null,
    goods: (shopId) => (type?.goodsAt === shopId ? type.goods : []),
    eventDice: type?.name === 'Mining Town' ? 2 : 1,
    corruptionPerDay: has('Tainted Well') ? 2 : 1,
    supplyExtra: has('“Oh, They’ll Pay!”') ? 200 : 100,
    plagueDelta: has('Dire Strain') ? -1 : 0,
    noPlague: has('Seen the Worst of It'),
    size: adventure?.villageSize || 'medium', village,
    printedPrice: has('“I’ve Got Just What You Need.”'),
  };
}

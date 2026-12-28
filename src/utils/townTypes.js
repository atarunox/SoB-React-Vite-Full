// What the Specialty Town in play changes. It is saved with the shared adventure,
// so every phone in Town sees the same prices, closed Locations and offers.
//   townType, townToday [event names], townLasting [event names],
//   townDestroyed [shop ids], townOffers, townBought, townPriceUp (Gold added to every price)
import { LOCATIONS, mapTown } from './overlandTowns.js';
import { TOWN_TYPES } from '../data/townTypes.js';

/** Clears the day, or the whole Town Stay. */
export const newTownDay = { townDaily: null, townToday: [] };
export const noTown = { ...newTownDay, townType: null, townLasting: [], townDestroyed: [], townOffers: [], townBought: [], townVisitCounts: {}, townPriceUp: 0 };

export function townRules(adventure) {
  // Hexcrawl: a Town on the Overland Map keeps its type and its own Locations.
  const here = mapTown(adventure), own = here?.town.locations || null, ours = here ? [...here.town.built, ...here.town.builds.map((b) => b.id)] : [];
  const typeId = adventure?.townType || here?.town.type || null;
  const type = TOWN_TYPES[typeId] || null;
  const inPlay = new Set([...(adventure?.townToday || []), ...(adventure?.townLasting || [])]);
  const has = (name) => !!type && inPlay.has(name);
  const destroyed = adventure?.townDestroyed || [];
  const discount = type?.name === 'Mining Town' && !has('Blast Mining Accident');
  return {
    type, typeId, has, destroyed, here,
    /** Hexcrawl: this Town never had it, or it is gone for good. */
    absent: (shopId) => !!own && LOCATIONS.includes(shopId) && !own.includes(shopId),
    /** Why a Location cannot be visited in this Town, or null. */
    closed: (shopId) => (type?.never?.includes(shopId) ? `${type.name} never has this Location.` : destroyed.includes(shopId) ? 'This Location is closed or destroyed.'
      : own && LOCATIONS.includes(shopId) && !own.includes(shopId) ? `${here.name} does not have this Location.` : null),
    price(shopId, cost) {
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
    printedPrice: has('“I’ve Got Just What You Need.”'),
  };
}

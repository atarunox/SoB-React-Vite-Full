// What the Specialty Town in play changes. It is saved with the shared adventure,
// so every phone in Town sees the same prices, closed Locations and offers.
//   townType, townToday [event names], townLasting [event names],
//   townDestroyed [shop ids], townOffers, townBought, townPriceUp (Gold added to every price)
import { TOWN_TYPES } from '../data/townTypes.js';

/** Clears the day, or the whole Town Stay. */
export const newTownDay = { townDaily: null, townToday: [] };
export const noTown = { ...newTownDay, townType: null, townLasting: [], townDestroyed: [], townOffers: [], townBought: [], townVisitCounts: {}, townPriceUp: 0 };

export function townRules(adventure) {
  const type = TOWN_TYPES[adventure?.townType] || null;
  const inPlay = new Set([...(adventure?.townToday || []), ...(adventure?.townLasting || [])]);
  const has = (name) => !!type && inPlay.has(name);
  const destroyed = adventure?.townDestroyed || [];
  const discount = type?.name === 'Mining Town' && !has('Blast Mining Accident');
  return {
    type, has, destroyed,
    /** Why a Location cannot be visited in this Town, or null. */
    closed: (shopId) => (type?.never?.includes(shopId) ? `${type.name} never has this Location.` : destroyed.includes(shopId) ? 'This Location is closed or destroyed.' : null),
    price(shopId, cost) {
      const delta = discount && shopId === 'generalStore' ? -25 : type?.name === 'River Town' ? 10 : 0, up = Number(adventure?.townPriceUp) || 0;
      if ((!delta && !up) || cost == null || typeof cost === 'string') return cost;
      const gold = Number(typeof cost === 'object' ? cost.gold : cost) || 0;
      if (gold <= 0) return cost;
      const next = (delta < 0 ? Math.max(Math.min(gold, 25), gold + delta) : gold + delta) + up;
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

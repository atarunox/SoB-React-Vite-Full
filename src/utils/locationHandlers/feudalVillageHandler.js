// Joins the Feudal Village rules (feudalVillage.js) to the Town screen: Town state, closed Locations and decks.
import { advanceDarkness, destroyLocation, ejectHero, eventFlags, loadTownState, patchStayMods, saveTownState, setEventFlags } from '../townState';
import { FEUDAL_VILLAGE_IDS, feudalLocation } from '../../data/townLocations/FeudalVillage/index.js';
import { drawArtifactFromWorld, drawWorldCardAndArtifact } from './worldCardDraw';
import { offerGritReroll } from '../diceHelpers';
import { FORTRESS } from '../themes.js';
import { runVillageEvent } from './feudalVillage.js';

/**
 * io: { shopId, heroId, getHero(id), updateHero(id, patchOrFn), heroesHere(), posse(), roll, promptChoice, promptNumber,
 *   village: { typeId, size, standing [ids still open], has(eventName), close([ids]), price(cost, entry), drawGear(), drawArtifact(world) } }
 */
export function villageContext(io) {
  const { shopId, heroId, village = {} } = io;
  const flags = () => loadTownState().flags || {};
  const standing = () => (village.standing || FEUDAL_VILLAGE_IDS);
  const closeIds = (ids) => { ids.forEach(destroyLocation); village.close?.(ids); };
  const outOfTown = (ids) => ids.forEach((id) => io.updateHero(id, { chosenLocation: null, isDone: true }));
  return {
    shopId, size: village.size || 'medium', typeId: village.typeId || null, price: village.price, typeToday: village.has,
    getHero: () => io.getHero(heroId), updateHero: (p) => io.updateHero(heroId, p), getOther: io.getHero, updateOther: io.updateHero,
    posse: io.posse, heroesHere: io.heroesHere, roll: io.roll, promptChoice: io.promptChoice,
    promptNumber: async (label, opts) => Number(await io.promptNumber(label, opts)) || 0,
    get flags() { return eventFlags(loadTownState(), shopId); },
    setFlags: (patch) => setEventFlags(shopId, patch),
    // "for the rest of this Town Stay": some belong to the Hero, the others to the Location.
    stay: (key) => flags()[/^group_/.test(key) ? `fv_${key}_${heroId}` : `fv_${shopId}_${key}`],
    setStay: (key, value) => { const s = loadTownState(); saveTownState({ ...s, flags: { ...s.flags, [/^group_/.test(key) ? `fv_${key}_${heroId}` : `fv_${shopId}_${key}`]: value } }); },
    gritReroll: async (rolls) => (eventFlags(loadTownState(), shopId).noRerolls ? rolls : (await offerGritReroll(rolls, io.getHero(heroId), { promptChoice: io.promptChoice, updateHero: io.updateHero, heroId, sides: 6 })).rolls),
    close: () => closeIds([shopId]),
    destroyRandom: () => { const left = standing().filter((id) => id !== shopId), id = left[Math.floor(Math.random() * left.length)]; if (id) closeIds([id]); return id ? feudalLocation(id).name : null; },
    /** One spot lower (-1) or higher (+1) on the Town Map. */
    destroyNext: (by) => { const all = standing(), id = all[(all.indexOf(shopId) + by + all.length) % all.length]; if (id && id !== shopId) closeIds([id]); return id && id !== shopId ? feudalLocation(id).name : null; },
    track: (n) => advanceDarkness(loadTownState(), n, feudalLocation(shopId).name),
    skipTownEvent: () => patchStayMods({ skipNextTownEvent: true }),
    hazardMod: (n) => patchStayMods({ hazardRollMod: (Number(loadTownState().stayMods?.hazardRollMod) || 0) + n }),
    endVisit: (ids) => outOfTown(ids || [heroId]),
    fleeTown: () => { ejectHero(heroId); outOfTown([heroId]); },
    drawArtifact: async (world, other = false) => {
      if (world) { const artifact = village.drawArtifact?.(world) || drawArtifactFromWorld(world); return artifact && { artifact, world }; }
      const { artifact, worldName } = drawWorldCardAndArtifact(FORTRESS, other);
      return artifact ? { artifact, world: worldName } : null;
    },
    drawGear: async () => village.drawGear?.() || null,
  };
}

/** The Location Event handler for one Village Location. */
export const handleFeudalVillageEvent = (shopId) => async (ctx = {}) => {
  const heroId = ctx.getActiveHeroId?.(), roll = ctx.forcedRoll;
  if (!heroId) return { actions: [], log: [] };
  const at = feudalLocation(shopId).events.find((e) => e.roll === roll);
  const log = await runVillageEvent(villageContext({
    shopId, heroId, getHero: ctx.getHeroById || ctx.getHero, updateHero: ctx.updateHero, heroesHere: () => ctx.getHeroesAtShop?.(shopId) || [], posse: () => ctx.listAllTownHeroes?.() || [],
    roll: ctx.roll, promptChoice: ctx.promptChoice, promptNumber: ctx.promptNumber, village: ctx.village,
  }), roll);
  await ctx.promptChoice?.(`${at.name}\n\n${log.join('\n')}`, [{ label: 'Continue' }]);
  return { actions: [], townState: ctx.townState, log, eventRoll: roll, eventIndex: Math.max(0, roll - 2) };
};

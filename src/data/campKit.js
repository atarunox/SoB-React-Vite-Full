// Builds the entries of a Camp. The same shape as in trederranCamp.js, and every id starts with a prefix of 5 letters.
//   hero   only these classes. kw: only Heroes with this Keyword. viking: any Viking Hero.
//   group  entries that share one limit. one: only one of this group at a time, and a new one replaces it.
//   perDay the limit starts again each Day. stock: how many there are for the whole Campaign.
//   needsUpgrade: a Camp Upgrade that must be there first. replaces: one that goes away.
export const FREE = {}, GRIT = { grit: 1 };
export const G = (gold, darkStone) => ({ gold, darkStone }), S = (darkStone) => ({ darkStone }), P = (pelts, gold) => ({ ...(gold && { gold }), pelts });
export function kit(prefix, world) {
  const make = (at, tab, kind) => (id, name, cost, text, more = {}) => ({ id: prefix + id, name, at, tab, kind, cost: typeof cost === 'number' ? { gold: cost } : cost, text: [].concat(text), ...more });
  const token = (at, tab) => (id, type, cost, more) => make(at, tab, 'token')(id, type + ' Token', cost, `Gain 1 ${type} Token.`, { token: type, ...more });
  const goods = (at, tab) => (id, name, cost, slot, tags, weight, upgradeSlots, effects, more = {}) => {
    const { stone = 0, twoHanded = false, ...rest } = more, gold = typeof cost === 'number' ? cost : cost.gold || 0;
    return make(at, tab, 'item')(id, name, cost, effects, { ...rest, item: { id: prefix + id, name, type: 'gear', slot, tags: [world, ...tags], weight, upgradeSlots, twoHanded, darkStone: stone, value: gold, effects: [].concat(effects) } });
  };
  const forge = (at, tab) => (id, name, cost, attachTo, slotsNeeded, effects, more = {}) => {
    const { stone = 0, mods, tags = ['Dark Stone'], ...rest } = more;
    return make(at, tab, 'upgrade')(id, name, cost, effects, { ...rest, upgrade: { id: prefix + id, name, type: 'upgrade', tags: ['Upgrade', ...tags], attachTo, slotsNeeded, darkStone: stone, effects: [].concat(effects), ...(mods && { mods }) } });
  };
  return { make, token, goods, forge };
}
export const LEVELS = { 2: { gold: 300 }, 3: { gold: 600 }, 4: { gold: 1200 } }, STONE_LEVELS = { 2: { darkStone: 4 }, 3: { darkStone: 8 }, 4: { darkStone: 12 } };
/** What is printed the same in both Camps of the core sets. */
export const FIRE_BONUS = { 2: ['Each Camp Stay starts on the 00 space of the Dark of Night Track.'], 3: ['Each Camp Stay starts on the 000 space of the Dark of Night Track.'], 4: ['Exorcising Madness rolls here are +1.', 'Ignore the first failed Hold Back the Darkness roll in each Adventure.'] };
export const WATCH_BONUS = 'Roll up to 8 dice to Stand Watch. With 5 or more and none of them your number, the Dark of Night Track does not move today.';
export const SUPPLY_BONUS = ['Every other Location Level costs $150 less for each Hero.', 'A Location that would be Destroyed is safe on the D6 roll of 4+ (no Grit).'];
export const HEALER_BONUS = { 2: ['All Heroes are +1 Health and +1 Sanity.'], 3: ['Field Surgery has no limit per Day.', 'All Heroes are +2 Health.'], 4: ['Field Surgery rolls here are +1.', 'All Heroes are +1 Corruption Resistance.'] };
export const FORGE_BONUS = { 2: ['Everything here that costs Dark Stone costs 2 less.'], 3: ['Once per Camp Stay, the Heroes may ignore a Daily Event just rolled.'], 4: ['Hand Weapons, Bows and Guns with a filled Upgrade Slot are +1 Damage. Any other Item with one is +1 Health.'] };
export const SURGERY = ['Choose an Injury or Mutation and roll a D6.', '0: Dead. 1: not Healed, and lose 1 Health permanently. 2-3: not Healed. 4-5: Healed. 6+: Healed, and gain +1 Health.'];
export const EXORCISE = ['Choose a Madness and roll a D6.', '0: Dead. 1: not Healed, and lose 1 Sanity permanently. 2-3: not Healed. 4-5: Healed. 6+: Healed, and gain +1 Sanity.'];
export const WATCH = ['Choose a number from 1 to 6 and roll up to 5 dice (no Grit).', 'Each die that is not your number: gain $25. Each die that is: take D6 Wounds, ignoring Defense.'];
export const campGrows = (build) => [
  build('growing', 'Growing Camp', FREE, ['Ignore the first doubles rolled for the Dark of Night in each Camp Stay.', 'All Heroes are +2 Sanity.', 'Needs every Location at Level II or higher.'], { level: 2, needsLevel: ['all', 2] }),
  build('thriving', 'Thriving Camp', FREE, ['Ignore the first 1 rolled for the Dark of Night in each Camp Stay.', 'All Heroes are +2 Health.', 'Needs every Location at Level III or higher.'], { level: 3, needsLevel: ['all', 3] }),
  build('legendary', 'Legendary Camp', FREE, ['Ignore the first 1 rolled for the Dark of Night each Day.', 'All Heroes are +1 Max Grit, and start each Adventure and Camp Stay with 1 extra Grit.', 'Needs every Location at Level IV.'], { level: 4, needsLevel: ['all', 4] })];
export const day = (roll, name, flavor, effect, run) => ({ roll, name, flavor, effect, ...run });

// Short ways to write down the Feudal Village boards.
export const ev = (roll, name, lore, effect = 'No Event.') => {
  const [from, to] = [].concat(roll).length > 1 ? roll : [[].concat(roll)[0], [].concat(roll)[0]];
  return { from, to, name, lore, effect };
};
/** The app reads one entry for each 2D6 result. */
export const spread = (list) => list.flatMap(({ from, to, ...e }) => Array.from({ length: to - from + 1 }, (_, i) => ({ roll: from + i, ...e })));
const gold = (cost) => (typeof cost === 'number' ? { gold: cost } : cost);
export const good = (id, name, slot, tags, cost, effects, rest = {}) => ({
  id: 'fv_' + id, name, type: 'gear', slot, tags: ['Feudal', ...tags], cost: gold(cost), effects: [].concat(effects), weight: 0, upgradeSlots: 0, twoHanded: false,
  darkStone: rest.stone || false, ...rest, ...(rest.only && { restrictions: [...(rest.restrictions || []), `${rest.only.join(' or ')} Only`] }) });
export const token = (id, type, cost, name = type, slot = 'Side Bag') => ({ id: 'fv_' + id, name, category: 'TokenPurchase', type: 'token', slot, tags: ['Tokens'], cost: gold(cost), effects: [`Gain 1 ${type} Token.`], grantsToken: { type, amount: 1 } });
export const forge = (id, name, cost, attachTo, slotsNeeded, effects, rest = {}) => ({
  id: 'fv_' + id, name, type: 'upgrade', cost: gold(cost), attachTo, slotsNeeded, tags: ['Upgrade', ...(rest.tags || ['Dark Stone'])], effects: [].concat(effects), rules: { uniquePerItem: true }, ...rest });
/**
 * cost: a number, { gold, darkStone }, or a text for a price that is rolled. limit: printed limit.
 * only: Keywords, one of which is needed. boost: what lasts for the next Adventure (text, or { text, mods }).
 */
export const svc = (id, name, cost, limit, text, rest = {}) => ({
  id: 'fv_' + id, name, category: 'Service', type: 'Service', tags: ['Service'], cost: gold(cost), limit, description: rest.only ? `${rest.only.join(' or ')} Heroes only.` : '',
  rules: { text: [].concat(text) }, ...rest });
export const tab = (id, label, entries) => ({ id, label, entries });
export const horse = (id, name, cost, effects, rest) => good(id, name, 'Transport', ['Animal', 'Transport'], cost, effects, { transport: { type: 'Horse' }, limit: 'One Transport per hero', ...rest });

// The one place that reads a hero's Injuries, Madness and Mutations.
// Saved entries come in several shapes and older ones have no effects, so
// anything named on a chart takes its effects and rules from the chart.
import { withConditionAppended } from './mergeConditions.js';
import { calculateCurrentStats } from './calculateStats.js';
import { getConditionRules } from './conditionRules.js';
import { equippedItems } from './items.js';
import { activeConditions, CHARTS, chartEntry, conditionMax } from './conditionList.js';

export { activeConditions, CHARTS, chartEntry, conditionMax };

export const MUTATION_OWED = 'Mutation — Roll Needed';
const TYPES = { injury: 'Injury', madness: 'Madness', mutation: 'Mutation' };
const idOf = (hero) => hero?.id || hero?.localId;

/** Max Grit with Upgrades, levels, gear and conditions. */
export const maxGritOf = (hero) => Math.max(0, Number(calculateCurrentStats(hero || {}).stats.Grit) || 0);

/** Willpower target as text. "7+" when the hero gets no save against Corruption. */
export function willpowerOf(hero) {
  if (getConditionRules(hero).noWillpowerVsCorruption) return '7+';
  return String(calculateCurrentStats(hero || {}).stats.Willpower ?? '5+');
}

/** Dice in a skill test and what each result becomes ("-1 to all Skill Test rolls"). */
export function skillTest(hero) {
  const rules = getConditionRules(hero || {});
  return {
    dice: (n) => Math.max(1, n + rules.skillDiceDelta),
    result: (roll) => Math.max(1, roll + rules.skillTestsDelta),
  };
}

export function isDead(hero) {
  const list = activeConditions(hero).filter((c) => c.fromChart);
  const mutations = list.filter((c) => c.type === 'Mutation').map((c) => c.name);
  // "A Hero that ever rolls the same Mutation twice is Dead."
  return list.some((c) => c.rules.heroDead) || new Set(mutations).size < mutations.length;
}

/** Chart rolls still owed: from Corruption overflow and from Town events. */
export function owedRolls(hero) {
  const overflow = (hero?.mutations ?? []).filter((m) => m && m.name === MUTATION_OWED && !m.removed);
  return [
    ...overflow.map(() => ({ type: 'Mutation', source: 'Corruption' })),
    ...(Array.isArray(hero?.chartRolls) ? hero.chartRolls : []),
  ];
}

/** Record a roll the hero must still make. Returns a patch, or null for other charts. */
export function owePatch(hero, chart, source = 'Town') {
  const type = TYPES[String(chart).toLowerCase()];
  if (!type) return null;
  return { chartRolls: [...(Array.isArray(hero?.chartRolls) ? hero.chartRolls : []), { type, source }] };
}

/** D66, or D3x10+D3 with Internal Bleeding (Injury) or Delusions (Madness). */
export function rollChart(hero, type, random = Math.random) {
  const low = getConditionRules(hero || {}).lowRolls.has(type);
  const die = () => 1 + Math.floor(random() * (low ? 3 : 6));
  return die() * 10 + die();
}

/**
 * The chart result for a roll. Injury and Madness: a result the hero already has
 * moves up the chart to the next lower number. Mutation: rolling one twice is death.
 */
export function chartResult(hero, type, roll) {
  const chart = [...CHARTS[type]].sort((a, b) => a.roll - b.roll);
  const at = chart.findIndex((e) => e.roll === Number(roll));
  if (at < 0) return null;
  const has = (e) => activeConditions(hero).some((c) => c.type === type && c.name === e.name);
  if (type === 'Mutation') return { entry: chart[at], twice: has(chart[at]) };
  let i = at;
  while (i > 0 && has(chart[i])) i--;
  return { entry: chart[i], moved: i !== at ? chart[at].name : null };
}

/** Everything that changes on the hero when a result is taken. */
export function inflictPatch(hero, type, entry, id = globalThis.crypto?.randomUUID?.() ?? String(Date.now())) {
  const condition = {
    id: `${type.toLowerCase()}_${id}_${entry.roll}`, type, roll: entry.roll, name: entry.name,
    flavor: entry.flavor, effectText: entry.effect, addedAt: Date.now(),
    ...(/until the (end of the|start of your next|next) (adventure|mission)|until next adventure/i.test(entry.effect) ? { temporary: true } : {}),
  };
  const patch = { conditions: withConditionAppended(hero.conditions, type.toLowerCase(), condition) };

  // Settle one owed roll. Corruption overflow already discarded its points.
  const owed = (hero.mutations ?? []).findIndex((m) => m && m.name === MUTATION_OWED && !m.removed);
  const queue = Array.isArray(hero.chartRolls) ? hero.chartRolls : [];
  const queued = queue.findIndex((r) => r.type === type);
  if (type === 'Mutation' && owed >= 0) patch.mutations = hero.mutations.filter((_, i) => i !== owed);
  else if (queued >= 0) patch.chartRolls = queue.filter((_, i) => i !== queued);
  else if (type === 'Mutation') patch.currentCorruption = 0;

  // Clothing the hero can no longer wear goes back to the inventory.
  const { forbidSlots } = getConditionRules({ ...hero, ...patch });
  Object.assign(patch, takeOff(hero, forbidSlots));
  return patch;
}

/** Remove the picked Injury or Mutation ({ id, name }) wherever an older or newer save keeps it. */
export function removeCondition(hero, kind, pick) {
  const type = TYPES[String(kind).toLowerCase()];
  if (!type) return null;
  const same = (c) => c && !c.removed && !c.surgeryLocked && (pick?.id != null ? c.id === pick.id : !!pick?.name && c.name === pick.name);
  const drop = (list) => { const at = list.findIndex(same); return at < 0 ? null : list.filter((_, i) => i !== at); };
  const key = type.toLowerCase();
  const nested = Array.isArray(hero?.conditions?.[key]) && drop(hero.conditions[key]);
  if (nested) return { conditions: { ...hero.conditions, [key]: nested } };
  for (const field of { injury: ['injuries', 'injury'], madness: ['madness'], mutation: ['mutations', 'mutation'] }[key]) {
    const list = Array.isArray(hero?.[field]) && drop(hero[field]);
    if (list) return { [field]: list };
  }
  return null;
}

/** Move worn items out of these slots. Returns a patch, empty when nothing is worn there. */
export function takeOff(hero, slots) {
  const gear = { ...(hero.gear || {}) };
  const moved = [];
  for (const { slot, item } of equippedItems(gear)) {
    if (!slots.has(slot)) continue;
    moved.push(item);
    delete gear[slot];
  }
  return moved.length ? { gear, inventory: [...(hero.inventory || []), ...moved] } : {};
}

/** Called on every save: conditions that change Max Health or Sanity do it once, when they come and go. */
export function applyConditionMax(before, after) {
  // withPools has already counted these.
  if (after.poolsDone) {
    const { poolsDone, ...rest } = after;
    return rest;
  }
  const was = conditionMax(before), now = conditionMax(after);
  const out = { ...after };
  for (const pool of ['Health', 'Sanity']) {
    const change = now[pool] - was[pool];
    if (!change) continue;
    // A hero that was never saved only has `health` and `sanity`, like sanitizeHero reads.
    const base = Number(after['max' + pool] ?? after[pool.toLowerCase()] ?? 10);
    const max = Math.max(1, base + change);
    const current = Number(after['current' + pool] ?? after[pool.toLowerCase()] ?? base);
    out['max' + pool] = max;
    out['current' + pool] = Math.min(max, current + (change > 0 && current > 0 ? change : 0));
  }
  const bag = now['Side Bag'] - was['Side Bag'];
  if (bag && after.sidebags === before?.sidebags) {
    const sidebags = after.sidebags && typeof after.sidebags === 'object' && !Array.isArray(after.sidebags) ? after.sidebags : { items: [] };
    out.sidebags = { ...sidebags, capacity: Math.max(0, (Number.isFinite(sidebags.capacity) ? sidebags.capacity : 6) + bag) };
  }
  return out;
}

/** Hits at the start of an Activation from Dark Stone Allergy. */
export function allergyHits(hero) {
  if (!getConditionRules(hero || {}).dsAllergy) return 0;
  const worn = equippedItems(hero.gear || {}).map((g) => g.item);
  const items = [...new Map([...worn, ...(hero.inventory || [])].filter(Boolean).map((it, i) => [it.id ?? i, it])).values()];
  const icon = (it) => it.darkStoneIcon || it.hasDarkStone || it.dsIcon || it.darkstone || it.darkStone === true || it.isDarkStone;
  return (Number(hero.darkStone) || 0) + items.filter(icon).length;
}

/** Why this hero may not visit a Town Location, or null. */
export function visitBlock(hero, shopId, { posse = [], day = 1, churchOpen = true } = {}) {
  const rules = getConditionRules(hero || {});
  const others = posse.filter((h) => idOf(h) !== idOf(hero) && h.chosenLocation === shopId);
  if (isDead(hero)) return 'This Hero is dead.';
  if (rules.townCannotVisitChurch && shopId === 'church') return 'Faithlessness: you cannot visit the Church.';
  if (rules.townLoseFirstDay && Number(day) === 1) return 'Obsessive Compulsion: you do nothing on your first day in Town.';
  if (rules.townMustVisitChurchFirst && Number(day) === 1 && shopId !== 'church' && churchOpen) return 'Zealotry: your first Location must be the Church.';
  if (rules.townCantShareLocationSameDay && others.length) return 'Antisociality: another Hero is already at this Location today.';
  const loner = others.find((h) => getConditionRules(h).townCantShareLocationSameDay);
  return loner ? `Antisociality: ${loner.name} cannot share this Location today.` : null;
}

/** Item price for this hero after Tentacle Mustache, Mouth Grown Over and Busted Jaw. */
export function heroPrice(hero, cost, daily = 0) {
  const delta = getConditionRules(hero || {}).itemPriceDelta + (Number(daily) || 0);
  if (!delta || cost == null || typeof cost === 'string') return cost;
  const gold = Number(typeof cost === 'object' ? cost.gold : cost) || 0;
  if (gold <= 0) return cost;
  const next = Math.max(Math.min(gold, 10), gold + delta);
  return typeof cost === 'object' ? { ...cost, gold: next } : next;
}

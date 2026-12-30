// The one place that reads a hero's Injuries, Madness and Mutations.
// Saved entries come in several shapes and older ones have no effects, so
// anything named on a chart takes its effects and rules from the chart.
import { normalizeConditionsObject, withConditionAppended } from './mergeConditions.js';
import { calculateCurrentStats, gearPools } from './calculateStats.js';
import { getConditionRules } from './conditionRules.js';
import { equippedItems, darkStoneCarried } from './items.js';
import { activeConditions, CHARTS, chartEntry, conditionMax, CORE_CHARTS } from './conditionList.js';

export { activeConditions, CHARTS, chartEntry, conditionMax, CORE_CHARTS };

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

/** Effective dice for a skill (gear, conditions and levels included). */
export const skillOf = (hero, stat) => Math.max(0, Number(calculateCurrentStats(hero || {}).stats[stat]) || 0);
/** Number to roll for a save such as Defense, or null when the hero has none. */
export const saveOf = (hero, stat) => Number(String(calculateCurrentStats(hero || {}).stats[stat] ?? '').match(/\d+/)?.[0]) || null;

export function isDead(hero) {
  if (hero?.isDead || hero?.dead) return true;
  const list = activeConditions(hero).filter((c) => c.fromChart);
  const mutations = list.filter((c) => c.type === 'Mutation').map((c) => c.name);
  // "A Hero that ever rolls the same Mutation twice is Dead."
  return list.some((c) => c.rules.heroDead) || new Set(mutations).size < mutations.length;
}

/** Killed in Town. A hanged hero can still be saved with the Hanging High Town Adventure. */
export const killPatch = (hanged = false) => ({ isDead: true, dead: false, currentHealth: 0, ...(hanged ? { hanged: true } : {}) });

/** Back to life. Also takes away the chart result that killed the hero, or the hero would stay dead. */
export function revivePatch(hero, health = 1) {
  let next = { ...hero };
  const patch = { isDead: false, dead: false, hanged: false };
  const drop = (kind, c) => { const p = removeCondition(next, kind, c); if (p) { Object.assign(patch, p); next = { ...next, ...p }; } };
  const seen = new Set();
  for (const c of activeConditions(hero).filter((x) => x.fromChart)) {
    const twice = c.type === 'Mutation' && seen.has(c.name);
    if (c.type === 'Mutation') seen.add(c.name);
    if (c.rules.heroDead || twice) drop(c.type, c);
  }
  return { ...patch, currentHealth: Math.max(1, health) };
}

const WANTED = /^(most )?wanted!?$/i;
const wantedLists = (hero) => ['statuses', 'keywords'].map((k) => [k, Array.isArray(hero?.[k]) ? hero[k] : []]);
export const isWanted = (hero) => !!(hero?.wanted || hero?.status?.wanted || hero?.status?.mostWanted || wantedLists(hero).some(([, l]) => l.some((x) => WANTED.test(x))));
export const wantedPatch = (hero) => (isWanted(hero) ? {} : { statuses: [...(Array.isArray(hero?.statuses) ? hero.statuses : []), 'Wanted'] });
export const clearWantedPatch = (hero) => ({
  wanted: false, status: { ...(hero?.status || {}), wanted: false, mostWanted: false },
  ...Object.fromEntries(wantedLists(hero).map(([k, l]) => [k, l.filter((x) => !WANTED.test(x))])),
});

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

/** D66, or D3x10+D3 with Internal Bleeding (Injury) or Delusions (Madness). The printed chart uses 2D6, or a single D6. */
export function rollChart(hero, type, random = Math.random, printed = false) {
  const low = getConditionRules(hero || {}).lowRolls.has(type);
  if (printed && CORE_CHARTS[type]) { const d = () => 1 + Math.floor(random() * 6); return low ? d() : d() + d(); }
  const die = () => 1 + Math.floor(random() * (low ? 3 : 6));
  return die() * 10 + die();
}

/**
 * The chart result for a roll. Injury and Madness: a result the hero already has
 * moves up the chart to the next lower number. Mutation: rolling one twice is death.
 */
export function chartResult(hero, type, roll, printed = false) {
  const core = printed && CORE_CHARTS[type];
  const chart = [...(core || CHARTS[type])].sort((a, b) => a.roll - b.roll);
  const at = chart.findIndex((e) => e.roll === (core ? Math.max(2, Number(roll)) : Number(roll)));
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
    flavor: entry.flavor, effectText: entry.effect, addedAt: Date.now(), ...(entry.chart ? { chart: entry.chart } : {}),
    ...(/until the (end of the|start of (?:your|the) next|next) (adventure|mission)|until next adventure/i.test(entry.effect) ? { temporary: true } : {}),
  };
  // "No long lasting effect" is not an Injury the Hero has.
  const lasts = !/^(there is )?no (long )?lasting/i.test(entry.effect || '');
  const patch = { conditions: lasts ? withConditionAppended(hero.conditions, type.toLowerCase(), condition) : normalizeConditionsObject(hero.conditions) };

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

const FIELDS = {
  injury: ['injuries', 'injury'], madness: ['madness'], mutation: ['mutations', 'mutation'],
  curse: ['curses'], parasite: ['parasites'],
};
/** Everything of these kinds a Doc, Church or Medicine Man could treat: [{ kind, id, name, ... }]. */
export function ailments(hero, kinds) {
  const buckets = normalizeConditionsObject(hero?.conditions);
  const out = [];
  for (const kind of kinds) {
    // Bitten and Zombie Bite can go as an Injury or Madness until the Hero turns.
    if (kind !== 'mutation' && TYPES[kind] && !kinds.includes('curse')) for (const c of [].concat(buckets.curse || [])) if (c?.transform && !c.removed && !c.turned && c.transform !== 'Werewolf' && !out.some((x) => x.id === c.id)) out.push({ ...c, kind: 'curse' });
    if (TYPES[kind]) { for (const c of activeConditions(hero)) if (c.type === TYPES[kind] && c.name !== MUTATION_OWED) out.push({ ...c, kind }); continue; }
    const lists = [...Object.entries(buckets).filter(([k]) => k !== 'permanent' && k !== 'temporary').map(([k, l]) => (Array.isArray(l) ? l : [])
      .filter((c) => (k === kind || String(c?.type).toLowerCase() === kind))), ...FIELDS[kind].map((f) => (Array.isArray(hero?.[f]) ? hero[f] : []))];
    for (const c of lists.flat()) if (c && !c.removed) out.push({ ...(typeof c === 'string' ? { name: c } : c), kind });
  }
  return out;
}

/** Change the picked entry wherever an older or newer save keeps it. `change` returns the new entry, or null to remove it. */
function editCondition(hero, kind, pick, change) {
  const key = pick?.transform ? 'curse' : String(kind).toLowerCase();
  if (!FIELDS[key]) return null;
  const nameOf = (c) => (typeof c === 'string' ? c : chartEntry(TYPES[key], c.name, c.roll, c.chart)?.name ?? c.name);
  const same = (c) => c && !c.removed && !c.surgeryLocked && (pick?.id != null ? c.id === pick.id : !!pick?.name && nameOf(c) === pick.name);
  const edit = (list) => {
    const at = Array.isArray(list) ? list.findIndex(same) : -1;
    if (at < 0) return null;
    const next = change(typeof list[at] === 'string' ? { name: list[at] } : list[at]);
    return next ? list.map((c, i) => (i === at ? next : c)) : list.filter((_, i) => i !== at);
  };
  // Very old saves keep one flat list.
  if (Array.isArray(hero?.conditions)) { const flat = edit(hero.conditions); if (flat) return { conditions: flat }; }
  else for (const bucket of [key, 'other']) {
    const nested = edit(hero?.conditions?.[bucket]);
    if (nested) return { conditions: { ...hero.conditions, [bucket]: nested } };
  }
  for (const field of FIELDS[key]) { const list = edit(hero?.[field]); if (list) return { [field]: list }; }
  return null;
}
/** Remove the picked Injury, Madness, Mutation, Curse or Parasite ({ id, name }). */
export const removeCondition = (hero, kind, pick) => editCondition(hero, kind, pick, () => null);
/** Add fields to the picked entry, such as { exorcismLocked: true }. */
export const markCondition = (hero, kind, pick, extra) => editCondition(hero, kind, pick, (c) => ({ ...c, ...extra }));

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
  // `gearPools` is the gear bonus already inside maxHealth and maxSanity. Heroes
  // saved before that existed get theirs added once, without healing them.
  const worn = gearPools(after), wornBefore = gearPools(before), saved = after.gearPools;
  if (!saved || worn.Health !== saved.Health || worn.Sanity !== saved.Sanity) out.gearPools = worn;
  for (const pool of ['Health', 'Sanity']) {
    const condition = now[pool] - was[pool];
    const gear = worn[pool] - (Number(saved?.[pool]) || 0);
    const change = condition + gear;
    if (!change) continue;
    // A hero that was never saved only has `health` and `sanity`, like sanitizeHero reads.
    const base = Number(after['max' + pool] ?? after[pool.toLowerCase()] ?? 10);
    const max = Math.max(1, base + change);
    const current = Number(after['current' + pool] ?? after[pool.toLowerCase()] ?? base);
    out['max' + pool] = max;
    // Wounds stay as they are when gear comes off, so it lowers current Health too.
    // Taking off gear never knocks a hero out by itself.
    const swap = saved ? gear : worn[pool] - wornBefore[pool];
    const shift = (condition > 0 ? condition : 0) + swap;
    out['current' + pool] = Math.min(max, current > 0 ? Math.max(1, current + shift) : current);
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
  return darkStoneCarried(hero);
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

// Persist threshold crossings with the source of damage, even on a DM-only device.
export function corruptionPatch(hero, total) {
  const capacity = Math.max(1, Number(calculateCurrentStats(hero).stats['Max Corruption']) || 5);
  const count = Math.floor(total / capacity);
  return { currentCorruption: total % capacity, ...(count > 0 && {
    mutations: [...(hero.mutations || []), ...Array.from({length:count},()=>({
      name:MUTATION_OWED, source:'Corruption Overflow'
    }))]
  }) };
}

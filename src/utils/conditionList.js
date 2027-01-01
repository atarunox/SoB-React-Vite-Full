// Conditions as one list, with chart effects and rules filled in.
// Kept apart from heroConditions.js so calculateStats can use it.
import { normalizeConditionsObject } from './mergeConditions.js';
import { progressionEffects } from './progression.js';
import { injuryChart } from '../components/DM/charts/injuryChart.js';
import { madnessChart } from '../components/DM/charts/madnessChart.js';
import { mutationChart } from '../components/DM/charts/mutationChart.js';
import { CORE_CHARTS } from '../components/DM/charts/coreCharts.js';

export const CHARTS = { Injury: injuryChart, Madness: madnessChart, Mutation: mutationChart };
export { CORE_CHARTS };
const key = (s) => String(s ?? '').trim().toLowerCase();
const typeName = (s) => ({ injury: 'Injury', injuries: 'Injury', madness: 'Madness', mutation: 'Mutation', mutations: 'Mutation' })[key(s)];

/** `chart: '2D6'` marks a result from the printed charts, where some names mean something else. */
export function chartEntry(type, name, roll, chart) {
  const core = (typeName(type) ? [CORE_CHARTS[typeName(type)]] : Object.values(CORE_CHARTS)).filter(Boolean).flat();
  const printed = core.find((e) => (name ? key(e.name) === key(name) : chart === '2D6' && e.roll === Number(roll)));
  if (chart === '2D6' && printed) return printed;
  const charts = typeName(type) ? [CHARTS[typeName(type)]] : Object.values(CHARTS);
  const byName = name && charts.map((c) => c.find((e) => key(e.name) === key(name))).find(Boolean);
  return byName || printed || (!name && typeName(type) && charts[0].find((e) => e.roll === Number(roll))) || null;
}

const COVER = { Hat: ['hat', 'head'], Torso: ['torso'], Shoulders: ['shoulders'], Coat: ['coat'], Face: ['face'] };
const covered = (hero, slot) => Object.entries(hero?.gear || {}).some(([at, item]) => item?.name && item.name !== 'Empty Slot' && (item.tags || []).includes('Clothing') && [at, item.slot].some((x) => COVER[slot]?.includes(key(x))));

export function activeConditions(hero = {}) {
  const out = [], seen = new Set();
  const add = (list, bucket) => {
    for (const raw of Array.isArray(list) ? list : []) {
      const c = typeof raw === 'string' ? { name: raw } : typeof raw === 'number' ? { roll: raw } : raw;
      if (!c || typeof c !== 'object' || c.removed || c.active === false) continue;
      // The same entry can sit in two places on an old save.
      const id = c.id ?? null;
      if (id && seen.has(id)) continue;
      if (id) seen.add(id);
      // A Tattoo does nothing while Clothing covers it.
      if (c.covers && covered(hero, c.covers)) { out.push({ ...c, effects: {}, covered: true }); continue; }
      const type = typeName(bucket) ?? typeName(c.type);
      // Temporary and permanent Town effects carry their own numbers.
      const entry = type || !bucket ? chartEntry(type, c.name, c.roll, c.chart) : null;
      if (!entry) { out.push({ ...c, type: type ?? c.type }); continue; }
      const slots = Array.isArray(c.resolvedForbid) ? c.resolvedForbid : [];
      out.push({
        ...c, type: type ?? c.type, name: entry.name, effectText: c.effectText ?? c.effect ?? entry.effect, fromChart: true,
        effects: { ...entry.effects },
        rules: { ...entry.rules, forbidSlots: [...(entry.rules?.forbidSlots ?? []), ...slots] },
      });
    }
  };
  const buckets = normalizeConditionsObject(hero?.conditions ?? hero?.status?.conditions);
  for (const [bucket, list] of Object.entries(buckets)) add(list, bucket);
  for (const field of ['injury', 'injuries', 'madness', 'mutation', 'mutations']) add(hero?.[field], field);
  return out;
}

/** The Mutations this Hero has: chart results, and ones older saves keep in hero.mutations. A roll still owed does not count. */
export const mutationsOf = (hero) => activeConditions(hero).filter((c) => c.type === 'Mutation' && c.name !== 'Mutation — Roll Needed');

/** Max Health, Max Sanity and Side Bag size from chart results, Upgrades and levels. Saved into the hero by applyConditionMax. */
export function conditionMax(hero) {
  const sources = [...activeConditions(hero).filter((c) => c.fromChart || c.pools).map((c) => c.effects), ...progressionEffects(hero)];
  const sum = (stat) => sources.reduce((n, e) => n + (Number(e?.[stat]) || 0), 0);
  return { Health: sum('Health'), Sanity: sum('Sanity'), 'Side Bag': sum('Side Bag') };
}

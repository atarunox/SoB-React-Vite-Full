// Conditions as one list, with chart effects and rules filled in.
// Kept apart from heroConditions.js so calculateStats can use it.
import { normalizeConditionsObject } from './mergeConditions.js';
import { progressionEffects } from './progression.js';
import { injuryChart } from '../components/DM/charts/injuryChart.js';
import { madnessChart } from '../components/DM/charts/madnessChart.js';
import { mutationChart } from '../components/DM/charts/mutationChart.js';

export const CHARTS = { Injury: injuryChart, Madness: madnessChart, Mutation: mutationChart };
const key = (s) => String(s ?? '').trim().toLowerCase();
const typeName = (s) => ({ injury: 'Injury', injuries: 'Injury', madness: 'Madness', mutation: 'Mutation', mutations: 'Mutation' })[key(s)];

export function chartEntry(type, name, roll) {
  const charts = typeName(type) ? [CHARTS[typeName(type)]] : Object.values(CHARTS);
  const byName = name && charts.map((c) => c.find((e) => key(e.name) === key(name))).find(Boolean);
  return byName || (!name && typeName(type) && charts[0].find((e) => e.roll === Number(roll))) || null;
}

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
      const type = typeName(bucket) ?? typeName(c.type);
      // Temporary and permanent Town effects carry their own numbers.
      const entry = type || !bucket ? chartEntry(type, c.name, c.roll) : null;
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

/** Max Health, Max Sanity and Side Bag size from chart results, Upgrades and levels. Saved into the hero by applyConditionMax. */
export function conditionMax(hero) {
  const sources = [...activeConditions(hero).filter((c) => c.fromChart || c.pools).map((c) => c.effects), ...progressionEffects(hero)];
  const sum = (stat) => sources.reduce((n, e) => n + (Number(e?.[stat]) || 0), 0);
  return { Health: sum('Health'), Sanity: sum('Sanity'), 'Side Bag': sum('Side Bag') };
}

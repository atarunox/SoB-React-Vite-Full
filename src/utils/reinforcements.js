// "At the end of each turn, roll for new enemies." Asked once the next round starts.
import { survivors } from './battle.mjs';
import { groupMechanics } from './enemyMechanics.js';
import { sheetStats } from './threatDraw.js';

const nameKey = (name) => String(name).toLowerCase().replace(/^the /, '').replace(/[^a-z ]/g, '')
  .split(/\s+/).filter(Boolean).map((w) => w.replace(/s$/, '')).join(' ');

/** Rolls still owed for the round that just ended: { key, group, rule, dice }. */
export function pendingReinforcements(field) {
  const { round, resolved = {}, excluded = {} } = field.turn;
  if (round < 2) return [];
  return field.groups.flatMap((group) => {
    const alive = survivors(group).length;
    if (!alive || excluded[group.id]) return [];
    return groupMechanics(group).reinforcements.map((rule, i) => ({
      key: `${field.fightId}:${round - 1}:new:${group.id}:${i}`, group, rule, dice: rule.dice * alive,
    })).filter((r) => !resolved[r.key]);
  });
}

/**
 * Add `count` new enemies. They join a matching group, or start one from the
 * enemy sheet. Returns the new list, or null when the app has no sheet.
 */
export function addReinforcements(groups, source, name, count, cards, heroes) {
  if (count < 1) return groups;
  const key = nameKey(name);
  const at = groups.findIndex((g) => nameKey(g.name) === key);
  if (at >= 0) return groups.map((g, i) => (i === at ? { ...g, count: Number(g.count) + count } : g));
  const world = source.baseStats?.world;
  const card = [...(cards[world] ?? []), ...Object.values(cards).flat()].find((e) => nameKey(e.name) === key);
  const stats = card && sheetStats(cards, world, card.name, !!source.baseStats?.brutal, heroes);
  if (!stats) return null;
  return [...groups, {
    id: `${source.id}-new-${key.replace(/ /g, '-')}`, name: card.name, count,
    baseStats: { ...stats, world }, modifiedStats: { ...stats }, modifiers: [], traits: [],
    eliteAbilityList: [], eliteChart: stats.eliteChart || [], manualExtraElite: 0,
    threatNotes: [`Arrived from ${source.name}.`], keywords: [...(stats.keywords || [])],
  }];
}

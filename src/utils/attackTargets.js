// Which Enemies a Hero can aim at, going by the Map Tiles. The app knows tiles, not single spaces,
// so this only rules out what is certainly too far. Exact Range and Line of Sight stay on the board.
import { liveStats } from './eliteStats.js';
import { survivors } from './battle.mjs';
import { layoutTiles } from './tileLayout.js';
import { figurePlace, placeOf, tileCount, tilesApart } from './positions.js';

/** Fewest spaces between two sets of tiles, or 0 when they touch. */
function gap(tiles, a, b) {
  let best = Infinity;
  for (const m of a) for (const n of b) {
    const p = tiles[m - 1]?.box, q = tiles[n - 1]?.box;
    if (p && q) best = Math.min(best, Math.max(0, p[0] - q[2], q[0] - p[2], p[1] - q[3], q[1] - p[3]));
  }
  return best;
}
/**
 * Every standing figure, nearest first: { groupId, group, number, index, hp, max, defense, where, reach }.
 * where: 'here', 'next', 'far', or null when the map does not say. reach: false when it is too far for this attack.
 */
export function attackTargets(state, hero, groups = [], option = null) {
  const id = hero?.id || hero?.localId, mapped = state?.active && tileCount(state) > 0 && !hero?.isAlly;
  const here = mapped ? placeOf(state, id) : [], tiles = mapped ? layoutTiles(state) : [];
  const range = option?.type === 'ranged' ? Math.max(...option.parts.map((p) => Number(p.range) || Infinity)) : null;
  return groups.flatMap((group, i) => {
    const defense = liveStats(group).defense ?? null;
    return survivors(group).map((f) => {
      const on = mapped ? figurePlace(state, group, f.index) : [], apart = mapped ? tilesApart(state, here, on) : null;
      return { groupId: String(group.id), group, number: i + 1, index: f.index, hp: f.hp, max: f.max, defense, on,
        where: apart == null ? null : ['here', 'next', 'far'][apart], reach: apart == null || apart < 2 || (range != null && gap(tiles, here, on) < range) };
    });
  }).sort((a, b) => Number(b.reach) - Number(a.reach) || ['here', 'next', 'far'].indexOf(a.where) - ['here', 'next', 'far'].indexOf(b.where) || a.number - b.number || a.index - b.index);
}

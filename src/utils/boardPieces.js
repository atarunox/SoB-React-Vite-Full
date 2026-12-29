// The figures drawn on the map: Heroes, Enemies, who holds the Lantern and who frightens.
import { survivors } from './battle.mjs';
import { activationHorror } from './enemyMechanics.js';
import { figurePlace, lanternHolder, placeKey, placeOf } from './positions.js';

const idOf = (h) => h.id || h.localId;
const LEVEL = { adjacent: ['F', 1], tile: ['T', 2], tileOrNext: ['U', 3] };
/** The worst Fear a group causes: { letter, name } such as { letter: 'T', name: 'Terror (2)' }, or null. */
export function horrorSign(group) {
  const worst = activationHorror(group).sort((a, b) => (LEVEL[b.range]?.[1] ?? 1) - (LEVEL[a.range]?.[1] ?? 1) || b.hits - a.hits)[0];
  return worst ? { letter: LEVEL[worst.range]?.[0] ?? 'F', name: worst.name } : null;
}
export function enemyStacks(state, group) {
  const horror = horrorSign(group), alive = survivors(group);
  const stacks = new Map();
  for (const {index} of alive) {
    const on = figurePlace(state, group, index);
    const tile = on.join('/');
    if (!stacks.has(tile)) stacks.set(tile, {on, indices:[]});
    stacks.get(tile).indices.push(index);
  }
  return Array.from(stacks.values(), ({on, indices}) => {
    const figure = indices.length === 1 ? indices[0] : null;
    const key = indices.length === alive.length ? group.id : placeKey(group.id, indices[0]);
    const label = figure == null ? '×'+indices.length : '#'+(figure+1);
    return { key, id:group.id, group, horror, indices, figure, name:group.name+' '+label, kind:'enemy', on };
  });
}
export function boardPieces(state, heroes, groups) {
  const holder = lanternHolder(state, heroes);
  return [...heroes.map((h) => ({ key: idOf(h), id: idOf(h), name: h.name || 'Hero', kind: 'hero', on: placeOf(state, idOf(h)), light: h === holder })),
    ...groups.flatMap(group => enemyStacks(state, group))];
}

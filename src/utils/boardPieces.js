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
export function boardPieces(state, heroes, groups) {
  const holder = lanternHolder(state, heroes);
  return [...heroes.map((h) => ({ key: idOf(h), id: idOf(h), name: h.name || 'Hero', kind: 'hero', on: placeOf(state, idOf(h)), light: h === holder })),
    ...groups.flatMap((group) => {
      const horror = horrorSign(group), alive = survivors(group);
      const alone = alive.filter((f) => state[placeKey(group.id, f.index)]), rest = alive.length - alone.length;
      return [...(rest ? [{ key: group.id, id: group.id, group, horror, name: `${group.name} ×${rest}`, kind: 'enemy', on: placeOf(state, group.id) }] : []),
        ...alone.map((f) => ({ key: placeKey(group.id, f.index), id: group.id, group, horror, figure: f.index, name: `${group.name} #${f.index + 1}`, kind: 'enemy', on: figurePlace(state, group, f.index) }))];
    })];
}

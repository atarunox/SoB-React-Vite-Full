// Puts the first Map Tiles down when an Adventure starts: the Entrance, or what the Mission prints instead.
import { STARTS } from '../data/maps/startTiles.js';
import { placeKey } from './positions.js';
import { newTileFit } from './tileLayout.js';
import { deckOf } from './tileCards.js';

export const startOf = (mission) => STARTS[mission?.id] || {};
export const entranceName = (world) => ({ Mines: 'Mine Entrance', 'City of the Ancients': 'Mine Entrance', 'Swamps of Death': 'Mine Entrance', 'Forbidden Fortress': 'Fortress Entrance' })[world || 'Mines'] || `${world} Entrance`;
const entrance = (world, mine) => ({ key: 'start', name: entranceName(world), world, image: '', advanced: '', outcome: 'Start', cycle: 0, depth: 0, start: true, ...(mine ? { u: 'start' } : {}) });
function printed(name, world) {
  const card = deckOf({ world }).find((c) => c.name === name);
  return card && { key: card.id, name: card.name, world, image: card.image || '', advanced: card.advancedEncounter?.name || '', outcome: 'Start', cycle: 0, depth: 0, start: true };
}
/** { tiles, places }: the Map Tiles in play at the start, how they join, and the Heroes on the first one. */
export function startMap(mission, world, posse = [], mine = null) {
  const { on, then = [] } = startOf(mission);
  if (on === false) return { tiles: [], places: {} };
  const rows = [on ? printed(on, world) : entrance(world, mine), ...then.map((n) => printed(n, world))].filter(Boolean);
  let places = {};
  const tiles = [];
  for (const row of rows) { tiles.push(row); places = { ...places, ...newTileFit({ ...places, mission: { tiles: [...tiles] } }) }; }
  if (tiles.length > 1) for (const h of posse) places[placeKey(h.id || h.localId)] = [1];
  return { tiles, places };
}

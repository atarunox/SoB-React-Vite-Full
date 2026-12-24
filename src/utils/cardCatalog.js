// src/utils/cardCatalog.js
// Built-in card names per scan category, for duplicate detection when saving a
// scanned card to the game. Returns a Set of lowercased, trimmed names.
import { ENEMY_CARDS } from '../data/enemyCards';
import { gearCards } from '../data/items/gearCards';
import { mineArtifacts } from '../data/items/mineArtifacts';
import { otherWorldArtifacts } from '../data/items/otherWorldArtifacts';
import { DARKNESS_CARDS } from '../data/darknessCards';
import { GROWING_DREAD_CARDS } from '../data/growingDreadCards';
import { LOOT_DECKS } from '../data/lootDecks';
import { mineEncounters } from '../data/encounters/mineEncounters';
import { blastedWastesEncounters } from '../data/encounters/wastesEncounters';
import { canyonEncounters } from '../data/encounters/canyonEncounters';
import { mineCards } from '../data/maps/mineCards';
import { blastedWastesCards } from '../data/maps/blastedWastesCards';

export const cardName = (c) => String(c?.name || c?.title || '').trim();
const norm = (n) => String(n || '').trim().toLowerCase();
const flat = (v) => (Array.isArray(v) ? v : []);
const fromMap = (m) => Object.values(m || {}).flatMap(flat);

function builtInCards(type) {
  switch (type) {
    case 'enemy': return fromMap(ENEMY_CARDS);
    case 'gear': return gearCards;
    case 'loot': return fromMap(LOOT_DECKS);
    case 'artifact': return [...flat(mineArtifacts), ...flat(otherWorldArtifacts)];
    case 'darkness': return DARKNESS_CARDS;
    case 'growingDread': return GROWING_DREAD_CARDS;
    case 'encounter': return [...flat(mineEncounters), ...flat(blastedWastesEncounters), ...flat(canyonEncounters)];
    case 'map': return [...flat(mineCards), ...flat(blastedWastesCards)];
    case 'depthEvent': return [];
    default: return [];
  }
}

/** Set of lowercased built-in card names for a scan category. */
export function builtInNames(type) {
  return new Set(builtInCards(type).map(cardName).map(norm).filter(Boolean));
}

export { norm as normName };

// src/utils/hexContent.js
// Central gate for Hexcrawl (fan expansion) content. When the DM House Rule
// `hexEnabled` is off, Hexcrawl gear, enemies, and the Hexcrawl world are kept
// out of shop draw pools, the Card Library, and the world picker — so a vanilla
// game never sees them. Lookups by id (sanitizeHero, cardCatalog) are NOT gated,
// so gear already equipped on a hero still resolves if the toggle is later off.

import { getHouseRules } from './houseRules.js';

export function isHexEnabled() {
  try { return !!getHouseRules().hexEnabled; } catch { return false; }
}

/** Drop Hexcrawl-sourced gear cards unless Hexcrawl is enabled. */
export function filterHexGear(cards) {
  const arr = Array.isArray(cards) ? cards : [];
  if (isHexEnabled()) return arr.filter((c) => !c?.noDraw);
  return arr.filter((c) => c?.source !== "Hexcrawl" && !c?.noDraw);
}

/** Drop the Hexcrawl world card unless Hexcrawl is enabled. */
export function filterHexWorlds(cards, enabled = isHexEnabled()) {
  const arr = Array.isArray(cards) ? cards : [];
  if (enabled) return arr;
  return arr.filter((c) => c?.name !== 'Hexcrawl');
}

/** True when a world name is the Hexcrawl world and Hexcrawl is disabled. */
export function isHexWorldHidden(worldName) {
  return worldName === 'Hexcrawl' && !isHexEnabled();
}

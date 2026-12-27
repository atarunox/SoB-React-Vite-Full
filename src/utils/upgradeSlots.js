// src/utils/upgradeSlots.js
import { isRealItem } from './items.js';

/** Most Upgrades fill one slot. A few print two. */
const slotsNeeded = (upgrade) => Number(upgrade?.slotsNeeded) || 1;

/**
 * Count how many upgrade slots remain on an item.
 * Expects:
 *   - item.upgradeSlots: number of total slots (0+)
 *   - item.upgrades: array of applied upgrades
 */
export function slotsRemaining(item = {}) {
  const total = Number(item.upgradeSlots ?? 0);
  const used  = Array.isArray(item.upgrades) ? item.upgrades.reduce((n, u) => n + slotsNeeded(u), 0) : 0;
  return Math.max(0, total - used);
}

/** Quick predicate: can this item accept another upgrade right now? */
export function canAcceptUpgrade(item, upgrade) {
  return slotsRemaining(item) >= slotsNeeded(upgrade);
}

/**
 * Apply a blacksmith upgrade to an item.
 * Returns a NEW item with the upgrade appended to `upgrades[]`.
 *
 * The `upgrade` object can include:
 *   { id?, name, description?, mods? }
 * where `mods` is merged by your stat pipeline (e.g., calculateCurrentStats).
 */
export function applyUpgrade(item, upgrade) {
  const nextUpgrades = [
    ...(item.upgrades ?? []),
    {
      id: upgrade.id
        ?? upgrade.key
        ?? upgrade.name
        ?? (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)),
      name: upgrade.name ?? 'Upgrade',
      description: upgrade.description ?? (Array.isArray(upgrade.effects) ? upgrade.effects.join(' ') : ''),
      // Shop upgrades call these `modifiers`. Range only affects its own Gun.
      mods: upgrade.mods ?? withoutRange(upgrade.modifiers),
      ...(upgrade.tags ? { tags: upgrade.tags } : {}),
      ...(upgrade.slotsNeeded ? { slotsNeeded: upgrade.slotsNeeded } : {}),
    }
  ];

  return { ...item, upgrades: nextUpgrades };
}

function withoutRange(modifiers) {
  if (!modifiers) return null;
  const { range: _range, ...rest } = modifiers;
  return Object.keys(rest).length ? rest : null;
}

export const isUpgrade = (item) => String(item?.type || '').toLowerCase() === 'upgrade'
  || ['upgrade', 'transport upgrade'].includes(String(item?.slot || '').toLowerCase());

// Only one of each type fits on an item ("Scope", "Bayonet").
const SHARED_TAGS = ['upgrade', 'rust', 'tech', 'dark stone', 'void', 'rune', 'tribal'];
const kindTags = (u) => (u?.tags || []).map((t) => String(t).toLowerCase()).filter((t) => !SHARED_TAGS.includes(t));

/** Can this bought upgrade go on this item? */
export function canAttach(upgrade, item) {
  if (!isRealItem(item) || isUpgrade(item) || !canAcceptUpgrade(item, upgrade)) return false;
  if (upgrade.twoHandedOnly && !item.twoHanded) return false;
  const applied = item.upgrades || [];
  if (applied.some((u) => u.name === upgrade.name || kindTags(u).some((t) => kindTags(upgrade).includes(t)))) return false;
  const targets = [].concat(upgrade.attachTo || upgrade.requires || 'Any').map((t) => String(t).toLowerCase());
  if (targets.some((t) => t === 'any' || t === 'any item')) return true;
  const type = String(item.slot || '').toLowerCase();
  if (targets.includes(type)) return true;
  return targets.some((t) => t.startsWith('transport')) && type === 'transport';
}

/** Move a bought upgrade from the inventory onto an owned item. Returns a patch or null. */
export function attachUpgrade(hero, upgradeId, itemId) {
  const upgrade = (hero.inventory || []).find((i) => i?.id === upgradeId);
  if (!upgrade) return null;
  let done = false;
  const change = (item) => {
    if (item?.id !== itemId || !canAttach(upgrade, item)) return item;
    done = true;
    return applyUpgrade(item, upgrade);
  };
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).map(([slot, item]) => [slot, change(item)]));
  const inventory = (hero.inventory || []).filter((i) => i?.id !== upgradeId).map(change);
  return done ? { gear, inventory } : null;
}

/**
 * Helper: merge an item's own mods + any upgrade mods into one object.
 * Use this in your stat aggregation if you want upgrades to affect stats.
 */
export function collectModsFromItem(item = {}) {
  const out = { ...(item.mods ?? {}) };
  const ups = Array.isArray(item.upgrades) ? item.upgrades : [];
  for (const u of ups) {
    if (!u?.mods || typeof u.mods !== 'object') continue;
    for (const [k, v] of Object.entries(u.mods)) {
      if (typeof v !== 'number') continue;
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

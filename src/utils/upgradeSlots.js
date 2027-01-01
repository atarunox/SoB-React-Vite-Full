// src/utils/upgradeSlots.js
import { cardIdOf, equippedItems, isRealItem } from './items.js';

/** Most Upgrades fill one slot. A few print two. */
const textOf = (u) => [u?.restrictions, u?.effects].flat().filter((x) => typeof x === 'string').join(' ');
export const slotsNeeded = (upgrade) => upgrade?.slotsNeeded === 0 ? 0 : Number(upgrade?.slotsNeeded) || Number(/\b(\d) (?:open )?(?:upgrade )?slots\b/i.exec(textOf(upgrade))?.[1]) || 1;
/** "Use 2 Dark Stone to Attach to any Item." */
export const attachCost = (upgrade) => Number(/\buse (\d+) dark stone\b[^.]*\battach/i.exec(textOf(upgrade))?.[1]) || 0;

/**
 * Count how many upgrade slots remain on an item.
 * Expects:
 *   - item.upgradeSlots: number of total slots (0+)
 *   - item.upgrades: array of applied upgrades
 */
/** Upgrade Slots, or the Tech Upgrade Slots of a Weapon of War. */
export const slotsOf = (item, hero = null) => (Number(item?.upgradeSlots) || 0) + (Number(item?.techSlots) || 0) + masterySlot(hero, item || {});
export function slotsRemaining(item = {}, hero = null) {
  const total = slotsOf(item, hero);
  const used  = Array.isArray(item.upgrades) ? item.upgrades.reduce((n, u) => n + slotsNeeded(u), 0) : 0;
  return Math.max(0, total - used);
}

const isWar = (item) => (item?.tags || []).includes('Weapons of War');
/** Quick predicate: can this item accept another upgrade right now? */
export function canAcceptUpgrade(item, upgrade) {
  return slotsRemaining(item) >= slotsNeeded(upgrade) && isWar(item) === !!upgrade?.tech;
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
      ...(slotsNeeded(upgrade) !== 1 ? { slotsNeeded: slotsNeeded(upgrade) } : {}),
      ...(upgrade.scale ? { scale: upgrade.scale } : {}),
      // A real card can come off again. Work forged on in Town cannot.
      ...(isRealItem(upgrade) && upgrade.id ? { card: upgrade, darkStone: upgrade.darkStone || false } : {}),
      ...(isForged(upgrade) ? { forged: true } : {}),
    }
  ];

  return { ...item, upgrades: nextUpgrades };
}

function withoutRange(modifiers) {
  if (!modifiers) return null;
  const { range: _range, ...rest } = modifiers;
  return Object.keys(rest).length ? rest : null;
}

/** What an Upgrade does, without the part about attaching it. */
export function upgradeText(up) {
  const lines = [].concat(up?.card?.effects || up?.effects || up?.card?.description || up?.description || []).filter((x) => typeof x === 'string');
  const text = lines.map((x) => x.replace(/\buse \d+ dark stone\b[^.]*\battach[^.]*\.\s*/gi, '').replace(/\battach to [^.]*\.\s*/gi, '').replace(/\brequires \d+ upgrade slots?\.\s*/gi, '').replace(/^\s*bonus:\s*/i, '').trim()).filter(Boolean);
  if (text.length) return text.map((x) => (/[.!?]$/.test(x) ? x : x + '.')).join(' ');
  return Object.entries(up?.mods || {}).filter(([, v]) => v).map(([k, v]) => `${typeof v === 'number' && v > 0 ? '+' : ''}${v} ${k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())}`).join(', ');
}

/** Added to the Item by a smith in Town: a permanent change. */
const isForged = (item) => String(item?.type || '').toLowerCase() === 'upgrade' && !item.slot;
export const isUpgrade = (item) => String(item?.type || '').toLowerCase() === 'upgrade' || !!item?.isAttachment
  || ['upgrade', 'transport upgrade', 'mark'].includes(String(item?.slot || '').toLowerCase());

// Only one of each type fits on an item ("Scope", "Bayonet").
const SHARED_TAGS = ['upgrade', 'gear', 'artifact', 'mark', 'holy', 'other world', 'targa', 'targa plateau', 'rust', 'tech', 'dark stone', 'void', 'rune', 'tribal'];
const kindTags = (u) => (u?.tags || []).map((t) => String(t).toLowerCase()).filter((t) => !SHARED_TAGS.includes(t));

/** Tech Mastery (Trederran Camp): 1 extra Upgrade Slot on Guns, Hand Weapons and Weapons of War. */
export const masterySlot = (hero, item) => (hero && [].concat(hero.conditions?.permanent || []).some((c) => c?.camp === 'camp_mastery' && !c.removed) && (isWar(item) || [item.slot, ...(item.tags || [])].some((t) => t === 'Gun' || t === 'Hand Weapon')) ? 1 : 0);

/** Can this bought upgrade go on this item? */
export function canAttach(upgrade, item, hero = null) {
  if (!isRealItem(item) || isUpgrade(item) || slotsRemaining(item, hero) < slotsNeeded(upgrade)) return false;
  // Weapons of War have Tech Upgrade Slots: only Tech from the Trederran Camp fits, and it fits nothing else.
  if (isWar(item) !== !!upgrade.tech) return false;
  if (upgrade.twoHandedOnly && !item.twoHanded) return false;
  const applied = item.upgrades || [];
  if (!upgrade.stacks && applied.some((u) => u.name === upgrade.name || kindTags(u).some((t) => kindTags(upgrade).includes(t)))) return false;
  const targets = [].concat(upgrade.attachTo || upgrade.requires || 'Any').map((t) => String(t).toLowerCase());
  if (targets.some((t) => t === 'any' || t === 'any item')) return true;
  const type = String(item.slot || '').toLowerCase(), lines = [].concat(item.effects || []).join('\n');
  // "Any Clothing that gives you Armor" and "any Item with a Once per... ability".
  if (targets.includes('armor') && (item.tags || []).includes('Clothing') && /(^|\n)Armor \d\+/.test(lines)) return true;
  if (targets.includes('once per') && /\bonce per\b/i.test(lines)) return true;
  if (targets.includes(type) || targets.includes(String(item.name || '').toLowerCase())) return true;
  // Some Artifacts are saved with the hand they go in.
  const words = [item.type, ...(item.tags || [])].join(' - ').toLowerCase().split(/\s*[-·]\s*/);
  if (targets.some((t) => words.includes(t))) return true;
  return targets.some((t) => t.startsWith('transport')) && type === 'transport';
}

const real = (list) => (list || []).filter((i) => isRealItem(i));
/** Upgrades this Hero has that are not on anything yet. */
export const looseUpgrades = (hero) => [...equippedItems(hero?.gear).map((g) => g.item), ...real(hero?.inventory)].filter(isUpgrade);
/** Everything with room for this Upgrade, worn first. */
export const placesFor = (hero, upgrade) => [...equippedItems(hero?.gear).map((g) => g.item), ...real(hero?.inventory)].filter((i) => canAttach(upgrade, i, hero));

/** Move an Upgrade onto an owned item and pay for it. Returns a patch or null. */
export function attachUpgrade(hero, upgradeId, itemId) {
  const upgrade = looseUpgrades(hero).find((i) => i.id === upgradeId), cost = upgrade ? attachCost(upgrade) : 0, stone = Number(hero.darkStone) || 0;
  if (!upgrade || stone < cost) return null;
  let done = false;
  const change = (item) => {
    if (item?.id !== itemId || !canAttach(upgrade, item, hero)) return item;
    done = true;
    return applyUpgrade(item, upgrade);
  };
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).filter(([, item]) => item?.id !== upgradeId).map(([slot, item]) => [slot, change(item)]));
  const inventory = (hero.inventory || []).filter((i) => i?.id !== upgradeId).map(change);
  return done ? { gear, inventory, ...(cost ? { darkStone: stone - cost } : {}) } : null;
}

/** Take an Upgrade off again. The card goes to the inventory. The Dark Stone that was used is lost. */
export function detachUpgrade(hero, itemId, upgradeId) {
  let card = null;
  const change = (item) => {
    const up = item?.id === itemId && (item.upgrades || []).find((u) => u.id === upgradeId);
    if (!up) return item;
    card = up.card || { id: up.id, name: up.name, slot: 'Upgrade', effects: [up.description].filter(Boolean), tags: up.tags || ['Upgrade'], ...(up.mods ? { mods: up.mods } : {}), ...(up.slotsNeeded ? { slotsNeeded: up.slotsNeeded } : {}), ...(up.scale ? { scale: up.scale } : {}) };
    return { ...item, upgrades: item.upgrades.filter((u) => u !== up) };
  };
  const gear = Object.fromEntries(Object.entries(hero.gear || {}).map(([slot, item]) => [slot, change(item)]));
  const inventory = (hero.inventory || []).map(change);
  return card ? { gear, inventory: [...inventory, card] } : null;
}

/** Weight with the Suspensor: "counts as having one fewer Weight". */
export const lighter = (item) => (item?.upgrades || []).filter((u) => u.name === 'Suspensor' || u.name === 'Suspensor Harness').length;
export const upgradeCardId = (u) => cardIdOf(u.card || u);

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

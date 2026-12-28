// One place for "which card is this, where can it go, and is it a separate copy".

// Items in play need their own id (two Pistols are two things), while weapon
// stats are looked up by card. Older code made ids like "pistol::123::ab" and
// "pistol_1766600000000_42"; both lead back to the card id.
export function cardIdOf(item) {
  return item?.cardId || String(item?.id ?? '').replace(/::.*$/, '').replace(/_\d{13}(_\d+)?$/, '');
}

const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);

/** A separate copy of a card for a Hero to own. */
export function newItem(card) {
  const cardId = cardIdOf(card) || uid();
  return { ...card, cardId, id: `${cardId}::${uid()}` };
}

export const isRealItem = (it) => !!it && typeof it === 'object' && !!it.name
  && it.name !== 'Empty Slot' && !/^empty-/i.test(String(it.id || ''));

export const HANDS = ['Main Hand', 'Off Hand'];

// Printed item types that go in a slot with a different name.
const SLOT_FOR = {
  boots: 'Feet', hat: 'Head', helmet: 'Head', neck: 'Necklace', amulet: 'Necklace',
  'off-hand': 'Off Hand', 'clothing (torso)': 'Torso', body: 'Torso', eyes: 'Face',
};
const HAND_TYPES = ['gun', 'hand weapon', 'bow', 'main hand'];
// Used up, attached to something else, or learned. Never worn.
const NOT_WORN = ['token', 'tokens', 'upgrade', 'transport upgrade', 'saddle', 'spurs', 'spell',
  'consumable', 'whiskey', 'tonic', 'explosive', 'hatchet', 'fungus', 'poster'];
const WORN_SLOTS = ['main hand', 'off hand', 'head', 'torso', 'coat', 'gloves', 'hands', 'pants', 'feet',
  'shoulders', 'face', 'necklace', 'belt', 'ring', 'light source', 'container', 'ally', 'misc', 'mark', 'charm',
  'book', 'injection', 'blessing', 'blessed aura', 'ammo', 'transport', 'badge', 'glyph', 'arrow'];

/** Can this item go in this slot? Condition and free-hand checks are separate. */
export function fitsSlot(item, slot) {
  if (!item) return false;
  const target = String(slot).toLowerCase();
  const tags = (item.tags || []).map((t) => String(t).toLowerCase());
  // Some shop items only say what they are in their tags.
  const type = String(item.slot || '').trim().toLowerCase()
    || tags.find((t) => HAND_TYPES.includes(t) || SLOT_FOR[t] || NOT_WORN.includes(t) || WORN_SLOTS.includes(t)) || '';
  if (type === target) return true;
  if (target === 'blessed aura') return tags.includes('blessed aura');
  if (HAND_TYPES.includes(type) && HANDS.includes(slot)) return true;
  if (SLOT_FOR[type]) return SLOT_FOR[type] === slot;
  if (NOT_WORN.includes(type)) return false;
  // Extra and hand-made slots take whatever has no place of its own.
  const spare = !WORN_SLOTS.includes(target);
  return spare && (tags.includes('nohandslot') || (!WORN_SLOTS.includes(type) && !HAND_TYPES.includes(type)));
}

const mirrored = (gear) => isRealItem(gear?.['Main Hand']) && gear['Main Hand'].twoHanded
  && gear['Main Hand'].id === gear['Off Hand']?.id;

/** Equipped items, counting a two-handed one once. */
export function equippedItems(gear = {}) {
  const skip = mirrored(gear);
  return Object.entries(gear || {}).filter(([slot, it]) => isRealItem(it) && !(skip && slot === 'Off Hand'))
    .map(([slot, item]) => ({ slot, item }));
}

/**
 * Give every owned item its own id. Copies used to share the card's id, and the
 * Gear screen hid all but the first. Returns { gear, inventory }, or null when
 * nothing needs changing.
 */
export function separateCopies(hero) {
  const seen = new Set();
  let changed = false;
  const fix = (item) => {
    if (!isRealItem(item)) return item;
    if (item.id && !seen.has(String(item.id))) { seen.add(String(item.id)); return item; }
    changed = true;
    const next = newItem(item);
    seen.add(next.id);
    return next;
  };
  const gear = { ...(hero?.gear || {}) };
  for (const { slot, item } of equippedItems(gear)) gear[slot] = fix(item);
  if (mirrored(hero?.gear)) gear['Off Hand'] = gear['Main Hand'];
  const inventory = (Array.isArray(hero?.inventory) ? hero.inventory : []).map(fix);
  return changed ? { gear, inventory } : null;
}

const emptySlot = (slot) => ({ id: `empty-${slot.replace(/\s+/g, '').toLowerCase()}`, name: 'Empty Slot', slot });

/**
 * Put an owned item in a slot, or clear the slot when itemId is empty. Whatever
 * was there goes back to the inventory once. Hand limits and injuries are the
 * caller's job. Returns { gear, inventory }, or null when nothing changes.
 */
export function equipItem(hero, slot, itemId, prepare = (item) => item) {
  const gear = { ...(hero?.gear || {}) };
  let inventory = [...(hero?.inventory || [])];
  const item = itemId ? inventory.find((i) => String(i?.id) === String(itemId)) : null;
  if (itemId && !item) return null;

  const bothHands = !!item?.twoHanded && HANDS.includes(slot);
  const removed = new Map();
  const clear = (s) => {
    const old = gear[s];
    if (isRealItem(old)) removed.set(String(old.id), old);
    gear[s] = emptySlot(s);
  };
  const wasMirrored = mirrored(gear);
  if (!item && !isRealItem(gear[slot])) return null;
  if (bothHands || (wasMirrored && HANDS.includes(slot))) HANDS.forEach(clear);
  else clear(slot);

  if (item) {
    inventory = inventory.filter((i) => i !== item);
    const worn = prepare(item);
    for (const s of bothHands ? HANDS : [slot]) gear[s] = worn;
  }
  for (const [id, old] of removed) if (!inventory.some((i) => String(i?.id) === id)) inventory.push(old);
  return { gear, inventory };
}

/** Dark Stone built into an item. Cards mark it with an icon, `darkStone`, `carries` or `contains`. */
export function itemDarkStone(it) {
  if (!isRealItem(it)) return 0;
  const n = Number(it.contains?.darkStone ?? it.carries?.darkStone ?? (typeof it.darkStone === 'number' ? it.darkStone : 0)) || 0;
  // Attached Upgrades keep their own Dark Stone icon.
  const extra = (it.upgrades || []).reduce((sum, u) => sum + (Number(u?.darkStone) || (u?.darkStone === true ? 1 : 0)), 0);
  return extra + (n || (it.darkStoneIcon || it.hasDarkStone || it.dsIcon || it.darkstone || it.darkStone === true || it.isDarkStone ? 1 : 0));
}

/** All the Dark Stone a Hero carries: loose shards, worn items and the inventory. */
export function darkStoneCarried(hero) {
  const items = [...equippedItems(hero?.gear).map((g) => g.item), ...(hero?.inventory || [])].filter(Boolean);
  const each = [...new Map(items.map((it, i) => [it.id ?? i, it])).values()];
  return (Number(hero?.darkStone) || 0) + each.reduce((n, it) => n + itemDarkStone(it), 0);
}

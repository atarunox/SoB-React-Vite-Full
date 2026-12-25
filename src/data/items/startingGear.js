// What each class starts with.
//
// Sources, noted per class:
//   contents  card lists for the core sets and hero packs, which name the class
//   sheet     another player's published level 1 Hero sheets
//   publisher Flying Frog product text or errata
// `complete: false` means there may be more on the printed Hero sheet.
// Classes with no source are left out, so the Gear screen can say so.
import { gearCards } from './gearCards.js';
import { newItem, fitsSlot, isRealItem, equippedItems, HANDS } from '../../utils/items.js';

// Starting cards that are not in the Gear deck. They stay out of gearCards so
// nobody draws them as loot. `needsCard`: the name is confirmed, the rules text
// is not, so the app shows no stats for it.
const UNKNOWN = ['Card text not entered yet. Use the printed card.'];
const card = (id, name, slot, extra = {}) => ({ id, name, slot, starting: true,
  effects: UNKNOWN, needsCard: true, twoHanded: false, ...extra });

export const STARTING_CARDS = [
  { id: 'marshal_badge', name: 'Marshal Badge', slot: 'Badge', starting: true, twoHanded: false,
    effects: ['Once per Adventure, give all Heroes +2 Shots with a Gun or +2 Combat (they choose) during their next Activation.'] },
  card('dynamite_satchel', 'Dynamite Satchel', 'Container'),
  card('trusty_pistol', 'Trusty Pistol', 'Gun', { tags: ['Gun', 'Pistol'] }),
  card('heavy_pick_axe', 'Heavy Pick Axe', 'Hand Weapon'),
  card('miners_canteen', "Miner's Canteen", 'Container'),
  card('dark_stone_hatchet', 'Dark Stone Hatchet', 'Hand Weapon', { tags: ['Blade'] }),
  // Spirit Magik learned from a Starting Upgrade. Listed so it is not forgotten.
  card('spell_ancestral_shield', 'Ancestral Shield', 'Spell'),
  card('spell_warriors_speed', "Warrior's Speed", 'Spell'),
  card('spell_bear_form', 'Bear Form', 'Spell'),
];

const byId = (id) => {
  const found = STARTING_CARDS.find((c) => c.id === id) || gearCards.find((c) => c.id === id);
  if (!found) throw new Error(`No starting card ${id}`);
  return found;
};
// Names used by the class cards in heroClassCards.js.
const byName = (name) => STARTING_CARDS.find((c) => c.name === name) || gearCards.find((c) => c.name === name) || null;

export const CLASS_STARTING_GEAR = {
  bandido: { items: ['pistol_standard'], source: 'contents, sheet' },
  gunslinger: { items: ['pistol_standard'], source: 'contents' },
  saloongirl: { items: ['hold_out_pistol'], source: 'contents, sheet' },
  usmarshal: { items: ['us_marshal_shotgun', 'marshal_badge'], source: 'contents' },
  prospector: { items: ['heavy_pick_axe', 'miners_canteen'], source: 'sheet' },
  drifter: { items: ['trusty_pistol'], source: 'publisher', complete: false },
  frontierdoc: { items: ['docs_bag'], source: 'publisher', complete: false },
  cowboy: { items: ['lasso'], source: 'player review', complete: false },
  darkstoneshaman: { items: ['shaman_staff', 'dark_stone_satchel'], source: 'player review (3 items, one not named)', complete: false },
  trederranveteran: { items: ['veterans_breath_mask', 'worn_trench_coat', 'trusty_trench_pistol'], source: 'contents, sheet' },
};

export function startingGearFor(hero) {
  const key = String(hero?.heroClass || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^bandida$/, 'bandido');
  const known = CLASS_STARTING_GEAR[key];
  const upgrade = hero?.selectedClassCard || hero?.classCard;
  const cards = [...(known?.items || []).map(byId),
    ...(upgrade?.startingItems || []).map((name) => byName(name)
      || { id: `starter-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name, slot: 'Misc', starting: true, needsCard: true, effects: UNKNOWN })];
  return { cards, known: !!known, complete: !!known && known.complete !== false };
}

/** Starting cards this Hero does not have. Counts copies, so Twin Guns needs two Pistols. */
export function missingStartingGear(hero) {
  const owned = [...equippedItems(hero?.gear).map((e) => e.item), ...(hero?.inventory || [])]
    .filter(isRealItem).map((it) => it.name);
  return startingGearFor(hero).cards.filter((c) => {
    const at = owned.indexOf(c.name);
    if (at >= 0) owned.splice(at, 1);
    return at < 0;
  });
}

const WEAR_IN = ['Main Hand', 'Off Hand', 'Head', 'Torso', 'Coat', 'Face', 'Badge', 'Container', 'Misc'];

/**
 * Add the missing starting cards, wearing each one where there is room and
 * keeping the rest in the inventory. Returns a patch. Never replaces anything.
 */
export function grantStartingGear(hero) {
  const gear = { ...(hero?.gear || {}) };
  const inventory = [...(hero?.inventory || [])];
  const free = (slot) => !isRealItem(gear[slot]);
  for (const c of missingStartingGear(hero)) {
    const item = newItem(c);
    const slot = WEAR_IN.find((s) => fitsSlot(item, s) && free(s) && (!item.twoHanded || HANDS.every(free)));
    if (!slot) { inventory.push(item); continue; }
    gear[slot] = item;
    if (item.twoHanded) for (const hand of HANDS) gear[hand] = item;
  }
  return { gear, inventory, startingGearSettled: true };
}

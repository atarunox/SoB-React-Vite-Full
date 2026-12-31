// What each class starts with.
//
// Sources, noted per class:
//   contents  card lists for the core sets and hero packs, which name the class
//   sheet     another player's published level 1 Hero sheets
//   publisher Flying Frog product text or errata
// `complete: false` means there may be more on the printed Hero sheet.
// Classes with no source are left out, so the Gear screen can say so.
import { packGear } from './adventurePacks.js';
import { gearCards } from './gearCards.js';
import { ADVENTURE_HEROES } from '../adventureHeroes.js';
import { FORTRESS_GEAR, FORTRESS_HEROES } from '../fortressHeroes.js';
import { newItem, fitsSlot, isRealItem, equippedItems, HANDS } from '../../utils/items.js';

// Starting cards that are not in the Gear deck. They stay out of gearCards so
// nobody draws them as loot. `needsCard`: the name is confirmed, the rules text
// is not, so the app shows no stats for it.
const UNKNOWN = ['Card text not entered yet. Use the printed card.'];
const card = (id, name, slot, extra = {}) => ({ id, name, slot, starting: true,
  effects: UNKNOWN, needsCard: true, twoHanded: false, ...extra });

export const STARTING_CARDS = [
  ...FORTRESS_GEAR,
  // The Sorcerer's Starting Upgrade. Its card has not been scanned.
  card('spell_elemental_blast', 'Elemental Blast', 'Spell'),
  { id: 'marshal_badge', name: 'Marshal Badge', slot: 'Badge', starting: true, twoHanded: false,
    effects: ['Once per Adventure, give all Heroes +2 Shots with a Gun or +2 Combat (they choose) during their next Activation.'] },
  { id:'dynamite_satchel', name:'Dynamite Satchel', slot:'Container', starting:true, weight:1, value:400, effects:['Outlaw only. Holds up to 5 Dynamite tokens.'] },
  { id:'jargono_bow', name:'Jargono Bow', slot:'Bow', starting:true, tags:['Gear','Jargono','Bow','Tribal'], twoHanded:true, weight:1, value:600, upgradeSlots:2, effects:['Range 7, Shots 1, Critical on 5 or 6. D8 Damage.'] },
  { id:'tribal_shield', name:'Tribal Shield', slot:'Main Hand', starting:true, tags:['Gear','Jargono','Shield','Tribal'], weight:1, value:650, effects:['Tribal only. Armor 5+.'], mods:{Armor:'5+'} },
  { id:'starting_carbine', name:'Carbine', slot:'Gun', starting:true, tags:['Gun','Rifle'], twoHanded:true, weight:1, upgradeSlots:2, value:400, effects:['Range 8, Shots 3.'] },
  { id:'starting_peacekeeper', name:'Peacekeeper Pistol', slot:'Gun', starting:true, tags:['Gun','Pistol','Law'], weight:1, upgradeSlots:1, value:250, effects:['Law only. Range 6, Shots 3.'] },
  { id:'indian_hatchet', name:'Indian Hatchet', slot:'Hand Weapon', starting:true, tags:['Hand Weapon','Tribal'], weight:1, upgradeSlots:2, value:250, effects:['Tribal, Traveler or Frontier only. Combat Hits do +1 Damage.'] },
  { id:'old_lantern', name:'Old Lantern', slot:'Light Source', starting:true, tags:['Light Source','Fire'], weight:0, effects:['Light Source.'] },
  { id:'sheriff_badge', name:'Sheriff Badge', slot:'Badge', starting:true, tags:['Law','Icon'], effects:['Law only. Once per Adventure give all Heroes +2 Shots with a Gun or +2 Combat (their choice) on their next activation.'] },
  { id:'trusty_pistol', name:'Trusty Pistol', slot:'Gun', starting:true, tags:['Gear','Gun','Pistol'], twoHanded:false, weight:1, upgradeSlots:2, value:600, restrictions:['Frontier Heroes Only'], effects:['Range 6', "Shots equal to the Hero's Agility."] },
  { id:'officers_sabre', name:"Officer's Sabre", slot:'Hand Weapon', starting:true, tags:['Trederra','Blade','Hand Weapon'], twoHanded:false, weight:1, upgradeSlots:2, value:150, effects:['Once per turn, force an adjacent Enemy to Re-roll one of its To Hit rolls.'] },
  { id:'old_dark_stone_carbine', name:'Old Dark Stone Carbine', slot:'Gun', starting:true, tags:['Trederra','Gun','Shotgun'], twoHanded:true, weight:1, upgradeSlots:2, value:350, effects:['Range 10, Shots 2.','Take 1 Corruption Hit to fire.','Uses the D8 for Damage.'] },
  { id:'wanderers_katana', name:"Wanderer's Katana", slot:'Hand Weapon', starting:true, tags:['Gear','Blade','Hand Weapon'], twoHanded:true, weight:1, upgradeSlots:2, value:400, mods:{'Max Fury':2}, effects:['+2 Max Fury','Once per turn, you may spend 3 Fury to add +D3 Damage to one of your Combat Hits.'] },
  { id:'ronins_helmet', name:"Ronin's Helmet", slot:'Hat', starting:true, tags:['Gear','Clothing','Hat','Face'], twoHanded:false, weight:1, upgradeSlots:1, value:600, restrictions:['Samurai Only'], effects:['All adjacent Enemies that do not have the ability Fear, Terror, or Unspeakable Terror are -1 Defense.'] },
  { id:'heavy_pick_axe', name:'Heavy Pick Axe', slot:'Hand Weapon', starting:true, tags:['Hand Weapon'], twoHanded:true, weight:1, upgradeSlots:2, value:650, effects:['Requires Strength 4 or higher to use.','Your Melee Attacks use the D8 To Hit (6, 7, or 8 count as a Critical Hit).','Your Combat Hits are +1 Damage.'] },
  { id:'miners_canteen', name:"Miner's Canteen", slot:'Container', starting:true, tags:['Container'], twoHanded:false, weight:1, upgradeSlots:0, value:350, effects:['Frontier Heroes only.','Once per Adventure, Heal 2D6 Wounds or 2D6 Sanity Damage.'] },
  { id:'dark_stone_hatchet', name:'Dark Stone Hatchet', slot:'Hand Weapon', starting:true, tags:['Gear','Dark Stone','Tribal','Hand Weapon'], twoHanded:false, weight:1, upgradeSlots:1, value:550, darkStone:1, effects:['Your Combat Hits are +1 Damage while the Darkness is in the bottom Stage of the Depth Track, +2 in the middle Stage, or +3 in the top Stage (closest to the Mine Entrance).'] },
  ...packGear,
  // Trederran equipment names are printed on the sheets, weapon cards still needed.
  ...[["Explorer's Armor", 'Torso'], ['Conquistador Armor', 'Torso'], ['Jaguar Armor', 'Torso'], ['Mail Armor', 'Torso'],
    ['Morion Helmet', 'Hat'], ['Ornate Helmet', 'Hat'], ["Raider's Helmet", 'Hat'],
    ['Spanish Sword', 'Hand Weapon'], ['Dueling Blades', 'Hand Weapon'], ['Macuahuitl', 'Hand Weapon'], ['Aztec Spear', 'Hand Weapon'],
    ['Viking Axe', 'Hand Weapon'], ['War Axe', 'Hand Weapon'], ['Norse Sword', 'Hand Weapon'], ['Berserker Axe', 'Hand Weapon'],
    ['Crossbow', 'Bow'], ["Huscarl's Bow", 'Bow'], ['Chimalli Round Shield', 'Main Hand'], ['Shield', 'Main Hand'],
    ['Strike Team Helmet','Hat'], ['T-16 Field Pistol','Gun'], ["Commander's Gas Mask",'Face'],
    ["Sergeant's Sabre",'Hand Weapon'], ['Mk 3 Trench Pistol','Gun'], ['Trederran Long Coat','Coat'],
    ['Pathfinder Harness','Torso'], ['T-80 DS Carbine','Gun'], ['Stealth Hood','Hat'],
    ['Arc Light Pistol','Gun'], ['V-Wave Scanner','Misc'],
    ['Heavy Furs', 'None'], ['Wolf Pelt', 'None'],
  ].map(([name, slot]) => card('starter_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name, slot)),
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

export const printedStarters = [
  ...STARTING_CARDS.filter(c => !c.needsCard),
  ...['dark_stone_blade','pistol_standard','holy_book_combat','hunting_rifle','hold_out_pistol','us_marshal_shotgun'].map(byId),
];

export const CLASS_STARTING_GEAR = {
  bandido: { items: ['pistol_standard'], source: 'contents, sheet' },
  gunslinger: { items: ['pistol_standard'], source: 'contents' },
  saloongirl: { items: ['hold_out_pistol'], source: 'contents, sheet' },
  usmarshal: { items: ['us_marshal_shotgun', 'marshal_badge'], source: 'contents' },
  prospector: { items: ['heavy_pick_axe', 'miners_canteen'], source: 'sheet' },
  gambler: { items: ['pistol_standard'], source: 'printed Hero sheet' },
  outlaw: { items: ['outlaw_pistol', 'outlaw_pistol', 'bandana'], source: 'printed Hero sheet' },
  // From here on: the printed Hero sheet.
  drifter: { items: ['trusty_pistol'], source: 'printed Hero sheet' },
  frontierdoc: { items: ['docs_bag'], source: 'printed Hero sheet' },
  cowboy: { items: ['pistol_standard', 'lasso', 'bandana'], source: 'printed Hero sheet' },
  darkstoneshaman: { items: ['shaman_staff', 'dark_stone_satchel'], source: 'printed Hero sheet' },
  jargononative: { items: ['tribal_shield', 'dark_stone_blade'], source: 'printed Hero sheet' },
  trederranveteran: { items: ['veterans_breath_mask', 'worn_trench_coat', 'trusty_trench_pistol'], source: 'printed Hero sheet' },
  orphan: { items: ['pistol_standard'], source: 'printed Hero sheet' },
  indianscout: { items: ['starting_carbine', 'indian_hatchet'], source: 'printed Hero sheet' },
  lawman: { items: ['starting_peacekeeper', 'sheriff_badge'], source: 'printed Hero sheet' },
  preacher: { items: ['holy_book_combat'], source: 'printed Hero sheet' },
  rancher: { items: ['hunting_rifle'], source: 'printed Hero sheet' },
  wanderingsamurai: { items: ['wanderers_katana'], source: 'printed Hero sheet' },
};

const itemIdNamed = (name) => STARTING_CARDS.find((c) => c.name === name && c.id.startsWith('starter_')).id;
for (const [name, h] of Object.entries(ADVENTURE_HEROES))
  CLASS_STARTING_GEAR[name.toLowerCase().replace(/[^a-z0-9]/g, '')] = { items: h.startingItems.map(itemIdNamed), source: 'printed Hero sheet' };

for (const [name, h] of Object.entries(FORTRESS_HEROES))
  CLASS_STARTING_GEAR[name.toLowerCase().replace(/[^a-z0-9]/g, '')] = { items: h.startingItems.map((n) => byName(n).id), source: 'printed Hero sheet' };

export function startingGearFor(hero) {
  const key = String(hero?.heroClass || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^bandida$/, 'bandido');
  const known = CLASS_STARTING_GEAR[key];
  const upgrade = hero?.selectedClassCard || hero?.classCard;
  const swapped = upgrade?.replaces || [];
  // One copy goes for each name, so a Hitman keeps the other Outlaw Pistol.
  const toSwap = [...swapped];
  const own = (known?.items || []).map(byId).filter((c) => { const at = toSwap.indexOf(c.name); if (at >= 0) toSwap.splice(at, 1); return at < 0; });
  const added = (upgrade?.startingItems || []).map((name) => byName(name)
    || { id: `starter-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name, slot: 'Misc', starting: true, needsCard: true, effects: UNKNOWN });
  // A swapped-in weapon is the one to hold.
  // Track the source per copy. Twin Guns and the Hero sheet use the same Pistol card.
  const sheet = own.map(card => ({ card, fromUpgrade: false }));
  const upgradeItems = added.map(card => ({ card, fromUpgrade: true }));
  const all = swapped.length ? [...upgradeItems, ...sheet] : [...sheet, ...upgradeItems];
  // A starting Spell is already in the Hero's own deck (data/heroDecks.js), not in the bag.
  const entries = all.filter(e => e.card.slot !== 'Spell');
  return { entries, spells: all.filter(e => e.card.slot === 'Spell').map(e => e.card.name), cards: entries.map(e => e.card), known: !!known, complete: !!known && known.complete !== false };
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

const WEAR_IN = ['Main Hand', 'Off Hand', 'Head', 'Torso', 'Coat', 'Face', 'Pants', 'Badge', 'Container',
  'Shoulders', 'Gloves', 'Hands', 'Feet', 'Belt', 'Necklace', 'Ring', 'Charm', 'Book', 'Ammo', 'Misc'];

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
  const tokens = Object.entries((hero?.selectedClassCard || hero?.classCard)?.startingTokens || {});
  if (!tokens.length || hero?.startingGearSettled) return { gear, inventory, startingGearSettled: true };
  const bag = hero?.sidebags && typeof hero.sidebags === 'object' ? hero.sidebags : { capacity: 6 };
  return { gear, inventory, startingGearSettled: true,
    sidebags: { ...bag, items: [...(bag.items || []), ...tokens.map(([name, qty]) => ({ id: 'starting-' + name.toLowerCase(), name, qty }))] } };
}

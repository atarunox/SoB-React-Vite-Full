import { VILLAGE_GOODS } from '../townLocations/FeudalVillage/villageTypes.js';
import { DEC28_GEAR, DEC28_MINE, DEC28_WORLDS, TARGA_ARTIFACTS } from './dec28Cards.js';
import { DEC29_GEAR, FEUDAL_GEAR } from './feudalGear.js';
import { FORTRESS_ARTIFACTS } from './fortressArtifacts.js';
import { LIBRARY_ARTIFACTS, NORSE_ARTIFACTS, NORSE_GEAR } from './norseItems.js';
import { SPANISH_ARTIFACTS, SPANISH_GEAR, VALLEY_ARTIFACTS } from './valleyItems.js';
import { FOREST_ARTIFACTS, BELLY_ARTIFACTS, LATE_FORTRESS } from './forestBellyArtifacts.js';
import { DEC27_ARTIFACTS, DEC27_GEAR, PACK_NAME, PACK_OF } from './dec27Cards.js';
// Corrections read off Bryan's scans of the Gear and Artifact cards. Each entry
// replaces those fields of the card with that name. Ids never change, so saved
// heroes keep their items.
//   weight = anvils, darkStone = Dark Stone icons, upgradeSlots = printed circles.

/** What changed on each corrected card, by card id. Heroes own copies, so utils/ownedItems.js uses this to update them. */
export const CORRECTED = new Map();
export const CARD_REV = 1;
/** Corrected again later: owned copies already on revision 1 get these too. */
export const LATER = { 'Masterclass Revolver': 2, 'Horrific Statue': 2 };
export const cardRevOf = (item) => LATER[item?.name] || CARD_REV;

function correct(it, fix) {
  const before = { ...it };
  Object.assign(it, fix);
  if (it.world === 'Derelict Ship' && it.rules) { it.effects = it.rules; delete it.rules; }
  const change = {};
  for (const k of new Set([...Object.keys(before), ...Object.keys(it)])) if (JSON.stringify(before[k]) !== JSON.stringify(it[k])) change[k] = it[k];
  if (!Object.keys(change).length || !it.id) return;
  CORRECTED.set(it.id, change);
  it.cardRev = cardRevOf(it);
}

const none = { weight: 0 };

export const GEAR_FIXES = {
  // Printed in a red bar on the card.
  'Outlaw Pistol': { restrictions: ['Outlaw Only'] },
  'Rattlesnake Fangs': { restrictions: ['Law or Outlaw Only'] },
  'Rusty Badge': { restrictions: ['Law or Outlaw Only'] },
  // The replacement rules are on the Hero leaflets.
  'Collection Jar': { restrictions: ["If lost, buy another for $800 at the Doc's Office"] },
  Lasso: { effects: ['Once per Fight, at any time, choose an Enemy within Range 5 and Line of Sight to Rope.', 'While Roped, that Enemy may not move and is -1 Combat and -1 Defense.', "At the start of each of that Enemy's Activations, make a Strength 5+ test to keep it Roped (6+ if Large, or 6+ with 2 successes if Extra Large or bigger). If failed, it is released.", 'Enemies that can move through other models break free automatically.'], restrictions: ['Limit 1', 'Cowboy Only', 'May not be sold, given away or chosen as an Item to discard. If lost, replaced free at the start of any Town Stay'] },
  'Dark Fragment': { slot: 'Misc', value: 0, darkStone: 2, tags: ['Gear', 'Cynder', 'Magik', 'Darkness'] },
  "Fallen Gunfighter's Pistol": { effects: ['Range 6', 'Shots 3', "Once per turn, you may take 3 Wounds, ignoring Defense, to add +2 Damage to a Hit with the Fallen Gunfighter's Pistol."], darkStone: true },
  'Gunpowder Keg': { effects: ['Discard to throw, just like Dynamite. After any Bounce, any models in the same and adjacent spaces take Peril Die Wounds, ignoring Defense. Any other models on the same Map Tile take 2 Hits from falling debris.'] },
  'Keg of Dynamite': { weight: 2, effects: ['Discard to throw as a Ranged Attack (like Dynamite). Once the Keg lands in a space, it breaks apart and Peril Die Dynamite tokens fall out of it, each Bouncing D3 spaces before exploding.'] },
  Garland: { effects: ['When attacking you, Undead Enemies are -1 To Hit (rolls of 6 still trigger abilities).', 'You automatically pass all Escape tests for Undead Enemies.'] },
  'Iron Cross': { upgradeSlots: 0, effects: ['+1 Combat', 'When attacking you, Demons, Undead, and Ghosts are -1 on their To Hit rolls (a roll of a 6 still triggers abilities).'] },
  'Critter Trap': { effects: ['Free Attack (Once per Adventure): Choose a Small size Enemy adjacent to you and remove it from play to stuff it in the empty Critter Trap (place a marker here to show that the trap is now full).', 'While in Town, you may sell the trapped Enemy for Peril Die x $50. This empties the Critter Trap.'] },
  "Vampire Hunter's Shotgun": { restrictions: ['May not use Dark Stone upgrades'] },
  "Forgesmith's Hammer": { darkStone: true, effects: ['Your Combat Hits may now use the Peril Die for Damage, instead of a normal D6.', 'If carried by a Blacksmith Ally, Heroes may use his Dark Stone Enhancement ability up to twice per Turn, instead of only once.'] },
  'Traveling Boots': { upgradeSlots: 1 },
  'Army Tent': { twoHanded: false },
  'Dark Stone Daggers': { upgradeSlots: 2 },
  // Its one circle is what it needs, not room for more.
  'Rune of the Void': { upgradeSlots: 0 },
  'Mark of the Faithful': { scale: [{ stat: 'Health', per: 'Spirit' }] },
  Shotgun: { weight: 1 },
  Pistol: { weight: 1, upgradeSlots: 2 },
  'Old Map': none,
  'Transfusion Kit': { restrictions: ['Requires Cunning 3 or higher to use'] },
  'Ally: Faithful Dog': { effects: ['Gain 1 Faithful Dog Ally (choose Basic/Advanced) to use for the rest of this Adventure.', 'If you already have an Advanced Faithful Dog in the Hero Posse, you may discard this card to immediately give it D3 Ally XP.', 'If Advanced was chosen, at the start of the next Adventure you may pay half the normal cost (rounding up to the nearest $5) to fully purchase this Ally.'] },
  Bandolier: { name: 'Bandolier Strap', slot: 'Shoulders', weight: 1, upgradeSlots: 2, effects: ['Once per turn, you may Re-roll a Ranged To Hit Roll.'], restrictions: ['Frontier, Traveler, or Outlaw Only'] },
};

export const NEW_GEAR = [
  { id: 'old_keys', name: 'Old Keys', slot: 'Misc', tags: ['Gear', 'Key'], effects: ['Discard Old Keys when you are drawing one or more Loot cards to draw D3 extra.'], value: 50, weight: 0, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: ['Discard to use'] },
  { id: 'executioner_pistol', name: 'Executioner Pistol', slot: 'Gun', tags: ['Gear', 'Gun', 'Pistol'], effects: ['Range 6', 'Shots 2', 'Damage +1'], value: 300, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 1, restrictions: [] },
  // Sold only in the matching type of Town, so never drawn from the Gear deck.
  { id: 'town_dark_stone_pick', name: 'Dark Stone Pick', slot: 'Hand Weapon', tags: ['Gear', 'Hand Weapon'], effects: ['+1 Combat', 'Once per Turn, add +1 Damage to one of your Combat Hits.'], value: 800, weight: 1, darkStone: true, upgradeSlots: 1, restrictions: [], townOnly: 'Mining Town' },
  { id: 'town_sifting_pan', name: 'Sifting Pan', slot: 'Misc', tags: ['Gear'], effects: ['Once per turn, you may cancel and re-draw a Scavenge card just drawn. After each use, roll a D6. Discard on the roll of 1. Limit One.'], value: 300, weight: 0, darkStone: false, upgradeSlots: 0, restrictions: ['Limit One'], townOnly: 'Mining Town' },
  { id: 'town_blasting_caps', name: 'Dark Stone Blasting Caps', slot: 'Explosive', tags: ['Gear', 'Explosive'], effects: ['Discard to make all of your Dynamite do +2 Damage until the end of the Adventure.'], value: 100, weight: 0, darkStone: true, upgradeSlots: 0, restrictions: ['Limit One per Town Stay'], townOnly: 'Mutant Town' },
  { id: 'town_rail_spike', name: 'Rail Spike', slot: 'Misc', tags: ['Gear', 'Exploration'], effects: ['Discard to prevent the Darkness from moving forward a space on the Depth Track. Limit One.'], value: 200, weight: 0, darkStone: false, upgradeSlots: 0, restrictions: ['Limit One'], townOnly: 'Mutant Town' },
  { id: 'town_diablo_bullets', name: 'Diablo Bullets', slot: 'Ammo', tags: ['Gear', 'Ammo'], effects: ['Lasts for one Adventure (when used, replaces any current Ammo).', 'All of your Gun Hits do an extra 1 Wound to the target, bypassing Defense, Armor, Cover, and Abilities.'], value: 300, weight: 0, darkStone: 2, upgradeSlots: 0, restrictions: [], townOnly: 'Outlaw Town' },
  { id: 'town_dark_stone_salve', name: 'Dark Stone Salve', slot: 'Misc', tags: ['Gear', 'Medical'], effects: ['Discard to Heal one Injury or Mutation on the D6 roll of 3+.'], value: 500, weight: 0, darkStone: true, upgradeSlots: 0, restrictions: ['Limit One per Town Stay'], townOnly: 'Plague Town' },
  { id: 'town_plague_leeches', name: 'Plague Leeches', slot: 'Misc', tags: ['Gear', 'Medical', 'Creature'], effects: ['Discard to remove D6 Corruption Points. If a 1 or 2 was rolled, take D6 Wounds, ignoring Defense, as well. Limit One.'], value: 200, weight: 0, darkStone: false, upgradeSlots: 0, restrictions: ['Limit One'], townOnly: 'Plague Town' },
];

const MINE_SLOTS = { 'Trederran Trench Pistol': 1, 'Brace of Dark Stone Pistols': 1, 'Black Fang Hatchet': 1, 'Masterclass Revolver': 3, 'Hell Pistol': 1, 'Hell Sword': 1, 'Book of the Occult': 1 };
const MINE_STONE = { 'Dark Stone Gloves': 1, 'Dark Stone Prism': 1, 'Crushed Dark Stone': 1, 'Brace of Dark Stone Pistols': 2, 'Shadow Shard': 2, 'Horrific Statue': 1, 'Void Hood': 1, 'Void Lantern': 1, 'Amulet of Trondo': 1, 'Phase Dagger': 1, 'Void Catcher': 1 };
const MINE_LIGHT = ['Horrific Statue', 'Hell Bullets', 'Jewel of the Void', 'Void Scroll', 'Scroll of Flames', 'Vial of Brimstone Ash', 'Life Water', 'Liquid Sunlight', "Angel's Tears", 'Soul Shard', 'Soul Parasite', 'Crushed Dark Stone', 'Ring of Zu', 'Divine Scroll of Protection', 'Void Lantern', 'Otherworld Artifact'];
const MINE_FIXES = {
  'Book of the Occult': { value: 125 },
  'Masterclass Revolver': { effects: ['Range 8; Shots 2.', 'If equipped in both hands (nothing in the other hand), +1 Shot, +1 Damage, and ignores Armor.'] },
  'Void Lantern': { effects: ['Use 2 Peril Dice for Hold Back the Darkness tests.', "If doubles are rolled, you also take D6 Horror Hits and every other Hero takes 1 Horror Hit, as the Lantern's light shows you glimpses into the Void.", 'Limit one Light Source in the Hero Posse.'] },
  'Phase Dagger': { effects: ['Take 1 Corruption Hit to use.', 'Free Attack (Once per Fight): 1 Combat. Ignores Defense. Uses the Peril Die for Damage.'] },
  'Hellfire Ring': { effects: ['Once per Adventure, you may make the following Free Attack:', 'Choose any space on your Map Tile. Every model in and adjacent to that space takes a Hit causing 2D6 Damage.'] },
  'Dark Stone Prism': { effects: ['You may focus the light of the Lantern through the Dark Stone Prism.', "Free Attack (Once per Fight) - While in the same or adjacent space as the Lantern, use 1 Grit to count out a straight line 'beam' from your space a number of spaces equal to the Hold Back the Darkness roll this turn. Any model in a space the 'beam' passes into takes D3 Wounds, ignoring Defense."] },
  'Cross of Hidalgo': { effects: ['+1 Lore.', 'Once per turn, you may use 1 Grit to add +D6 Damage to one of your Combat Hits against a Demon or Ghost.'] },
  'Lost Army Hell Musket': { twoHanded: true, tags: ['Artifact', 'Gun', 'Rifle', 'Lost Army'] },
};
export function fixMineArtifacts(list) {
  const straight = (s) => s.replace(/[’‘]/g, "'");
  for (const it of list) {
    const n = straight(it.name).replace(/ \(.*\)$/, '');
    correct(it, { upgradeSlots: MINE_SLOTS[n] ?? 0, darkStone: MINE_STONE[n] ?? false, weight: MINE_LIGHT.includes(n) ? 0 : 1, ...MINE_FIXES[n] });
  }
  list.push(...[...DEC27_ARTIFACTS, ...DEC28_MINE].filter((n) => !list.some((it) => it.id === n.id)));
  return list;
}

const ship = (value, rest = {}) => ({ value, weight: 0, upgradeSlots: 0, darkStone: false, ...rest });
const SHIP = {
  'Boarding Rifle': ship(650, { weight: 1, upgradeSlots: 2, twoHanded: true }),
  'Control Pad': ship(325, { weight: 1, rules: ['Once per Adventure, roll a D6 for every Auto Turret and Robot Enemy on your Map Tile. On the roll of 1, 2, or 3, that model is shut down (removed from the board - gain 20 XP for each).', 'After each use, runs out of power (discard) on the D6 roll of 1.'] }),
  'Science Log': ship(200),
  'Enviro Shield': ship(675, { weight: 1, tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech'] }),
  'Warp Generator': ship(500, { weight: 2, rules: ['Once per Adventure: Do 2 Wounds, ignoring Defense, to every Void and Demon Enemy on your Map Tile.', 'Or discard to overload, doing Peril Die Wounds, ignoring Defense, to every Void and Demon Enemy on the entire board.'] }),
  'Nano-Repair': ship(350),
  'Plasma Torch': ship(350, { weight: 1, upgradeSlots: 1 }),
  'Security Key Card': ship(150, { rules: ['Discard to automatically open a Bulkhead Door, or to automatically seal a Broken Grate adjacent to you.'] }),
  'Breaching Gun': ship(750, { weight: 1, upgradeSlots: 1, twoHanded: true }),
  'Stasis Bomb': ship(450),
  'Thermal Gloves': ship(550, { weight: 1, slot: 'Gloves' }),
  'Gravity Boots': ship(300, { weight: 1, slot: 'Feet' }),
  'Sedative Injection': ship(200),
  'Void Grenade': ship(500, { darkStone: true }),
  'Nutri-Pack': ship(175, { rules: ['Discard to Heal Peril Die Health/Sanity (any mix).'] }),
  'Mission Log': ship(200),
  'Energy Blaster': ship(675, { weight: 1 }),
  'Vac-Suit': ship(750, { weight: 2, upgradeSlots: 2, slot: 'Torso', tags: ['Other World', 'Derelict Ship', 'Artifact', 'Clothing', 'Torso', 'Pants', 'Hat'], rules: ['+2 Sanity.', 'Endurance (4): You do not take more than 4 Wounds from any single Hit.', 'You are immune to Space effects.'] }),
  'Medical Scanner': ship(700, { weight: 1, rules: ['Once per Adventure, when a Hero is rolling on the Injury Table, allow them to roll twice and choose which result to use.', 'After each use, runs out of power (discard) on the D6 roll of 1 or 2 (or only on 1 if you are Keyword Medical).', 'Requires Cunning 3 or higher to use.'] }),
  'Space Parasite': ship(null, { tags: ['Other World', 'Derelict Ship', 'Artifact', 'Creature'] }),
};
const WASTES = {
  'Acidic Parasite': none, "The Kraken's Nectar": none, 'Cargo Manifest': none, 'Life Water': none, 'Wasteland Wrap': none, "Shi'hari Finder": none,
  'Scorpion Claw Blade': { upgradeSlots: 2 }, 'Shock Rod': { upgradeSlots: 1 }, 'Jagged Blade': { upgradeSlots: 2 }, 'Callibara Cooling Vest': { upgradeSlots: 2 }, 'Desert Pike': { twoHanded: true },
};
const NEW_WASTES = [
  { id: 'bw_arm_wraps', name: 'Arm Wraps', slot: 'Misc', tags: ['Clothing', 'Arms'], weight: 1, value: 325, effects: ['+1 Health.', 'At the start of your Activation each turn, you may discard a Stunned, Bleeding, or Burning marker from yourself.'] },
  { id: 'bw_insulated_gloves', name: 'Insulated Gloves', slot: 'Gloves', tags: ['Clothing', 'Gloves'], weight: 1, value: 350, effects: ['+2 Health.', 'You may ignore all Enemy Abilities that are triggered by your To Hit rolls.'] },
  { id: 'bw_junk_bombs', name: 'Junk Bombs', slot: 'Misc', tags: ['Explosive', 'Tokens'], weight: 0, value: 0, effects: ['Gain 2 Junk Bomb Tokens. Discard this Card.'] },
].map((it) => ({ ...it, world: 'Blasted Wastes', tags: ['Other World', 'Blasted Wastes', 'Artifact', ...it.tags], darkStone: false, upgradeSlots: 0 }));

// Placeholders from the first version of the app. No card like these is on any
// scan, so they are no longer drawn. They stay listed for heroes that hold one.
const PLACEHOLDERS = ['Swampheart Idol', 'Cryo-Node of the Ancients', 'Embercore Shard', 'War-Relic Capacitor', 'Sunscorched Totem', 'Echo Stone'];

export function fixOtherWorldArtifacts(list) {
  for (const it of list) {
    const fix = it.world === 'Derelict Ship' ? SHIP[it.name] : it.world === 'Blasted Wastes' ? WASTES[it.name] : null;
    // The hero sheet reads bonuses from "effects", so "+2 Sanity" on a Ship card did nothing.
    if (fix || (it.world === 'Derelict Ship' && it.rules)) correct(it, fix || {});
    if (PLACEHOLDERS.includes(it.name)) it.noDraw = true;
  }
  list.push(...[...NEW_WASTES, ...DEC28_WORLDS, ...TARGA_ARTIFACTS, ...FORTRESS_ARTIFACTS, ...LATE_FORTRESS, ...FOREST_ARTIFACTS, ...BELLY_ARTIFACTS, ...VALLEY_ARTIFACTS, ...SPANISH_ARTIFACTS, ...NORSE_ARTIFACTS, ...LIBRARY_ARTIFACTS].filter((n) => !list.some((it) => it.id === n.id)));
  return list;
}

// In the app since its first version, but in none of Bryan's Gear scans. He believes those hold his whole
// Gear deck (29 December 2026), so these are not drawn, sold or given out. Heroes who own one keep it.
// If one turns up in his box, take it off this list.
const UNSCANNED = new Set(`
  ally_stray_dog rusty_hatchet spiked_knuckles coal_shovel mask_of_suffering hero_badge
  iron_shield black_powder_satchel amulet_of_cleansing holy_symbol frontier_poncho campfire_kit
  battle_mask lucky_charm tome_of_darkness sacred_tome dark_stone_shard old_bible
  ghost_tome sharpening_stone ghost_gloves tarnished_spurs dark_stone_dust holy_water_vial
  bloodthirsty_blade mysterious_map spectral_essence mask_of_horrors blessed_cross bone_talisman
  blacksmiths_apron plated_gloves ghost_shroud hat_of_vengeance relic_crossbow shadow_cloak
  ancient_blade dark_stone_boots battle_hat lantern_of_shadows iron_fist_gauntlet belt_of_the_dead
  skull_ring rusted_chainmail face_mask bandida_boots cowpuncher_belt spirit_dagger
  ghost_pendant ritual_mask sacred_cloak stone_buckle witch_hunters_blade smoke_bomb
  dark_stone_spikes lucky_dice trederran_trench_coat trederran_trench_pistol trederran_mask spirit_beads
`.trim().split(/\s+/));

export function fixGear(list) {
  for (const it of list) if (UNSCANNED.has(it.id)) Object.assign(it, { noDraw: true, unscanned: true });
  for (const it of list) if (GEAR_FIXES[it.name] && it.source !== 'Hexcrawl') correct(it, GEAR_FIXES[it.name]);
  // Pack cards are not part of the normal Gear deck (see DeckRegistryContext).
  for (const it of list) if (PACK_OF[it.id]) Object.assign(it, { noDraw: true, pack: PACK_NAME[PACK_OF[it.id]], packId: PACK_OF[it.id] });
  for (const n of [...VILLAGE_GOODS, ...NEW_GEAR, ...DEC27_GEAR, ...DEC28_GEAR, ...DEC29_GEAR, ...FEUDAL_GEAR, ...SPANISH_GEAR, ...NORSE_GEAR]) if (!list.some((it) => it.id === n.id)) list.push({ ...n, ...(n.townOnly ? { noDraw: true } : {}) });
  return list;
}

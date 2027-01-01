// Artifacts of the Valley of the Serpent Kings (Jargono) and the Spanish Fort, and the Spanish Fort Gear deck,
// read off Bryan's scans of 30 December 2026. `copies` is how many were on the pages.
import { SPANISH, VALLEY } from '../../utils/settingNames.js';

const world = (name, prefix, label) => (id, title, slot, tags, value, effects, rest = {}) => ({
  id: prefix + id, name: title, world: name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects,
  tags: [...new Set([name, label, 'Artifact', ...tags])], ...rest,
});
const jar = world(VALLEY, 'vsk_', 'Jargono'), spa = world(SPANISH, 'spa_', 'Spanish');
const gear = (id, name, slot, tags, value, effects, rest = {}) => ({
  id: 'sg_' + id, name, slot, tags: ['Gear', 'Spanish', ...tags], effects, value, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], gearHome: SPANISH, noDraw: true, ...rest,
});
const free = { weight: 0 }, two = { twoHanded: true }, ds = { darkStone: true }, blade = ['Hand Weapon', 'Blade'], hand = ['Hand Weapon'], twice = { copies: 2 };
const slots = (n, rest) => ({ upgradeSlots: n, ...rest });
const needs = (what) => ({ restrictions: [`Requires ${what} or higher to use`] });
const LIGHT = { ...free, restrictions: ['Limit one Light Source in the Hero Party'] };
const SHIELD = { restrictions: ['Limit 1 Shield'] };
const cost = (n) => ({ weight: 0, isAttachment: true, attachTo: 'Any', restrictions: [`Attach to Item — costs ${n} Dark Stone`] });
const pay = (n, to = 'any Item') => `Use ${n} Dark Stone to Attach to ${to}.`;
const HAT = { ...free, attachTo: ['Hat'] };

export const VALLEY_ARTIFACTS = [
  // Juan Delgado promo cards, scanned 1 January 2027.
  jar('juan_delgados_map', "Juan Delgado's Map", 'None', ['Spanish', 'Map', 'Legendary'], 750, ['Once per Adventure, while in the Swamps of Jargono, you may discard and Re-draw an Exploration Token or Map card just revealed.'], free),
  jar('juan_delgados_telescope', "Juan Delgado's Telescope", 'None', ['Spanish', 'Glass', 'Legendary'], 925, ['Once per Adventure, instead of Exploring (Looking through a Door or Scavenging), choose an open Doorway on your Map Tile and draw a Map card for it. Place the Map Tile, and any Exploration Token, as normal.', 'Then either do this once more from the new Map Tile, or peek at the Exploration Token on it without revealing it.']),
  jar('juan_delgados_journal', "Juan Delgado's Journal", 'None', ['Spanish', 'Journal', 'Legendary'], 800, ['Your Attacks are +1 Damage against Serpentmen Enemies.', 'Once per Adventure, while in the Swamps of Jargono, roll 2 extra dice on a Skill test.'], { ...free, darkStone: 2 }),
  // Cobarri Headhunters Mission Pack, scanned 31 December 2026.
  jar('venmu_necklace', 'Venmu Necklace', 'Necklace', ['Charm'], 300, ['Spirit Armor 6+', 'Discard to prevent up to 5 Wounds you are about to take.'], { ...free, ...twice }),
  jar('cobarri_fangs', 'Cobarri Fangs', 'Upgrade', ['Tribal', 'Upgrade'], 500, ['Attach to any Hand Weapon or Item with a Ranged Attack. Requires 2 Upgrade Slots.', 'The first Critical Hit you assign each Turn using this Item is +3 Damage.'], { ...free, ...twice, isAttachment: true, attachTo: ['Hand Weapon', 'Gun', 'Bow'] }),
  jar('cobarri_shield', 'Cobarri Shield', 'Main Hand', ['Tribal', 'Shield'], 650, ['All Hits do 1 less Wound to you (minimum 1).', 'Your Melee Critical Hits are +1 Damage.', 'Limit 1 Shield.'], { darkStone: 2, upgradeSlots: 2 }),
  jar('mox_feather', 'Mox Feather', 'Upgrade', ['Tribal', 'Upgrade'], 425, ['Attach to any Item. Requires 2 Upgrade Slots.', 'Once per Fight, Recover 1 Grit.'], { ...free, isAttachment: true, attachTo: 'Any' }),
  jar('rattle_blade', 'Rattle Blade', 'None', ['Tribal', 'Blade'], 725, ['Free Attack (Once per Fight): Do D3 Damage to every adjacent model. This Damage cannot be prevented in any way.'], ds),
  jar('headhunters_sword', "Headhunter's Sword", 'Hand Weapon', ['Tribal', ...blade], 700, ['+1 Combat', 'Your Melee To Hit rolls of 5+ are Critical Hits and ignore Armor.'], { ...ds, upgradeSlots: 2 }),
  jar('meekdo_root', "Meek'do Root", 'None', ['Plant'], 150, ['You may discard this when an Enemy selects you as a target. Cancel that selection, and the Enemy does not get to choose a new target. Any movement or Attack for that targeting is lost.'], free),
  jar('temple_shield', 'Temple Shield', 'Main Hand', ['Tribal', 'Shield'], 350, ['Any time you would take 1 or more Wounds from a Hit, you may place 1 of those Wounds here (max 5 here). Wounds here do not count against your Health.', 'At the start of each turn while equipped, discard 1 Wound from here.'], slots(2, { ...SHIELD, ...twice })),
  jar('bari_bari_juice', 'Bari Bari Juice', 'Consumable', ['Tonic'], 225, ['Discard to add +1 to all of your To Hit rolls until the end of your next Activation.'], { ...free, ...twice }),
  jar('feathered_javelin', 'Feathered Javelin', 'None', ['Spear'], 200, ['Discard to use as a Ranged Free Attack: Range 6, Shots 1.', 'Uses the D8 To Hit.', 'This Attack does +2 Damage.']),
  jar('temple_rune', 'Temple Rune', 'Upgrade', ['Upgrade', 'Rune'], 600, [pay(2), 'Requires 2 Upgrade Slots.', 'While in any OtherWorld you are +1 Max Grit. While in the Swamps of Jargono, you are +2 Max Grit instead.'], cost(2)),
  jar('tito_skull_charm', 'Tito Skull Charm', 'Upgrade', ['Upgrade'], 450, ['Attach to any Item. Requires 2 Upgrade Slots.', 'You may move through other models and automatically pass Escape tests.'], { ...free, attachTo: 'Any' }),
  jar('jeweled_skull', 'Jeweled Skull', 'None', ['Relic'], 725, ["Once per Adventure, at the start of a Turn, choose one Hero that is KO'd (including yourself). That Hero immediately Recovers, Healing 2D6 Wounds/Sanity (any mix), and does not need to roll on the Injury/Madness table. But they also take D6 Corruption Hits."], ds),
  jar('temple_offering', 'Temple Offering', 'Consumable', ['Offering'], 300, ['Discard to cancel a Growing Dread card and Recover a Grit.'], { ...free, ...twice }),
  jar('feathered_belt', 'Feathered Belt', 'Belt', ['Clothing', 'Belt'], 400, ['+1 Health', 'Whenever you draw a Gear card in an OtherWorld, you may draw 1 extra and choose which to keep (discard the other).']),
  jar('hex_grim_mask', 'Hex Grim Mask', 'Face', ['Clothing', 'Face', 'Mask'], 550, ['Spirit Armor 5+']),
  jar('denooola_bulb', "Den'Ooola Bulb", 'Light Source', ['Light Source'], 450, ['+1 Spirit', "The Lantern's Light now extends up to 2 Map Tiles away (instead of only the same and adjacent Map Tiles).", "If you are KO'd, discard this, and every model in the same and adjacent spaces takes D6 Wounds, ignoring Defense."], LIGHT),
  jar('croxin_plate', 'Croxin Plate', 'Upgrade', ['Upgrade'], 800, ['Attach to any Clothing Item that gives you Armor. Requires 2 Upgrade Slots.', 'Your first successful Armor roll each turn prevents up to 3 Wounds (instead of only the Wound it was rolled for).'], { weight: 2, attachTo: ['Clothing'] }),
  jar('axe_of_tenook', "Axe of Te'Nook", 'Hand Weapon', hand, 600, ['+1 Combat', 'Your Combat Hits against Enemies with Armor are +2 Damage each.']),
  jar('temple_ritual_dagger', 'Temple Ritual Dagger', 'None', ['Blade'], 475, ["Once per Fight, when you kill an adjacent Enemy, Heal Wounds/Sanity (any mix) equal to that Enemy's printed Defense."], { ...free, ...ds }),
  jar('creeper_vine_sprig', 'Creeper Vine Sprig', 'None', ['Plant'], 600, ['Discard to throw as a Free Attack: Range Strength +3. Roll once To Hit. If missed, it Bounces D3 times like a Bomb.', 'Models in the same and adjacent spaces to where it lands may not move or attack until the end of their next Activation.'], ds),
  jar('blood_pot', 'Blood Pot', 'None', ['Blood'], 500, ['Discard to throw as a Free Attack: Range Strength +3. Roll once To Hit. If missed, it Bounces D3 times like a Bomb. Place a marker in the space.', "Until the end of your next Activation, all Beast Enemies must move as close to this marker as possible during their Activation, losing their Attacks. At the end of each Enemy Group's Activation, every model adjacent to one or more Beasts takes D3 Wounds, ignoring Defense."], free),
  jar('jemji_root', 'Jemji Root', 'None', ['Plant'], 350, ['Once per Adventure, lick this to be +3 Move, automatically pass Escape tests, and roll 1 extra die on all Skill tests. But any time you take 1 or more Wounds, you take 1 extra.', 'At the start of your Activation each turn, roll a D8 (no Grit). On the roll of 1 or 2, these effects wear off.'], free),
  jar('razorcrest_longsword', 'Razorcrest Longsword', 'Hand Weapon', blade, 750, ['You may assign your Combat Hits to models up to 2 spaces away.', 'Once per turn, use 1 Dark Stone to add +2 Damage to one of your Combat Hits, and make all of your Combat Hits for this Attack ignore Armor.'], slots(3, { ...two, ...ds })),
  jar('amulet_of_quatahi', "Amulet of Quata'hi", 'None', ['Magik'], 550, ['If you use Ability Tokens, you are +1 Max Ability Token (if more than one type, choose). If not, you are +1 Max Grit.']),
  jar('croxin_claw_necklace', 'Croxin Claw Necklace', 'None', ['Charm'], 425, ['Your Attacks are +1 Damage against Beasts and Serpentmen.']),
  jar('shamans_voodoo_doll', "Shaman's Voodoo Doll", 'None', ['Tribal', 'Magik', 'Hex'], 750, ['+1 Spirit', 'Once per Adventure, choose one Enemy model that is Large Size or smaller and make a Spirit 6+ test. If successful, until the end of the turn, all Hits on that Enemy are +1 Damage for each 6+ rolled.']),
  jar('glyph_of_soonta', "Glyph of Soon'Ta", 'Upgrade', ['Upgrade', 'Magik'], 500, [pay(3), 'Requires 2 Upgrade Slots.', "Prevent the first Wound you would take each turn. This Upgrade is Destroyed if you are ever KO'd."], cost(3)),
  jar('fountain_water_cracked', 'Fountain Water (Cracked)', 'Consumable', ['Spanish', 'Tonic', 'Myth'], 500, ['Discard to fully Heal your Health, Recover a Grit, and remove 1 Injury or Mutation.', 'Or discard to Resurrect a Hero that was just killed.'], free),
  jar('golden_serpent_mask', 'Golden Serpent Mask', 'Face', ['Clothing', 'Face', 'Mask'], 350, ['Whenever the Darkness marker moves forward a space on the Depth Track, Heal 2 Wounds.']),
  jar('temple_stone_relic', 'Temple Stone Relic', 'None', ['Relic'], 150, ['Break (discard) this Relic to make all Enemies on your Map Tile need to roll 1 higher than normal on their To Hit rolls until the end of the turn (natural rolls of 6+ still trigger special effects).'], twice),
  jar('bone_plate_pauldron', 'Bone Plate Pauldron', 'Shoulders', ['Clothing', 'Shoulders'], 325, ['Armor 6+', 'Once per turn, when making Armor rolls, roll 2 extra dice. Each success prevents a Wound as normal.']),
  jar('glow_fungus', 'Glow Fungus', 'Consumable', ['Fungus'], 100, ['Discard to remove D3 Corruption and you may Recover a Grit.'], { ...free, ...twice }),
  jar('guardian_club', 'Guardian Club', 'Hand Weapon', ['Hand Weapon', 'Tribal'], 600, ['Your Combat Hits use the D8 for Damage.', "Once per turn, one of your Melee Critical Hits does extra Damage equal to the target's Defense."], slots(1, two)),
  jar('feathered_shield', 'Feathered Shield', 'Main Hand', ['Tribal', 'Shield'], 600, ['While you have a Blade equipped, you get 1 extra Combat die.', 'Once per turn, prevent up to 2 Wounds you are about to take.'], slots(1, SHIELD)),
];

export const SPANISH_ARTIFACTS = [
  // Spanish Fort Artifacts #2 card supplement (15 cards), scanned 31 December 2026.
  spa('navigation_charts', 'Navigation Charts', 'None', ['Map'], 400, ['You may start each Adventure with 1 extra Grit.', 'Once per Campaign Round of a Perilous Expedition, you may Re-roll 1 Expedition Move dice.'], twice),
  spa('guards_plate', "Guard's Plate", 'Torso', ['Clothing', 'Torso'], 625, ['Armor 5+', '+3 Health', '-1 Sanity'], slots(2, twice)),
  spa('tower_key', 'Tower Key', 'None', ['Key'], 250, ['Discard while standing on a non-Gate End Cap space in the Spanish Fort. Gain D6 x 20 XP and remove that End Cap. It is now an open Door. The next Exploration Token revealed down this new path has a Clue on the D6 roll of 4+ (unless it already has a Clue).'], free),
  spa('ring_of_renada', 'Ring of Renada', 'None', ['Ring'], 550, ['+1 Health', '+1 Sanity', '+2 Corruption Resistance']),
  spa('dungeon_map', 'Dungeon Map', 'None', ['Map'], 200, ['Discard at any time to look at the top 3 cards of the Map Deck and put them back in any order. Then look at the top 2 Exploration Tokens and put 1 back on top and the other on the bottom of the stack.'], free),
  spa('sword_of_castigor', 'Sword of Castigor', 'Hand Weapon', blade, 625, ['+1 Initiative', '+1 Combat', 'Your Combat Hits are +2 Damage against Enemies with Armor.'], slots(2)),
  spa('sailors_holy_book', "Sailor's Holy Book", 'None', ['Holy', 'Book'], 700, ['Draw 2 Sermon cards and choose 1 to attach to this Book (if you do not have the Preacher Hero Class, re-draw).', 'Once per Turn, you may use 1 Ambition or 1 Grit to cast this Sermon using 2D6+2 for the Casting roll.'], needs('Spirit 3')),
  spa('captains_pipe', "Captain's Pipe", 'None', [], 350, ['Once per Adventure, use 1 Dark Stone to roll a D6 and Recover that many Grit, divided between the Heroes as you see fit.'], ds),
  spa('interrogators_gloves', "Interrogator's Gloves", 'Gloves', ['Clothing', 'Gloves'], 375, ['+1 Max Ambition', 'Whenever you kill an Enemy, Heal 1 Sanity.']),
  spa('spanish_dog_armor', 'Spanish Dog Armor', 'None', ['Ally Upgrade'], 300, ['Use $100 to attach to any Animal Ally. That Ally then has 3 more Health and Armor 5+.'], free),
  spa('mask_of_quatelal', "Mask of Qua'telal", 'Face', ['Aztec', 'Clothing', 'Face'], 1100, ['+1 Combat', '+1 Spirit', 'You are immune to the Fear ability.'], ds),
  spa('blood_chalice', 'Blood Chalice', 'None', ['Darkness', 'Relic'], 650, ['Whenever any Shadow or Shade Enemy would be placed on the board (such as Creeping Shadows or Hell Shades), you may take any number of Wounds, that cannot be prevented in any way. For every 3 Wounds taken in this way, prevent 1 of those Enemies from being placed on the board.'], { ...free, darkStone: 2 }),
  spa('seahold_lantern', 'Seahold Lantern', 'Light Source', ['Light Source', 'Fire'], 400, ['All Heroes are +1 Sanity.'], LIGHT),
  spa('governors_stamp', "Governor's Stamp", 'None', ['Stamp'], 650, ['Once per Camp Stay, you may Re-roll any single D6 (even if already Re-rolled).'], free),
  spa('the_light_of_faith', 'The Light of Faith', 'None', ['Holy', 'Charm'], 625, ['+2 Sanity', 'If you are Holy, it is 5 instead of 2.', 'At the end of each Adventure, you may remove 1 Corruption Point.']),
  spa('spanish_riding_boots', 'Spanish Riding Boots', 'Feet', ['Clothing', 'Boots'], 350, ['You may start each Adventure/Camp Stay with 1 extra Grit.']),
  spa('flag_of_exploration', 'Flag of Exploration', 'None', ['Flag'], 250, ['At the end of every Adventure, for each Map card in all discard piles, you gain 5 XP and $10 (or 5 XP and $25 for Passage Map cards instead).']),
  spa('book_of_scorn', 'Book of Scorn', 'None', ['Book'], 425, ['+2 Sanity', 'Against models from an Enemy Group that has Wounded you during this Fight, your Hits do 1 more Damage.']),
  spa('prisoners_letter', "Prisoner's Letter", 'None', ['Letter'], 25, ['While in any of the marked spaces of the Old Prison or Fortress Tower Map Tiles, discard this card and make a Cunning 5+ test. For each 5+ rolled, draw a Loot card.'], free),
  spa('hidalgos_brace_of_pistols', "Hidalgo's Brace of Pistols", 'Gun', ['Gun', 'Pistol'], 850, ['Range 5, Shots 4.', 'Your Critical Hits with this Gun ignore Armor.'], slots(3, { ...two, weight: 2 })),
  spa('armory_scroll', 'Armory Scroll', 'None', ['Scroll'], 50, ['Discard at the Spanish Armory in the Conquistador Camp to reduce the cost of one Dark Stone Upgrade by up to $1,000 and 10 Dark Stone.'], free),
  spa('skeleton_key', 'Skeleton Key', 'None', ['Key'], 250, ['You may roll 1 extra die when Scavenging.', 'For each 1 you roll on a Scavenge test, gain 5 XP.'], free),
  spa('boarding_pistol', 'Boarding Pistol', 'Gun', ['Gun', 'Pistol'], 725, ['Range 8, Shots 1.', 'If a 6+ is rolled for Damage, add an extra D6 Damage to the Hit.'], slots(2)),
  spa('dungeon_candle', 'Dungeon Candle', 'None', ['Fire'], 100, ['You take 1 fewer Horror Hit from Voices in the Dark.', 'Discard to Re-roll a Hold Back the Darkness roll just rolled.'], { ...free, ...twice }),
  spa('ships_manifest', "Ship's Manifest", 'None', ['Book'], 0, ['For the rest of this Adventure, any time a Hero rolls on a chart for a Loot, Scavenge, or Encounter card, add 2 to the roll (max roll is no higher than the chart will allow).', 'Discard at the end of the Adventure (or the end of the next Adventure, if drawn at the end of or between Adventures).'], free),
  spa('dueling_dagger', 'Dueling Dagger', 'Hand Weapon', blade, 450, ['+1 Initiative', "If your Agility is higher than the target's Defense, your Combat Hits do 1 more Damage, and another 1 if it is also higher than the target's Initiative."], slots(1, { ...free, ...twice })),
  spa('swordsmans_trousers', "Swordsman's Trousers", 'Pants', ['Clothing', 'Pants'], 350, ['+1 Health', '+1 Move', 'While you have a Blade equipped, the Health is 3 instead of 1.'], slots(2, free)),
  spa('jailors_keys', "Jailor's Keys", 'None', ['Key'], 50, ['Discard while within 2 spaces of a Spanish Fort Map Tile End Cap. Remove that End Cap to create a new open Doorway, gain 50 XP, and you may Recover a Grit.'], free),
  spa('book_of_martyrs', 'Book of Martyrs', 'None', ['Book'], 500, ["Whenever a Hero is KO'd, place a Wound marker here (Limit 5).", 'At the end of any turn, remove 2 markers here to gain 25 XP and Recover a Hero on your Map Tile (including yourself). That Hero may ignore their Injury/Madness just rolled on the D6 roll of 4+ (no Grit).']),
  spa('fort_harquebus', 'Fort Harquebus', 'Gun', ['Gun', 'Rifle'], 650, ['Range 10, Shots 1.', 'Uses the D8 for Damage.', 'Use 1 Dark Stone for 1 more Shot until the end of the Turn (up to 2 more per Turn).'], slots(3, two)),
  spa('silver_rapier', 'Silver Rapier', 'Hand Weapon', blade, 725, ['+1 Combat', 'Your Melee Critical Hits do 1 more Damage and ignore Armor.'], { ...ds, ...needs('Agility 3') }),
  spa('sword_of_victory', 'Sword of Victory', 'Hand Weapon', blade, 550, ['+1 Combat', '+1 Initiative', 'You may not make Escape tests, but you may draw an extra Loot card at the end of each Fight.'], slots(2, two)),
  spa('faithful_cross', 'Faithful Cross', 'Upgrade', ['Upgrade', 'Holy'], 225, [pay(1), 'Requires 1 Upgrade Slot.', 'Once per turn, use 1 Dark Stone to prevent a Corruption Point you are about to take.'], cost(1)),
  spa('tarnished_sextant', 'Tarnished Sextant', 'None', ['Navigation'], 500, ['Once per Camp Stay, use 1 Grit to force a Camp Daily Event just rolled to be Re-rolled.']),
  spa('templar_ring', 'Templar Ring', 'None', ['Ring', 'Templar'], 850, ['+1 Corruption Resistance', 'Whenever a Growing Dread card is added to the stack, you may Recover 1 Ambition.']),
  spa('helm_of_santiago', 'Helm of Santiago', 'Hat', ['Clothing', 'Hat'], 600, ['+1 Max Ambition', 'May have up to 2 Plume Upgrades attached and equipped.'], slots(3)),
  spa('dark_stone_skull', 'Dark Stone Skull', 'None', ['Dark Stone', 'Relic'], 0, ['You may roll 1 extra die on all Skill tests.', 'Sells for 2D6 Dark Stone. Counts as 2 Dark Stone.'], { ...ds, darkStoneIcons: 2 }),
  spa('tome_of_dark_prophecy', 'Tome of Dark Prophecy', 'None', ['Book'], 625, ['+1 Lore', 'Once per Adventure, cancel a Darkness card or Depth Event by rolling a D6-3 (no Grit) and adding that many Growing Dread cards to the stack.', 'You may use 1 Ambition to Ready this card.'], ds),
  spa('golden_coin', 'Golden Coin', 'None', ['Charm'], 0, ['+1 Max Ambition', 'You may now use Ambition Tokens, even if you did not previously have a Max Ambition.', 'Sells for D6x$100.'], twice),
  spa('book_of_san_miguel', 'Book of San Miguel', 'None', ['Book', 'Holy'], 550, ['+1 Spirit', '+1 Corruption Resistance']),
  spa('orders_from_the_crown', 'Orders from the Crown', 'None', ['Letter'], 150, ['Discard to gain 25 XP and let every Hero on your Map Tile Recover 1 Ambition Token.'], twice),
];

const REACH = 'You may assign your Combat Hits to models up to 2 spaces away (even if there are Enemies adjacent to you).';
export const SPANISH_GEAR = [
  gear('gorget', 'Gorget', 'Neck', ['Clothing', 'Collar'], 275, ['+1 Health', 'Once per turn, force an Enemy to Re-roll one of their Melee To Hit rolls of 6+ against you.'], slots(1)),
  gear('elegant_shoulders', 'Elegant Shoulders', 'Shoulders', ['Clothing', 'Shoulders'], 525, ['+1 Sanity', 'Once per Adventure, prevent Wounds you are about to take, up to your Agility.'], slots(1, { ...free, ...twice })),
  gear('jailors_pike', "Jailor's Pike", 'Hand Weapon', hand, 450, ['Use the D8 To Hit. Your Melee Critical Hits do 2 more Damage.', REACH], slots(3, { ...two, ...twice })),
  gear('flag_of_conquest', 'Flag of Conquest', 'None', ['Flag'], 650, ['Once per Adventure, Heal 2 Sanity Damage from each Hero, and every Hero does 1 more Damage on their Attacks during their next Activation.']),
  gear('seamans_pistol', "Seaman's Pistol", 'Gun', ['Gun', 'Pistol'], 425, ['Range 5, Shots 2.', '+1 Damage against Undead and Tribal Enemies.'], slots(2, twice)),
  gear('dungeon_lantern', 'Dungeon Lantern', 'Light Source', ['Light Source', 'Fire'], 0, ['Every Hero on the same Map Tile as the Lantern may Re-roll a single failed Willpower roll Once per Turn.'], LIGHT),
  gear('armored_gloves', 'Armored Gloves', 'Gloves', ['Clothing', 'Gloves'], 400, ['+1 Health', 'Once per Turn, add 2 to one of your Armor rolls just rolled.'], slots(2)),
  gear('mercenarys_rapier', "Mercenary's Rapier", 'Hand Weapon', blade, 425, ['Whenever you kill an Enemy with a Combat Hit, gain $10.', 'Once per Turn, you may Re-roll one of your Melee To Hit rolls. If this Re-roll is a Critical Hit, it does 2 more Damage.'], slots(2)),
  gear('greaves', 'Greaves', 'Feet', ['Clothing', 'Boots'], 450, ['+1 Health', 'Once per Turn, when you are making Armor rolls, you may roll 1 extra (if successful, this extra roll prevents a Wound as normal).'], slots(1)),
  gear('spanish_dagger', 'Spanish Dagger', 'Hand Weapon', blade, 600, ['Once per Turn, add 1 to one of your Melee To Hit rolls.']),
  gear('padded_trousers', 'Padded Trousers', 'Pants', ['Clothing', 'Pants'], 350, ['Once per Turn, prevent 1 Wound you are about to take.'], slots(1)),
  gear('indigo_plume', 'Indigo Plume', 'Upgrade', ['Upgrade', 'Plume'], 350, [pay(1, 'any Clothing Hat Item'), '+1 Luck', 'Requires 1 Upgrade Slot.'], { ...cost(1), attachTo: ['Hat'], mods: { Luck: 1 } }),
  gear('elegant_trousers', 'Elegant Trousers', 'Pants', ['Clothing', 'Pants'], 400, ['+1 Agility', '+1 Health'], slots(1, free)),
  gear('soldiers_belt', "Soldier's Belt", 'Belt', ['Clothing', 'Belt'], 300, ['+2 Side Bag Capacity'], slots(1, free)),
  gear('crimson_plume', 'Crimson Plume', 'Upgrade', ['Upgrade', 'Plume'], 300, [pay(1, 'any Clothing Hat Item'), '+1 Corruption Resistance', 'Requires 1 Upgrade Slot.'], { ...cost(1), attachTo: ['Hat'] }),
  gear('bombs', 'Bombs', 'Consumable', ['Explosive', 'Tokens'], 0, ['Gain 2 Bomb Tokens'], { ...free, restrictions: ['Discard this Card'] }),
  gear('mark_of_the_conqueror', 'Mark of the Conqueror', 'Mark', ['Upgrade', 'Mark'], 200, [pay(2), 'Bonus: Whenever you kill an Enemy, gain $10 and an extra 5 XP.'], { ...cost(2), ...ds }),
  gear('local_map', 'Local Map', 'None', ['Map'], 200, ['Discard to gain 25 XP, then look at the top 3 cards from any Map Deck, discard 1 and put the rest back in any order. You may then do the same for an Encounter Deck.'], { ...free, ...twice }),
  gear('neck_ruff', 'Neck Ruff', 'Neck', ['Clothing', 'Collar'], 450, ['+1 Agility', 'Roll an extra die for Escape tests and choose which to use.'], free),
  gear('soldiers_chin_strap', "Soldier's Chin Strap", 'Upgrade', ['Upgrade', 'Chin'], 350, ['Attach to any Clothing Hat Item. Requires 1 Upgrade Slot.', 'Once per Adventure, use at the start of a turn to have 3 more Initiative until the end of that turn. When used, also Recover a Grit on the D6 roll of 4+.'], HAT),
  gear('flag_of_the_lion', 'Flag of the Lion', 'None', ['Flag'], 600, ['Once per Attack, Soldier Heroes may Re-roll their To Hit rolls of 1.', 'Any time the Darkness marker would escape on the Depth Track, prevent it from moving and discard this Flag.']),
  gear('mark_of_the_explorer', 'Mark of the Explorer', 'Mark', ['Upgrade', 'Mark'], 200, [pay(2), '+1 Move', 'Bonus: Gain an extra 5 XP for Looking Through Doors.'], { ...cost(2), ...ds, mods: { Move: 1 } }),
  gear('satchel_of_exploration', 'Satchel of Exploration', 'None', ['Container'], 425, ['Whenever you successfully Scavenge, Heal 1 Wound and 1 Sanity.', '+2 Side Bag Capacity']),
  gear('buckler', 'Buckler', 'Main Hand', ['Shield'], 400, ['+2 Health', 'Once per turn, you may Re-roll any number of your Defense rolls just rolled.'], slots(1)),
  gear('leg_armor', 'Leg Armor', 'Pants', ['Clothing', 'Pants'], 425, ['-1 Move', '+2 Health', 'Once per turn, add 1 to up to 2 of your Armor rolls just rolled.'], slots(1)),
  gear('halberd', 'Halberd', 'Hand Weapon', hand, 425, ['-1 Initiative', 'Use the D8 To Hit and for Damage on your Combat Hits.', REACH], slots(3, two)),
  gear('naval_telescope', 'Naval Telescope', 'None', ['Glass'], 325, ['Once per Adventure, look at the top D3 cards of any deck. Choose one to put back on top and shuffle any others back into the deck.']),
  gear('padded_jacket', 'Padded Jacket', 'Coat', ['Clothing', 'Coat'], 575, ['+3 Health'], slots(2)),
  gear('gold_inlay', 'Gold Inlay', 'Upgrade', ['Upgrade'], 0, ['Use $100 to Attach to any Item. Requires 1 Upgrade Slot.', 'Once per Fight, you may spend $50 to cancel a Hit you are about to take.', 'Sells for D6x$50.'], { ...free, attachTo: 'Any' }),
  gear('serpent_fang_charm', 'Serpent Fang Charm', 'Upgrade', ['Upgrade', 'Charm'], 125, ['Attach to any Item. Requires 1 Upgrade Slot.', 'Once per Adventure, you may Recover Grit equal to the number of Upgrades attached to this Item.'], { ...free, attachTo: 'Any' }),
  gear('explorers_boots', "Explorer's Boots", 'Feet', ['Clothing', 'Boots'], 375, ['You gain an extra 5 XP for Looking Through a Door.', 'You may also subtract 2 from the number of Horror Hits taken from Voices in the Dark.'], slots(1)),
  gear('spanish_cape', 'Spanish Cape', 'Shoulders', ['Clothing', 'Shoulders'], 500, ['+1 Initiative', 'Once per Adventure, prevent Damage you are about to take, up to your Initiative.'], slots(1)),
  gear('golden_plume', 'Golden Plume', 'Upgrade', ['Upgrade'], 250, ['Use 1 Grit to Attach to any Hat. Requires 1 Upgrade Slot.', 'Once per turn, when you Recover a Grit (or Ambition), Heal 1 Wound and 1 Sanity.'], HAT),
  gear('fine_wine', 'Fine Wine', 'Consumable', ['Glass', 'Wine'], 175, ['Discard to Recover D3 Ambition (or to Heal 5 Sanity).'], { ...free, ...twice }),
  gear('explorers_map', "Explorer's Map", 'None', ['Map'], 225, ['Discard to gain 25 XP. You may also cancel and re-draw a Darkness, Encounter, or Map card just drawn, or re-draw an Exploration Token just revealed (shuffle the unused Token back into the stack).'], { ...free, ...twice }),
  gear('supply_crate', 'Supply Crate', 'Consumable', ['Crate', 'Tokens'], 0, ['Choose one to gain: 2 Rum Tokens, 2 Bandages Tokens, 1 Tonic Token, or 1 Bomb Token.'], { ...free, ...twice, restrictions: ['Discard this Card'] }),
];

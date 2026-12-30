// Forest of the Dead and Belly of the Beast Artifacts, plus three late Fortress ones, read off
// Bryan's scans of 29 December 2026. How many of each he owns is in itemCopies.js.
import { DEC28_FOREST } from './dec28Cards.js';

const world = (name, prefix, label) => (id, title, slot, tags, value, effects, rest = {}) => ({
  id: prefix + id, name: title, world: name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects,
  tags: [...new Set([name, label, 'Artifact', ...tags])], ...rest,
});
const forest = world('Forest of the Dead', 'forest_', 'Forest'), belly = world('Belly of the Beast', 'belly_', 'Belly of the Beast'), fort = world('Forbidden Fortress', 'fort_', 'Fortress');
const free = { weight: 0 }, blade = ['Hand Weapon', 'Blade'], hand = ['Hand Weapon'], two = { twoHanded: true };
const slots = (n, rest) => ({ upgradeSlots: n, ...rest });
const needs = (what) => ({ restrictions: [`Requires ${what} or higher to use`] });
const only = (who) => ({ restrictions: [`${who} Only`] });
const LIGHT = { ...free, restrictions: ['Limit one Light Source in the Hero Party'] };
const STUCK = { ...free, restrictions: ['May not be sold, traded, or discarded'] };

export const FOREST_ARTIFACTS = [
  ...DEC28_FOREST,
  forest('haunted_lantern', 'Haunted Lantern', 'Light Source', ['Light Source', 'Ghost'], 450, ['Once per turn, any Hero may use 1 Grit to cancel a Depth Event just rolled and Re-roll the Hold Back the Darkness roll instead. If that roll is failed, the Darkness moves an extra space forward on the Depth Track.'], { ...LIGHT, darkStone: true }),
  forest('stone_mask', 'Stone Mask', 'Face', ['Clothing', 'Face', 'Mask'], 550, ['+1 Lore', '+1 Max Grit']),
  forest('three_eyed_skull', 'Three-Eyed Skull', 'None', ['Skull'], 275, ['Once per Adventure, you may ignore all Sanity Damage just taken from a single source.']),
  forest('rusty_axe', 'Rusty Axe', 'Hand Weapon', ['Hand Weapon', 'Rust'], 175, ['Once per turn, you may add +1 Damage to one of your Combat Hits.', 'Once per turn, use 1 Grit to remove an adjacent Decayed Tree (or Cover Terrain), then roll a D6. On 1-4, draw a Scavenge card. On 5-6, draw a Loot card.'], slots(1)),
  forest('dentia_box', 'Dentia Box', 'None', ['Container', 'Tainted'], 300, ['You may move a Curse, Mutation, or Madness from yourself into the box (make a note of it). Then you must give this Item to another Hero.', 'If you ever carry it again, gain every Curse, Mutation, and Madness inside, and discard this Item.'], free),
  forest('cracked_pocket_watch', 'Cracked Pocket Watch', 'None', ['Time'], 250, ['At the start of each turn, you may choose one Hero, Ally, or Enemy Group to be +1 or -1 Initiative until the end of the turn.']),
  forest('coin_of_the_boatman', 'Coin of the Boatman', 'None', ['Death', 'Cursed'], 500, ["Discard when any Hero is killed for any reason (not just KO'd). That Hero is not killed.", 'The Hero carrying this is -1 to their rolls on the Injury and Madness Charts.'], free),
  forest('the_devils_blade', "The Devil's Blade", 'Hand Weapon', blade, 850, ['Your Combat Hits are +1 Damage.', 'Whenever an adjacent Enemy rolls a natural 1 To Hit you, do 1 free automatic Combat Hit to it, outside of the normal turn order. If that kills it, cancel its Attack.'], slots(1, { darkStone: true, ...needs('Agility 5') })),
  forest('the_mask_of_tu_lalo', "The Mask of Tu'Lalo", 'Face', ['Clothing', 'Face', 'Mask'], 550, ['Once per turn, you may Re-roll a single Defense or Willpower roll, using a D8 for the Re-roll.']),
  forest('nemean_long_coat', 'Nemean Long Coat', 'Shoulders', ['Clothing', 'Shoulders', 'Hat'], 825, ['Armor 4+', '+1 Max Grit', 'Also takes the place of a Hat.'], slots(1, { weight: 2 })),
  forest('anubis_helmet', 'Anubis Helmet', 'Hat', ['Clothing', 'Hat', 'Face', 'Mask'], 850, ['+1 Lore', '+1 Spirit', 'At the start of each turn, Heal 1 Wound and 1 Sanity.', 'Also takes the place of a Face Item.'], { weight: 2, darkStone: true }),
  forest('khopesh_blade', 'Khopesh Blade', 'Hand Weapon', ['Blade', 'Hand Weapon'], 475, ['+1 Combat', '+1 Initiative'], slots(2)),
  forest('spirit_scroll', 'Spirit Scroll', 'None', ['Magik', 'Scroll'], 125, ['Discard to Re-roll any single die just rolled, even if it was already Re-rolled.'], { ...free, ...needs('Spirit 3') }),
  forest('feeding_sword', 'Feeding Sword', 'Hand Weapon', ['Blade', 'Hand Weapon'], 625, ['Your Melee Critical Hits are +2 Damage.', 'Whenever you kill an Enemy with a Combat Hit, gain +1 Combat for that Attack (limit +3).'], slots(2, two)),
  forest('serpent_bow', 'Serpent Bow', 'Bow', ['Bow', 'Tribal'], 900, ['Range 8, Shots 2.', 'Your Ranged To Hit rolls of 6+ that cause 1 or more Wounds also add a Bleeding marker on the D6 roll of 4+ each.'], slots(1, { ...two, ...needs('Agility 4') })),
  forest('vampire_urn', 'Vampire Urn', 'None', ['Urn'], 400, ['Whenever you kill a non-Undead Enemy, place a Wound marker here. Once per turn, remove 4 markers to Heal D6 Wounds. All markers are removed at the end of the Adventure.'], { ...free, restrictions: ['Limit 1 Urn per Hero'] }),
  forest('deaths_lantern', "Death's Lantern", 'Light Source', ['Light Source', 'Death'], 850, ['Whenever the Hero with the Lantern kills an Enemy, put a marker here. Discard 6 markers to Re-roll a Hold Back the Darkness roll. All markers are removed at the end of the Adventure.'], free),
  forest('wraith_hood', 'Wraith Hood', 'Hat', ['Clothing', 'Hat'], 625, ['+1 Spirit', '+2 Sanity', '-1 Corruption Resistance']),
  forest('lonely_spirit', 'Lonely Spirit', 'None', ['Parasite', 'Ghost'], null, ['+1 Lore', '+1 Spirit', 'Spirit Armor 4+', 'Whenever a Depth Event is rolled on the Hold Back the Darkness roll, take Wounds equal to your Hero Level, ignoring Defense and Armor.'], STUCK),
  forest('rusty_six_shooter', 'Rusty Six-Shooter', 'Gun', ['Gun', 'Pistol', 'Rust'], 750, ["Range 5, Shots 2.", "Starts each Adventure with Dead Man's Shot markers equal to half your Hero Level (rounding up).", "Once per turn, discard a Dead Man's Shot marker to add D6 Damage to one of your Hits with this Gun."]),
  forest('enchanted_skull', 'Enchanted Skull', 'None', ['Magik', 'Skull'], 425, ['Once per Adventure, all Heroes may Recover a Grit. After each use, discard this on the D6 roll of 1 or 2 (no Grit).']),
  forest('broken_ankh', 'Broken Ankh', 'None', ['Magik'], 425, ['+1 Spirit', 'Once per turn, Travel, or Day in Town, you may Re-roll a single Willpower roll.']),
  forest('broken_blade', 'Broken Blade', 'Hand Weapon', blade, 600, ['+3 Health', 'Your Attacks are +1 Damage against Demon and Magik Enemies.']),
  forest('bone_sword', 'Bone Sword', 'Hand Weapon', ['Blade', 'Hand Weapon'], 350, ['+1 Combat', 'While equipped, all of your Attacks are +1 Damage against Undead Enemies.']),
  forest('book_of_dark_thoughts', 'Book of Dark Thoughts', 'Book', ['Book', 'Magik'], 625, ['Once per turn, Heal D6 Sanity Damage from a Hero on your Map Tile. Then add D6 Sanity markers here.', 'When there are 10 or more markers, remove them and a Random Hero on your Map Tile gains a Madness (roll 3 dice on the table and discard the lowest). All markers are removed at the end of the Adventure.'], { darkStone: true }),
  forest('nure_onna_satchel', 'Nure-Onna Satchel', 'None', ['Container'], 700, ['Holds up to 3 extra Side Bag Tokens and up to 6 Dark Stone.', 'What is inside counts as Hidden, and you do not roll for Corruption from it.']),
  forest('spectral_sword', 'Spectral Sword', 'Hand Weapon', blade, 625, ['Your Combat Hits ignore Armor and are +1 Damage against Undead.', 'If held in both hands, you are +1 Combat.']),
];

export const BELLY_ARTIFACTS = [
  belly('chiton_shield', 'Chiton Shield', 'Main Hand', ['Shield'], 800, ['Once per turn, gain Armor 4+ against all Damage from a single source, even one that would normally ignore Armor.'], slots(3, { weight: 2 })),
  belly('gonyoku_clan_armor', 'Gonyoku Clan Armor', 'Torso', ['Clothing', 'Torso'], 600, ['Armor 5+', 'Whenever you prevent 1 or more Wounds with Armor rolls, prevent 1 extra.'], slots(1, only('Samurai'))),
  belly('mucus_whip', 'Mucus Whip', 'Hand Weapon', hand, 325, ['You may assign your Combat Hits to models up to 2 spaces away.', 'Any model that takes 1 or more Wounds from your Combat Hits is -1 Combat (minimum of 1) during its next Activation.'], slots(3)),
  belly('plasma_tick', 'Plasma Tick', 'None', ['Parasite', 'Creature'], null, ['+1 Strength', '+1 Max Grit', 'Whenever you roll a 1 or 2 for Move, take 1 Wound, ignoring Defense and Armor.'], STUCK),
  belly('sedimentary_stones', 'Sedimentary Stones', 'None', ['Dark Stone'], 100, ['Discard this Item to gain D8 Dark Stone.'], { ...free, darkStone: true }),
  belly('burrowing_snarku', 'Burrowing Snarku', 'None', ['Creature'], 950, ['Free Attack (Once per Adventure): Choose an Enemy model on your Map Tile. At the end of each turn, it takes Peril Die Wounds, ignoring Defense. You gain no XP for this Damage.']),
  belly('rupture_gland', 'Rupture Gland', 'None', ['Explosive'], 200, ['Discard to Throw and Bounce like a Bomb. Every model in the same and adjacent spaces takes Peril Die Wounds, ignoring Defense and Armor.']),
  belly('squim_feeler', 'Squim Feeler', 'None', [], 250, ['Discard to remove a Parasite from a Hero, or to discard all Status Effect markers on a Hero.'], free),
  belly('marrow_dagger', 'Marrow Dagger', 'Hand Weapon', blade, 350, ['+1 Initiative', 'Once per turn, you may Re-roll one of your Damage rolls for a Combat Hit.'], slots(1)),
  belly('gonyoku_katana', 'Gonyoku Katana', 'Hand Weapon', blade, 850, ['+1 Lore', '+1 Combat', 'If held in both hands, whenever you gain one or more Fury, gain 1 extra.'], slots(1)),
  belly('cilium_flail', 'Cilium Flail', 'Hand Weapon', hand, 700, ['+1 Agility', 'When you roll a 1 or 2 for Damage on a Combat Hit, add an extra D6 Damage to that Hit.'], slots(1)),
  belly('marrow_long_sword', 'Marrow Long Sword', 'Hand Weapon', blade, 450, ['+1 Combat', 'If held in both hands, once per turn you may add +2 Damage to one of your Combat Hits.'], slots(2)),
  belly('gonyoku_sash', 'Gonyoku Sash', 'Belt', ['Clothing', 'Belt'], 675, ['Whenever you collect Gold, you may collect $10 extra.', 'Your Health is 1 higher for every full $1000 in Gold you carry (max 10). This does not include Item values.']),
  belly('sticky_scroll', 'Sticky Scroll', 'None', ['Magik', 'Scroll'], 300, ['Discard to choose up to 3 Enemy models on your Map Tile. Each of them gains a Bleeding marker.'], free),
  belly('bile_sack', 'Bile Sack', 'None', ['Acid'], 200, ['Discard to throw like a Bomb. After any Bounces, every model in the same and adjacent spaces to where it lands takes a Bleeding marker.'], free),
  belly('marrow_blade', 'Marrow Blade', 'Hand Weapon', blade, 350, ['+1 Combat', 'Once per turn, you may Re-roll one of your Damage rolls for a Combat Hit.'], slots(1)),
  belly('spine_glove', 'Spine Glove', 'Gun', ['Gun', 'Pistol', 'Light'], 550, ['Range 4, Shots 4.', 'Shots from the Spine Glove are -1 on their To Hit rolls (rolls of 6+ may still count as Critical Hits).'], slots(3)),
  belly('marrow_plate', 'Marrow Plate', 'Torso', ['Clothing', 'Torso'], 900, ['Armor 5+', '+1 Max Grit', 'Once per turn, you may Re-roll a number of your Armor rolls just rolled, up to your Hero Level.'], slots(3)),
  belly('gonyoku_helmet', 'Gonyoku Helmet', 'Hat', ['Clothing', 'Hat'], 750, ['+1 Corruption Resistance', 'Whenever you collect one or more Dark Stone, collect 1 extra.'], slots(1)),
  belly('neuro_sheath', 'Neuro Sheath', 'Upgrade', ['Upgrade'], 325, ['Attach to any Blade Hand Weapon. Requires 1 Upgrade Slot.', '+1 Initiative'], { ...free, attachTo: ['Blade'], mods: { Initiative: 1 } }),
  belly('burst_tube', 'Burst Tube', 'Gun', ['Gun', 'Shotgun'], 725, ['Range 5, Shots 2.', 'Uses the D8 To Hit (6+ counts as a Critical Hit).', 'If the Damage roll is a natural 6+, the target also gains a Bleeding marker.'], slots(2, { ...two, darkStone: true })),
  belly('sensory_receptor', 'Sensory Receptor', 'None', ['Organ'], 425, ['+1 Cunning', 'Once per turn, you may Re-roll a single die on any Skill test you make.']),
  belly('flesh_armor', 'Flesh Armor', 'Torso', ['Clothing', 'Torso'], 600, ['+2 Health', 'You may place up to 2 Status Effect markers here during an Adventure instead of on yourself. They have no effect on you. Discard them at the end of the Adventure.'], slots(2)),
  belly('gonyoku_banner', 'Gonyoku Banner', 'None', ['Clothing', 'Banner'], 725, ['+1 Health', 'Whenever you Heal Wounds, you may Heal 1 extra.'], only('Samurai or Soldier')),
  belly('luminous_node', 'Luminous Node', 'Light Source', ['Light Source'], 375, ['Whenever you pass the Hold Back the Darkness roll, you may choose one Hero to Heal 1 Sanity Damage.'], LIGHT),
  belly('mind_grub', 'Mind Grub', 'None', ['Parasite', 'Creature'], null, ['+1 Cunning', '+3 Sanity', 'Whenever you take 1 or more Sanity Damage, also take D3 Wounds, ignoring Defense and Armor.'], STUCK),
  belly('ranko_virus', 'Ranko Virus', 'None', ['Parasite', 'Creature'], null, ['-3 Health', 'You may cancel any Status Effect marker you would gain on the D6 roll of 4+ each.'], STUCK),
  belly('trederran_raiders_mask', "Trederran Raider's Mask", 'Face', ['Clothing', 'Face'], 650, ['Roll 1 extra die when Scavenging.', 'Any time you would take a Corruption Point or gain a Poison marker, roll a D6. Ignore it on the roll of 5+.']),
  belly('gonyoku_mask', 'Gonyoku Mask', 'Face', ['Clothing', 'Face', 'Mask'], 525, ['+1 Sanity', 'Whenever you Heal Sanity, you may Heal 1 extra.']),
  belly('corroded_armor', 'Corroded Armor', 'Torso', ['Clothing', 'Torso'], 550, ['Armor 6+', '+2 Health', 'You are immune to Bleeding markers.'], slots(2)),
  belly('stem_jelly', 'Stem Jelly', 'None', [], 225, ['Discard to Heal 2D6 Wounds, or to Heal a single Injury or Mutation.'], free),
  belly('corroded_pistol', 'Corroded Pistol', 'Gun', ['Gun', 'Pistol', 'Light'], 450, ['Range 5, Shots 4.', 'Your Hits with this Gun are -1 Damage.'], slots(1)),
  belly('corroded_sword', 'Corroded Sword', 'Hand Weapon', blade, 375, ['+3 Combat', 'Your Combat Hits are -1 Damage.'], slots(1, two)),
  belly('gonyoku_sigil', 'Gonyoku Sigil', 'Upgrade', ['Upgrade'], 925, ['Attach to any Item. Requires 3 Upgrade Slots.', 'Whenever one of your Hits does one or more Wounds to an Enemy, place an extra Wound on it (after any Defense, Armor, Endurance and so on).'], { ...free, attachTo: 'Any' }),
];

/** Found on other pages than the rest of the Fortress deck. */
export const LATE_FORTRESS = [
  fort('amulet_of_kotak', 'Amulet of Kotak', 'Necklace', ['Magik', 'Amulet'], 250, ['Once per Adventure, prevent all Damage a Hero would take from a single source.']),
  fort('sword_of_destiny', 'Sword of Destiny', 'Hand Weapon', blade, 1200, ['+1 Combat', '+1 Agility', '+1 Max Grit', 'Your Attacks do extra Damage equal to your Hero Level against Extra Large or bigger Enemies.'], slots(1, { ...two, ...needs('Lore 4') })),
  fort('dragon_claw', 'Dragon Claw', 'Charm', ['Dragon', 'Charm'], 525, ['+1 Max Grit', 'You may ignore the effects of any Spell on the D6 roll of 4+.']),
];

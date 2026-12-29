import { fixGear } from './printedFixes.js';
import { hexcrawlGear } from './hexcrawlGear.js';

export const gearCards = [
  {
    "id": "mining_lantern",
    "name": "Mining Lantern",
    "slot": "Light Source",
    "effects": [
      "Once per turn, use 2 Grit to re-roll the Hold Back the Darkness roll. This Grit may be spent by any mix of Heroes."
    ],
    "value": 600,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Limit one Light Source in the Hero Posse"
    ]
  },
  {
    "id": "explorers_lantern",
    "name": "Explorer's Lantern",
    "slot": "Light Source",
    "effects": [
      "Once per turn, if on the same Map Tile as an Exploration Token just revealed, may use 1 Grit and take D6 Horror Hits to discard and re-draw that Exploration Token."
    ],
    "value": 850,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Limit one Light Source in the Hero Posse"
    ]
  },
  {
    "id": "repeating_rifle",
    "name": "Repeating Rifle",
    "slot": "Gun",
    "effects": [
      "Range 10",
      "Shots 2",
      "Damage +1"
    ],
    "value": 550,
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "throwing_hatchets",
    "name": "Throwing Hatchets",
    "slot": "Hatchet",
    "effects": [
      "Gain 2 Hatchet Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "badlands_adventure_gear",
    "name": "Badlands Adventure Gear",
    "slot": "Coat",
    "effects": [
      "This card has 1 Bandages, 1 Whiskey, and 1 Tonic Token.",
      "At the start of every Adventure, re-fill the Tokens on this card for free.",
      "These Tokens may not be removed except to use."
    ],
    "value": 1250,
    "weight": 2,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "pick_axe",
    "name": "Pick Axe",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "Anytime you find Dark Stone, gain 1 extra."
    ],
    "value": 300,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "tonic",
    "name": "Tonic",
    "slot": "Tonic",
    "effects": [
      "Gain 1 Tonic Token"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "dynamite",
    "name": "Dynamite",
    "slot": "Explosive",
    "effects": [
      "Gain 2 Dynamite Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "worn_saddle_bag",
    "name": "Worn Saddle Bag",
    "slot": "Container",
    "effects": [
      "+2 Health",
      "Holds up to 2 Side Bag Tokens.",
      "While carried by an Ally, they may carry an extra 3 weight as well."
    ],
    "value": 600,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "sawed_off_shotgun",
    "name": "Sawed-Off Shotgun",
    "slot": "Gun",
    "effects": [
      "Range 3",
      "Shots 1",
      "Uses the D8 To Hit and for Damage (6, 7, 8 count as a Critical Hit).",
      "Critical Hits also do 1 Wound to every Enemy adjacent to the target, ignoring Defense."
    ],
    "value": 425,
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Outlaw Only"
    ]
  },
  {
    "id": "traveling_boots",
    "name": "Traveling Boots",
    "slot": "Boots",
    "effects": [
      "+1 Agility",
      "When using Grit to add Movement, may always add 6 instead of rolling."
    ],
    "value": 650,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "forgesmiths_hammer",
    "name": "Forgesmith's Hammer",
    "slot": "Hand Weapon",
    "effects": [
      "Your Combat Hits may now use the Peril Die for Damage instead of a normal D6.",
      "If carried by a Blacksmith Ally, they may use this Dark Stone Enhancement ability up to twice per Turn, instead of only once."
    ],
    "value": 650,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 4,
    "restrictions": []
  },
  {
    "id": "iron_cross",
    "name": "Iron Cross",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "When attacking, Demons, Undead, and Ghosts are -1 on their To Hit rolls (a roll of 6 still triggers abilities)."
    ],
    "value": 325,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "mark_of_the_dead",
    "name": "Mark of the Dead",
    "slot": "Mark",
    "effects": [
      "Use 2 Dark Stone to Attach to any Item.",
      "Bonus: +1 Damage to Undead Enemies."
    ],
    "value": 50,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [],
    "isAttachment": true
  },
  {
    "id": "dark_fragment",
    "name": "Dark Fragment",
    "slot": "Cylinder",
    "effects": [
      "Discard and take 3 Corruption Hits to: Cancel a Darkness card or Add +D6 Damage to one of your Hits."
    ],
    "value": 100,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "critter_trap",
    "name": "Critter Trap",
    "slot": "Container",
    "effects": [
      "Free Attack (Once per Adventure): Choose a Small Size Enemy adjacent to you and remove it from play to stuff it in the empty Critter Trap.",
      "While in Town, you may sell the trapped Enemy for Peril Die x $50. This empties the Critter Trap."
    ],
    "value": 50,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "dark_stone_bracelet",
    "name": "Dark Stone Bracelet",
    "slot": "Charm",
    "effects": [
      "Once per Adventure, cancel an Enemy model's Attack (before dice are rolled)."
    ],
    "value": 400,
    "weight": 1,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "whiskey_bottle",
    "name": "Whiskey Bottle",
    "slot": "Whiskey",
    "effects": [
      "Gain 2 Whiskey Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "vampire_hunters_shotgun",
    "name": "Vampire Hunter's Shotgun",
    "slot": "Gun",
    "effects": [
      "Range 6",
      "Shots 2",
      "Uses the D8 To Hit and for Damage (6, 7, 8 counts as a Critical Hit).",
      "+1 Damage against Undead or Beast Enemies (or +2 if you are Holy)."
    ],
    "value": 950,
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": [
      "Holy Only",
      "May not use Dark Stone upgrades"
    ]
  },
  {
    "id": "ally_faithful_dog",
    "name": "Ally: Faithful Dog",
    "slot": "Ally",
    "effects": [
      "Gain 1 Faithful Dog Ally (choose Basic/Advanced) to use for the rest of this Adventure.",
      "If Advanced was chosen at the start of the Adventure, you may pay half the normal cost to fully purchase this Ally."
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "mark_of_the_hunter",
    "name": "Mark of the Hunter",
    "slot": "Mark",
    "effects": [
      "Use 2 Dark Stone to Attach to any Item.",
      "Bonus: +1 Damage to Beast Enemies."
    ],
    "value": 100,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [],
    "isAttachment": true
  },
  {
    "id": "ally_henchmen",
    "name": "Ally: Henchmen",
    "slot": "Ally",
    "effects": [
      "Gain D3 Henchmen Allies (choose Basic/Advanced) to use for the rest of this Adventure.",
      "If Advanced Henchmen are chosen, roll a D6 for each. On the roll of 5 or 6, draw a Random Henchmen Ally Specialties card for that Henchman Ally."
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "garland",
    "name": "Garland",
    "slot": "Charm",
    "effects": [
      "While attacking, you are +1 Damage on all attacks against Undead Enemies.",
      "You automatically pass all Escape tests for Undead Enemies."
    ],
    "value": 250,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "pistol",
    "name": "Pistol",
    "slot": "Gun",
    "effects": [
      "Range 6",
      "Shots 2"
    ],
    "value": 100,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "hunting_knife",
    "name": "Hunting Knife",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat"
    ],
    "value": 100,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "ally_stray_dog",
    "name": "Ally: Stray Dog",
    "slot": "Ally",
    "effects": [
      "Gain 1 Stray Dog Ally (choose Basic/Advanced) to use for the rest of this Adventure.",
      "If Advanced was chosen at the start of the Adventure, you may pay half the normal cost to fully purchase this Ally."
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "rusty_hatchet",
    "name": "Rusty Hatchet",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "+1 Strength"
    ],
    "value": 200,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "spiked_knuckles",
    "name": "Spiked Knuckles",
    "slot": "Gloves",
    "effects": [
      "+1 Combat"
    ],
    "value": 275,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "coal_shovel",
    "name": "Coal Shovel",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "If this kills an Enemy, Heal 1 Wound."
    ],
    "value": 250,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "mask_of_suffering",
    "name": "Mask of Suffering",
    "slot": "Face",
    "effects": [
      "At the start of each Fight, take 1 Wound that may not be prevented.",
      "For the duration of that Fight, gain +2 Combat."
    ],
    "value": 350,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Outlaw Only"
    ]
  },
  {
    "id": "holy_book",
    "name": "Holy Book",
    "slot": "Book",
    "effects": [
      "Once per turn, you may re-roll a single Willpower test (for yourself or another Hero on the same Map Tile)."
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "hero_badge",
    "name": "Hero Badge",
    "slot": "Torso",
    "effects": [
      "+1 Initiative",
      "Once per Adventure, choose to gain +2 Initiative for a Fight."
    ],
    "value": 225,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "iron_shield",
    "name": "Iron Shield",
    "slot": "Off-Hand",
    "effects": [
      "+2 Defense",
      "You may not use a Two-Handed weapon while this is equipped."
    ],
    "value": 450,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "black_powder_satchel",
    "name": "Black Powder Satchel",
    "slot": "Container",
    "effects": [
      "Gain 2 Dynamite Tokens and 1 Flash Bang Token.",
      "At the start of each Adventure, re-fill the Tokens on this card for free."
    ],
    "value": 1100,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "amulet_of_cleansing",
    "name": "Amulet of Cleansing",
    "slot": "Necklace",
    "effects": [
      "You may re-roll 1 Corruption Hit each turn.",
      "Once per Adventure, cancel all Corruption Hits just taken."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "holy_symbol",
    "name": "Holy Symbol",
    "slot": "Necklace",
    "effects": [
      "+1 Spirit",
      "Once per Adventure, cancel a Fear or Horror Hit just taken (after any rolls are made)."
    ],
    "value": 400,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "frontier_poncho",
    "name": "Frontier Poncho",
    "slot": "Coat",
    "effects": [
      "+1 Grit",
      "+1 Strength",
      "Once per Fight, add +D6 Damage to one of your Hits."
    ],
    "value": 675,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "campfire_kit",
    "name": "Campfire Kit",
    "slot": "Container",
    "effects": [
      "While in a Town Stay, once per Day, you may choose to stay at the Camp Site for free (even if there is no room).",
      "Also, while at the Camp Site, you may re-roll your Camp Event roll once."
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "battle_mask",
    "name": "Battle Mask",
    "slot": "Face",
    "effects": [
      "+1 Initiative",
      "You are +1 Damage on your first Hit each Fight."
    ],
    "value": 325,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "lucky_charm",
    "name": "Lucky Charm",
    "slot": "Misc",
    "effects": [
      "+1 Luck",
      "Once per Adventure, you may re-roll one die of your choice (after any other re-rolls)."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "tome_of_darkness",
    "name": "Tome of Darkness",
    "slot": "Book",
    "effects": [
      "+1 Lore",
      "Once per turn, you may add +1 to a single die roll on a Spell you cast."
    ],
    "value": 375,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "sacred_tome",
    "name": "Sacred Tome",
    "slot": "Book",
    "effects": [
      "+1 Lore",
      "Once per turn, you may add +1 to a single die roll on a Miracle you cast."
    ],
    "value": 375,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "dark_stone_shard",
    "name": "Dark Stone Shard",
    "slot": "Misc",
    "effects": [
      "+1 Strength",
      "+1 Willpower",
      "At the start of each Fight, take 1 Corruption Hit."
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "old_bible",
    "name": "Old Bible",
    "slot": "Book",
    "effects": [
      "Once per Adventure, choose a Hero to heal D6 Sanity."
    ],
    "value": 200,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "ghost_tome",
    "name": "Ghost Tome",
    "slot": "Book",
    "effects": [
      "+1 Spirit",
      "You may re-roll any failed Fear tests."
    ],
    "value": 350,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "sharpening_stone",
    "name": "Sharpening Stone",
    "slot": "Misc",
    "effects": [
      "+1 Damage on Combat Hits with Bladed weapons (e.g., Sword, Knife, Hatchet, etc.)"
    ],
    "value": 150,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "ghost_gloves",
    "name": "Ghost Gloves",
    "slot": "Gloves",
    "effects": [
      "+1 Spirit",
      "You may re-roll 1 failed Willpower test per turn."
    ],
    "value": 475,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "tarnished_spurs",
    "name": "Tarnished Spurs",
    "slot": "Boots",
    "effects": [
      "+1 Initiative",
      "Once per turn, if you are the first to act in a Fight, you may gain +1 Combat this turn."
    ],
    "value": 275,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "dark_stone_dust",
    "name": "Dark Stone Dust",
    "slot": "Misc",
    "effects": [
      "Use 2 Dark Stone to attach to any Item.",
      "+1 Initiative",
      "+1 Damage on your first Hit each Fight."
    ],
    "value": 150,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [],
    "isAttachment": true
  },
  {
    "id": "holy_water_vial",
    "name": "Holy Water Vial",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, use to cancel all Wounds just taken (after rolls are made).",
      "Also, cancel any Darkness card just drawn."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "bloodthirsty_blade",
    "name": "Bloodthirsty Blade",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "If this kills an Enemy, gain +1 Initiative until the end of the Fight (stacks)."
    ],
    "value": 525,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "mysterious_map",
    "name": "Mysterious Map",
    "slot": "Misc",
    "effects": [
      "At the start of an Adventure, draw 1 extra Map Card. The Hero with the Map may choose which one to use."
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "spectral_essence",
    "name": "Spectral Essence",
    "slot": "Misc",
    "effects": [
      "+1 Lore",
      "+1 Initiative",
      "At the start of each Fight, take 1 Horror Hit."
    ],
    "value": 325,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "mask_of_horrors",
    "name": "Mask of Horrors",
    "slot": "Face",
    "effects": [
      "At the start of each Fight, take 1 Horror Hit.",
      "Once per Fight, cause all Enemies adjacent to you to take 1 Horror Hit (ignores immunity)."
    ],
    "value": 400,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "blessed_cross",
    "name": "Blessed Cross",
    "slot": "Necklace",
    "effects": [
      "+1 Spirit",
      "+1 Damage against Undead",
      "Once per Adventure, cancel a Corruption Hit."
    ],
    "value": 425,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "bone_talisman",
    "name": "Bone Talisman",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, cancel all Wounds just taken.",
      "Also, cancel a Darkness card just drawn."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "blacksmiths_apron",
    "name": "Blacksmith's Apron",
    "slot": "Torso",
    "effects": [
      "+2 Strength",
      "You may carry up to 2 extra Dark Stone."
    ],
    "value": 525,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "plated_gloves",
    "name": "Plated Gloves",
    "slot": "Gloves",
    "effects": [
      "+1 Strength",
      "+1 Damage on Combat Hits"
    ],
    "value": 475,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "ghost_shroud",
    "name": "Ghost Shroud",
    "slot": "Coat",
    "effects": [
      "+1 Defense",
      "Once per Fight, ignore all damage from a single Hit."
    ],
    "value": 600,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "bandolier",
    "name": "Bandolier",
    "slot": "Torso",
    "effects": [
      "+1 Initiative",
      "You may carry 1 extra Gun and 1 extra Ammo item."
    ],
    "value": 375,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "hat_of_vengeance",
    "name": "Hat of Vengeance",
    "slot": "Hat",
    "effects": [
      "+1 Initiative",
      "Each time you take a Wound, gain +1 Damage on your next Hit (stacks)."
    ],
    "value": 525,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "relic_crossbow",
    "name": "Relic Crossbow",
    "slot": "Gun",
    "effects": [
      "Range 5",
      "Shots 1",
      "Ignores Armor",
      "+2 Damage against Undead"
    ],
    "value": 600,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "shadow_cloak",
    "name": "Shadow Cloak",
    "slot": "Coat",
    "effects": [
      "+1 Initiative",
      "Once per Fight, use to become Invisible until the start of your next turn (Enemies ignore you)."
    ],
    "value": 725,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "ancient_blade",
    "name": "Ancient Blade",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "+1 Initiative",
      "Critical Hits with this weapon do an additional +D6 Damage."
    ],
    "value": 850,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "dark_stone_boots",
    "name": "Dark Stone Boots",
    "slot": "Boots",
    "effects": [
      "+2 Initiative",
      "+1 Agility",
      "At the start of each Fight, take 1 Corruption Hit."
    ],
    "value": 475,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "battle_hat",
    "name": "Battle Hat",
    "slot": "Hat",
    "effects": [
      "+1 Defense",
      "+1 Initiative"
    ],
    "value": 375,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "lantern_of_shadows",
    "name": "Lantern of Shadows",
    "slot": "Light Source",
    "effects": [
      "Once per Adventure, during a Fight, you may use to prevent any Darkness card from being drawn when failing the Hold Back the Darkness roll.",
      "All Enemies are -1 Initiative during Fights on your Map Tile."
    ],
    "value": 650,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [
      "Limit one Light Source in the Hero Posse"
    ]
  },
  {
    "id": "iron_fist_gauntlet",
    "name": "Iron Fist Gauntlet",
    "slot": "Gloves",
    "effects": [
      "+1 Combat",
      "+1 Strength",
      "Once per Fight, you may re-roll a missed Combat Hit."
    ],
    "value": 525,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "belt_of_the_dead",
    "name": "Belt of the Dead",
    "slot": "Belt",
    "effects": [
      "+1 Spirit",
      "+1 Grit",
      "You may ignore 1 Horror Hit each turn."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "skull_ring",
    "name": "Skull Ring",
    "slot": "Ring",
    "effects": [
      "+1 Lore",
      "+1 Damage against Undead",
      "Once per Adventure, Heal D6 Sanity."
    ],
    "value": 475,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  
  {
    "id": "rusted_chainmail",
    "name": "Rusted Chainmail",
    "slot": "Torso",
    "effects": [
      "+1 Defense",
      "+1 Strength",
      "-1 Initiative"
    ],
    "value": 425,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "face_mask",
    "name": "Face Mask",
    "slot": "Face",
    "effects": [
      "+1 Initiative",
      "Enemies are -1 To Hit you during the first round of each Fight."
    ],
    "value": 350,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "bandida_boots",
    "name": "Bandida Boots",
    "slot": "Boots",
    "effects": [
      "+1 Agility",
      "When using Grit to move, always add +5 instead of rolling."
    ],
    "value": 400,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": [
      "Bandida Only"
    ]
  },
  {
    "id": "cowpuncher_belt",
    "name": "Cowpuncher Belt",
    "slot": "Belt",
    "effects": [
      "+1 Strength",
      "+1 Damage when using 2-Handed melee weapons."
    ],
    "value": 375,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "spirit_dagger",
    "name": "Spirit Dagger",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "+1 Willpower",
      "You may ignore 1 Horror Hit each turn."
    ],
    "value": 475,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "ghost_pendant",
    "name": "Ghost Pendant",
    "slot": "Necklace",
    "effects": [
      "+1 Lore",
      "Once per Adventure, cancel all Horror Hits just taken."
    ],
    "value": 425,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "ritual_mask",
    "name": "Ritual Mask",
    "slot": "Face",
    "effects": [
      "+1 Spirit",
      "+1 Lore",
      "Once per Adventure, re-roll any number of dice from a failed Spell or Miracle."
    ],
    "value": 500,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "sacred_cloak",
    "name": "Sacred Cloak",
    "slot": "Coat",
    "effects": [
      "+1 Defense",
      "You may cancel 1 Corruption Hit each turn."
    ],
    "value": 600,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": [
      "Holy Only"
    ]
  },
  {
    "id": "stone_buckle",
    "name": "Stone Buckle",
    "slot": "Belt",
    "effects": [
      "+1 Strength",
      "+2 Health"
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "witch_hunters_blade",
    "name": "Witch Hunter's Blade",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat",
      "+1 Damage against Spellcasting Enemies",
      "Once per Fight, cancel the effects of one Spell cast by an Enemy."
    ],
    "value": 650,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "smoke_bomb",
    "name": "Smoke Bomb",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, use to become Invisible until the end of the turn.",
      "Enemies cannot target you or use abilities against you while Invisible."
    ],
    "value": 325,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "dark_stone_spikes",
    "name": "Dark Stone Spikes",
    "slot": "Gloves",
    "effects": [
      "+1 Damage",
      "At the start of each Fight, take 1 Corruption Hit."
    ],
    "value": 450,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "lucky_dice",
    "name": "Lucky Dice",
    "slot": "Misc",
    "effects": [
      "+1 Luck",
      "Once per Adventure, re-roll a failed test."
    ],
    "value": 275,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
  id: "collection_jar",
  name: "Collection Jar",
  slot: "Misc",
  effects: [
    "Place a marker each time you encounter a different Enemy Type during the current Adventure.",
    "Once per Adventure, remove all markers to add +1 Damage to one Hit per marker.",
    "Do not place more markers this Adventure after using this ability."
  ],
  value: 800,
  twoHanded: false,
  darkStone: false,
  upgradeSlots: 0,
  restrictions: []
},
{
  id: "lasso",
  name: "Lasso",
  slot: "Misc",
  effects: [
    "Once per Fight, choose an Enemy within Range 5 and Line of Sight to Rope.",
    "While Roped, the Enemy may not move and is -1 Combat and -1 Defense.",
    "Each of the Enemy’s Activations, make a Strength 5+ test to keep it Roped (6+ if Large, or 6+ with 2 successes if Extra Large).",
    "Enemies with move-through-others abilities break free automatically."
  ],
  value: 0,
  twoHanded: false,
  darkStone: false,
  upgradeSlots: 0,
  restrictions: ["Limit 1", "Cowboy Only"]
},
{
  id: "riders_rifle",
  name: "Rider's Rifle",
  slot: "Gun",
  effects: [
    "Range 10",
    "Shots 2",
    "Use 1 Grit to gain +D3 Shots (once per Attack)"
  ],
  value: 400,
  twoHanded: true,
  darkStone: false,
  upgradeSlots: 2,
  restrictions: []
},
{
  id: "docs_bag",
  name: "Doc's Bag",
  slot: "Container",
  effects: [
    "Holds up to 5 Bandages Tokens.",
    "Gain 3 Bandages Tokens at the start of each Adventure."
  ],
  value: 800,
  twoHanded: false,
  darkStone: false,
  upgradeSlots: 0,
  restrictions: ["Medical Only"]
},
{
  id: "surgeons_saw",
  name: "Surgeon's Saw",
  slot: "Hand Weapon",
  effects: [
    "Your Melee To Hit rolls of 6+ do +2 Damage."
  ],
  value: 450,
  twoHanded: false,
  darkStone: false,
  upgradeSlots: 2,
  restrictions: ["Medical Only"]
},
{
  "id": "dark_stone_satchel",
  "name": "Dark Stone Satchel",
  "slot": "Container",
  "effects": [
    "Holds up to 5 Dark Stone.",
    "Any Dark Stone inside is Hidden and does not cause Corruption Hits.",
    "Gain D3 Dark Stone here at the start of each Adventure."
  ],
  "value": 850,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 0,
  "restrictions": ["Magik Only"]
},
{
  "id": "shaman_staff",
  "name": "Shaman Staff",
  "slot": "Hand Weapon",
  "mods": { "Spirit Magik": 1 },
  "effects": [
    "+1 Magik",
    "Once per turn, you may attempt to cancel a Darkness card as it is played. Roll a D6. On 5 or 6, the card is canceled. Otherwise, take Peril Die Sanity Damage, ignoring Willpower."
  ],
  "value": 450,
  "twoHanded": false,
  "darkStone": true,
  "upgradeSlots": 2,
  "restrictions": ["Magik Only"]
},
{
  "id": "pistol_standard",
  "name": "Pistol",
  "slot": "Gun",
  "effects": [
    "Range 6",
    "Shots 2"
  ],
  "value": 100,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 2,
  "restrictions": []
},
{
  "id": "holy_book_combat",
  "name": "Holy Book",
  "slot": "Book",
  "effects": [
    "+1 Faith",
    "+1 Combat"
  ],
  "value": 300,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 1,
  "restrictions": ["Holy Only"]
},
{
  "id": "hunting_rifle",
  "name": "Hunting Rifle",
  "slot": "Gun",
  "effects": [
    "Range 12",
    "Shots 1",
    "Damage +2"
  ],
  "value": 350,
  "twoHanded": true,
  "darkStone": false,
  "upgradeSlots": 3,
  "restrictions": []
},
{
  "id": "hold_out_pistol",
  "name": "Hold-Out Pistol",
  "slot": "Gun",
  "effects": [
    "Free Attack (Once per Fight)",
    "Range 3",
    "Shots 1",
    "Critical Hit on 5 or 6"
  ],
  "value": 200,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 1,
  "restrictions": ["Performer Only"]
},
{
  "id": "veterans_breath_mask",
  "name": "Veteran's Breath Mask",
  "slot": "Face",
  "effects": [
    "Any time you would take a Corruption Point or gain a Poison marker, roll a D6. Ignore it on the roll of 5+."
  ],
  "value": 500,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 0,
  "restrictions": []
},
{
  "id": "worn_trench_coat",
  "name": "Worn Trench Coat",
  "slot": "Coat",
  "effects": [
    "+2 Health",
    "While equipped, your Corruption Resistance is increased by 2."
  ],
  "value": 400,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 2,
  "restrictions": []
},
{
  "id": "trusty_trench_pistol",
  "name": "Trusty Trench Pistol",
  "slot": "Gun",
  "effects": [
    "Range 5",
    "Shots 2",
    "Damage +1"
  ],
  "value": 250,
  "twoHanded": false,
  "darkStone": false,
  "upgradeSlots": 2,
  "restrictions": []
},
{
  "id": "us_marshal_shotgun",
  "name": "Shotgun",
  "slot": "Gun",
  "effects": [
    "Range 5",
    "Shots 1",
    "Uses the D8 To Hit and for Damage (6, 7, or 8 count as a Critical Hit)."
  ],
  "value": 300,
  "twoHanded": true,
  "darkStone": false,
  "upgradeSlots": 1,
  "restrictions": []
},

{
  id: 'darkstone_shaman_satchel',
  name: 'Shaman Satchel',
  slot: 'Off Hand',
  effects: [
    'May hold +2 Spirit Magik Spells',
    '+1 Spirit Magik casting die'
  ],
  weight: 0,
  value: 200,
  upgradeSlots: 0,
  restrictions: ['Dark Stone Shaman']
},
{
  id: 'preacher_holy_book',
  name: 'Holy Book',
  slot: 'Off Hand',
  effects: [
    '+1 Spirit',
    'Once per Adventure, cancel a Darkness card'
  ],
  weight: 0,
  value: 350,
  upgradeSlots: 0,
  restrictions: ['Preacher']
},
{
  id: 'preacher_hunting_rifle',
  name: 'Hunting Rifle',
  slot: 'Main Hand',
  effects: [
    'Ranged Weapon',
    'Range 8, Shots 1, Damage 3',
    '+1 Shot against Beasts or Demons'
  ],
  weight: 1,
  value: 500,
  upgradeSlots: 1,
  restrictions: ['Preacher']
},
{
  id: 'saloon_girl_holdout_pistol',
  name: 'Holdout Pistol',
  slot: 'Main Hand',
  effects: [
    'Ranged Weapon',
    'Range 4, Shots 2, Damage 2',
    'Counts as a Light Weapon'
  ],
  weight: 1,
  value: 300,
  upgradeSlots: 0,
  restrictions: ['Saloon Girl']
},
{
  id: 'trederran_trench_coat',
  name: 'Trederran Trench Coat',
  slot: 'Coat',
  effects: [
    '+1 Armor',
    '+1 Initiative',
    'May ignore the first hit in each fight'
  ],
  weight: 1,
  value: 450,
  upgradeSlots: 1,
  restrictions: ['Trederran Veteran']
},
{
  id: 'trederran_trench_pistol',
  name: 'Trench Pistol',
  slot: 'Main Hand',
  effects: [
    'Ranged Weapon',
    'Range 6, Shots 2, Damage 3',
    '+1 Damage against Mutants'
  ],
  weight: 1,
  value: 400,
  upgradeSlots: 1,
  restrictions: ['Trederran Veteran']
},
{
  id: 'trederran_mask',
  name: 'Gas Mask',
  slot: 'Face',
  effects: [
    '+2 Corruption Resistance',
    'Immune to Gas Attacks'
  ],
  weight: 0,
  value: 300,
  upgradeSlots: 0,
  restrictions: ['Trederran Veteran']
},




  {
    "id": "spirit_beads",
    "name": "Spirit Beads",
    "slot": "Necklace",
    "effects": [
      "+1 Spirit",
      "Once per Adventure, remove D6 Wounds from a Hero on your Map Tile."
    ],
    "value": 400,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  ...hexcrawlGear,
  // Read off the physical Gear cards, May 2026
  // The Hexcrawl expansion has a different card with the same name (hx_bugle).
  {
    "id": "bugle",
    "name": "Bugle",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, you may blow the Bugle to cancel a Growing Dread card on a D6 roll of 3+, or to prevent the Darkness from moving on the Depth Track."
    ],
    "value": 300,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [],
    "tags": ["Music", "Military"]
  },
  {
    "id": "holy_water",
    "name": "Holy Water",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Holy Water Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "wooden_stakes",
    "name": "Wooden Stakes",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Stake Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "lantern_oil",
    "name": "Lantern Oil",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Lantern Oil Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "bandages",
    "name": "Bandages",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Bandage Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "flash_powder",
    "name": "Flash Powder",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Flash Tokens",
      "Discard a Token to make all Enemies -2 Initiative until the end of the Turn"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card when Tokens are gone"
    ]
  },
  {
    "id": "rare_spices",
    "name": "Rare Spices",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Spice Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "tequila_bottle",
    "name": "Tequila Bottle",
    "slot": "Consumable",
    "effects": [
      "Gain 1 Tequila Token"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "healing_herbs",
    "name": "Healing Herbs",
    "slot": "Consumable",
    "effects": [
      "Gain 1 Herbs Token"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "fine_cigar",
    "name": "Fine Cigar",
    "slot": "Consumable",
    "effects": [
      "Gain 1 Fine Cigar Token"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "exotic_herbs",
    "name": "Exotic Herbs",
    "slot": "Consumable",
    "effects": [
      "Gain 1 Exotic Herbs Token"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "far_eastern_potion",
    "name": "Far Eastern Potion",
    "slot": "Consumable",
    "effects": [
      "Gain 2 Potion Tokens"
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "army_tent",
    "name": "Army Tent",
    "slot": "Misc",
    "effects": [
      "Once per Traveling/Town Stay, you may Heal D6 Wounds/Sanity (any mix).",
      "Gain 5 XP for each Travel Hazard encountered while Traveling.",
      "Limit 1"
    ],
    "value": 550,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Limit 1 per Posse"
    ]
  },
  {
    "id": "mark_of_the_faithful",
    "name": "Mark of the Faithful",
    "slot": "Mark",
    "effects": [
      "Use 2 Dark Stone to Attach to any Item.",
      "Bonus: You are +Health equal to your Spirit."
    ],
    "value": 250,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [
      "Attach to Item — costs 2 Dark Stone"
    ],
    "isAttachment": true
  },
  {
    "id": "mark_of_the_damned",
    "name": "Mark of the Damned",
    "slot": "Mark",
    "effects": [
      "Use 2 Dark Stone to Attach to any Item.",
      "Bonus: +1 Damage to Demon Enemies."
    ],
    "value": 150,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": [
      "Attach to Item — costs 2 Dark Stone"
    ],
    "isAttachment": true
  },
  {
    "id": "rune_of_the_void",
    "name": "Rune of the Void",
    "slot": "Mark",
    "effects": [
      "Use 2 Dark Stone to Attach to any Item.",
      "Bonus: Recover 1 Grit and gain 25 XP any time you pass through a Gate (limit once per Gate)."
    ],
    "value": 150,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 1,
    "restrictions": [
      "Attach to Item — costs 2 Dark Stone"
    ],
    "isAttachment": true
  },
  {
    "id": "transfusion_kit",
    "name": "Transfusion Kit",
    "slot": "Misc",
    "effects": [
      "Use 1 Grit and take D6 Wounds (ignoring Defense) to cancel another Hero's Curse on D6 roll of 3+ (except during a Fight), or to cancel an Injury just rolled by another Hero on the same Map Tile.",
      "After each successful use, gain 50 XP and roll D6. On 1 or 2, breaks (discard)."
    ],
    "value": 550,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "telescope",
    "name": "Telescope",
    "slot": "Misc",
    "effects": [
      "+1 Cunning",
      "When Traveling to Town, you may cancel and Re-roll one result on the Travel Hazard Chart."
    ],
    "value": 225,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "old_map",
    "name": "Old Map",
    "slot": "Misc",
    "effects": [
      "Once per turn, cancel and Re-draw an Encounter or Map Card just drawn.",
      "After each use, discard Old Map on D6 roll of 1 or 2."
    ],
    "value": 25,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "scafford_wanted_poster",
    "name": "Scafford Wanted Poster",
    "slot": "Misc",
    "effects": [
      "Discard to Recover 1 Grit (or 2 Grit if Law).",
      "Or discard to gain D6×$100 when you kill an Outlaw Enemy."
    ],
    "value": 25,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "dead_mans_dice",
    "name": "Dead Man's Dice",
    "slot": "Misc",
    "effects": [
      "At the start of every Fight, you may roll 2D6. If doubles are rolled, Recover Grit up to your Max Grit. If a total of 7 is rolled, take 3 Horror Hits."
    ],
    "value": 525,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "ally_pack_mule",
    "name": "Ally: Pack Mule",
    "slot": "Ally",
    "effects": [
      "Gain 1 Pack Mule Ally (choose Basic/Advanced) to use for the rest of this Adventure.",
      "If you already have an Advanced Pack Mule in the Hero Posse, you may discard this card to immediately give it D3 Ally XP.",
      "If Advanced was chosen, at the start of the next Adventure you may pay half the normal cost (rounding up to the nearest $5) to fully purchase this Ally."
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "ally_blacksmith",
    "name": "Ally: Blacksmith",
    "slot": "Ally",
    "effects": [
      "Gain 1 Blacksmith Ally (choose Basic/Advanced) to use for the rest of this Adventure.",
      "If you already have an Advanced Blacksmith in the Hero Posse, you may discard this card to immediately give it D3 Ally XP.",
      "If Advanced was chosen, at the start of the next Adventure you may pay half the normal cost (rounding up to the nearest $5) to fully purchase this Ally."
    ],
    "value": 0,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard this Card"
    ]
  },
  {
    "id": "the_grave_digger",
    "name": "The Grave Digger",
    "slot": "Gun",
    "effects": [
      "Range 3",
      "Shots 2",
      "Uses the D8 To Hit and for Damage (6+ counts as Critical Hit).",
      "+1 Damage to Undead Enemies."
    ],
    "value": 400,
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "followers_hat",
    "name": "Follower's Hat",
    "slot": "Hat",
    "effects": [
      "-1 Initiative",
      "+1 Damage on all Attacks against targets with a higher Initiative.",
      "A Henchmen Ally with this Item equipped may roll 3 dice and discard the lowest when rolling on the Henchmen Exploration Chart."
    ],
    "value": 150,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "dead_mans_boots",
    "name": "Dead Man's Boots",
    "slot": "Boots",
    "effects": [
      "Any time you roll a 6 for Move, you may Heal 2 Sanity."
    ],
    "value": 150,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "dead_mans_coat",
    "name": "Dead Man's Coat",
    "slot": "Coat",
    "effects": [
      "Discard to prevent all Damage just taken from a single Source.",
      "-1 Max Grit",
      "A Henchmen Ally with this Item equipped may discard it to cancel a roll on the Gruesome Fate Chart."
    ],
    "value": 100,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use (damage prevention)"
    ]
  },
  {
    "id": "silver_bullets",
    "name": "Silver Bullets",
    "slot": "Misc",
    "effects": [
      "Discard to use. Until the end of the Adventure, all of your Gun Hits are +1 Damage against any Beast Enemy (or +2 against a Werewolf).",
      "Limit 1 Ammo at a time."
    ],
    "value": 50,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to activate"
    ]
  },
  {
    "id": "vicious_axe",
    "name": "Vicious Axe",
    "slot": "Hand Weapon",
    "effects": [
      "Your Combat Hits are +1 Damage.",
      "+1 Initiative"
    ],
    "value": 500,
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "axe",
    "name": "Axe",
    "slot": "Hand Weapon",
    "effects": [
      "Once per turn, you may add +2 Damage to one of your Combat Hits."
    ],
    "value": 200,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "holy_charm",
    "name": "Holy Charm",
    "slot": "Charm",
    "effects": [
      "Discard to prevent all Damage just done to you by Demon or Undead Enemies.",
      "Or discard to Re-roll any single die, adding +1 to the roll."
    ],
    "value": 350,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "jack_of_hearts",
    "name": "Jack of Hearts",
    "slot": "Misc",
    "effects": [
      "+1 Luck",
      "Any time you draw a Nothing Here Scavenge card, gain $25."
    ],
    "value": 150,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "wolfsbane",
    "name": "Wolfsbane",
    "slot": "Misc",
    "effects": [
      "Discard to cancel all Hits just done to you by one or more Beast Enemies (even after Defense rolls).",
      "While you have this Item, you automatically pass all Escape tests for Beast Enemies."
    ],
    "value": 250,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use (cancel hits)"
    ]
  },
  {
    "id": "journal_pages",
    "name": "Journal Pages",
    "slot": "Misc",
    "effects": [
      "Discard to Recover 1 Grit and gain 50 XP."
    ],
    "value": 50,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "outlaw_pistol",
    "name": "Outlaw Pistol",
    "slot": "Gun",
    "effects": [
      "Range 5",
      "Shots 3",
      "May only get Critical Hits against adjacent targets."
    ],
    "value": 150,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 3,
    "restrictions": []
  },
  {
    "id": "lucky_bowler",
    "name": "Lucky Bowler",
    "slot": "Hat",
    "effects": [
      "Whenever a Depth Event is rolled while Holding Back the Darkness, you may Recover a Grit on D6 roll of 3+."
    ],
    "value": 350,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 2,
    "restrictions": []
  },
  {
    "id": "rusty_badge",
    "name": "Rusty Badge",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, every Hero may remove up to 3 Corruption Points to gain +1 Shot with a Gun or +1 Combat for each (their choice) during their next Activation."
    ],
    "value": 650,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "cigar",
    "name": "Cigar",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, prevent all damage done to you from a single source."
    ],
    "value": 175,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "poisoned_dagger",
    "name": "Poisoned Dagger",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Initiative",
      "Your Melee To Hit rolls of 6+ do +2 Damage.",
      "While equipped, your Corruption Resistance is reduced by 1."
    ],
    "value": 325,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "bandana",
    "name": "Bandana",
    "slot": "Face",
    "effects": [
      "Once per turn, you may Re-roll an Escape test."
    ],
    "value": 50,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "keg_of_dynamite",
    "name": "Keg of Dynamite",
    "slot": "Explosive",
    "effects": [
      "Discard to throw as a Ranged Attack (like Dynamite). Once the Keg lands in a space, it breaks apart and Dynamite tokens fall out, each Bouncing D3 spaces before exploding."
    ],
    "value": 600,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "gunpowder_keg",
    "name": "Gunpowder Keg",
    "slot": "Explosive",
    "effects": [
      "Discard to throw, just like Dynamite. After any Bounce, models in the same and adjacent spaces take Wounds (ignoring Defense). Other models on the same Map Tile take 2 Hits from falling debris."
    ],
    "value": 400,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "military_drum",
    "name": "Military Drum",
    "slot": "Misc",
    "effects": [
      "Once per Adventure, use at the start of a turn to give all Heroes +2 Move and +2 Initiative until the end of the turn.",
      "Until used each Adventure, all Heroes may Re-roll an Escape test once per turn."
    ],
    "value": 450,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "saxtons_fancy_tonic",
    "name": "Saxton's Fancy Tonic",
    "slot": "Tonic",
    "effects": [
      "Discard to Recover 2 Grit. You also take D3 Corruption Hits."
    ],
    "value": 100,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "fallen_gunfighters_pistol",
    "name": "Fallen Gunfighter's Pistol",
    "slot": "Gun",
    "effects": [
      "Once per turn, you may take 3 Wounds (ignoring Defense) to add +2 Damage to a Hit with this Pistol."
    ],
    "value": 550,
    "weight": 1,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "rattlesnake_fangs",
    "name": "Rattlesnake Fangs",
    "slot": "Misc",
    "effects": [
      "Attach to any Item. Once per Adventure, you may add +3 Damage to one of your Hits.",
      "You are Immune to Poison markers."
    ],
    "value": 325,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [],
    "isAttachment": true
  },
  {
    "id": "expedition_boots",
    "name": "Expedition Boots",
    "slot": "Boots",
    "effects": [
      "Once per Adventure, you may cancel and re-draw a Threat or Encounter card."
    ],
    "value": 450,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "restrictions": []
  },
  {
    "id": "looking_glass",
    "name": "Looking Glass",
    "slot": "Misc",
    "effects": [
      "+1 Cunning",
      "Recover 1 Grit any time you pass a Cunning Test (limit once per turn)."
    ],
    "value": 75,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "canteen",
    "name": "Canteen",
    "slot": "Container",
    "effects": [
      "Once per Adventure, Heal 2D6 Wounds."
    ],
    "value": 75,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "matches",
    "name": "Matches",
    "slot": "Misc",
    "effects": [
      "Discard to ignore Voices in the Dark."
    ],
    "value": 10,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Discard to use"
    ]
  },
  {
    "id": "frontier_deputy_badge",
    "name": "Frontier Deputy Badge",
    "slot": "Badge",
    "effects": [
      "You gain Keyword Law.",
      "Once per Adventure, Re-roll a Hold Back the Darkness roll, or cancel and Re-draw a Darkness card just drawn.",
      "Limit 1 Badge."
    ],
    "value": 450,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "outlaw_shackles",
    "name": "Outlaw Shackles",
    "slot": "Tool",
    "effects": [
      "Once per Fight, at the start of a Turn, choose an adjacent XL or smaller Enemy and make a Strength test based on the size of the Enemy — Small 5+, Medium 4+, Large 5+, XL 6+.",
      "If successful, that Enemy loses its Activation this turn."
    ],
    "value": 325,
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Law Only"
    ]
  },
  {
    "id": "long_arm_of_the_law",
    "name": "Long Arm of the Law",
    "slot": "Gun",
    "effects": [
      "Range 8",
      "Shots 2",
      "Uses the D8 To Hit and for Damage.",
      "Once per Turn when you kill an Enemy with this Shotgun, you gain +1 Shot."
    ],
    "value": 825,
    "weight": 2,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": [
      "Law Only"
    ]
  },
  {
    "id": "pipe",
    "name": "Pipe",
    "slot": "Misc",
    "effects": [
      "+1 Lore.",
      "Recover 1 Grit any time you pass a Lore Test (limit once per turn)."
    ],
    "value": 75,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 0,
    "restrictions": []
  },
  {
    "id": "dark_stone_daggers",
    "name": "Dark Stone Daggers",
    "slot": "Hand Weapon",
    "effects": [
      "+2 Combat",
      "+1 Initiative"
    ],
    "value": 625,
    "twoHanded": true,
    "darkStone": true,
    "upgradeSlots": 3,
    "restrictions": [
      "Tribal Only"
    ],
    "tags": [
      "Jargono",
      "Dark Stone",
      "Hand Weapon"
    ]
  },
  // Printed Gear, including the Jargono blade formerly filed under Artifacts.
  { id:'dark_stone_blade', name:'Dark Stone Blade', slot:'Hand Weapon', tags:['Gear','Jargono','Dark Stone','Hand Weapon'], effects:['Combat Hits are Critical Hits on 5 or 6.'], weight:1, darkStone:true, value:475, upgradeSlots:0 },
  { id:'lucky_hat', name:'Lucky Hat', slot:'Hat', tags:['Gear','Clothing','Hat'], value:150, weight:0, effects:['+1 Luck. Once per Adventure reroll any one die.'], mods:{Luck:1} },
  { id:'dead_mans_poncho', name:"Dead Man’s Poncho", slot:'Shoulders', tags:['Gear','Clothing','Shoulders'], value:350, weight:1, upgradeSlots:1, effects:['+3 Sanity. Ignore Weather effects.'], mods:{Sanity:3} },
  { id:'gear_red_sash', name:'Red Sash', slot:'Belt', tags:['Gear','Clothing','Belt'], value:750, weight:1, effects:['+1 Move and +1 Agility. Performer or Showman only.'], mods:{Move:1,Agility:1}, restrictions:['Performer or Showman Only'] },
  { id:'outlaw_armor', name:'Outlaw Armor', slot:'Torso', tags:['Gear','Clothing','Torso','Face'], value:1200, weight:3, upgradeSlots:3, effects:['Requires Strength 3. Torso and Face. -1 Agility, -1 Initiative, Armor 3+.'], mods:{Agility:-1,Initiative:-1,Armor:'3+'} },
  { id:'map_to_curlys_gold', name:"Map to Curly’s Gold", slot:'Misc', tags:['Gear','Map','Legendary'], value:400, weight:0, darkStone:3, effects:['Collect one permanent Scavenge marker here per triples rolled while Scavenging. With 4 markers, on your next successful Scavenge discard this and draw 8 Loot instead of Scavenge cards.'] },
  { id:'rusty_mouth_harp', name:'Rusty Mouth Harp', slot:'Misc', tags:['Gear','Music'], value:50, weight:0, effects:['Takes 1 Side Bag slot. Before drawing Loot you may roll D6. On 4+ double Gold or Dark Stone on one of those cards. On 1 take 1 Corruption Hit first.'] },
];

fixGear(gearCards);

export default gearCards;

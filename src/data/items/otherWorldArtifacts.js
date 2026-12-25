// src/data/items/otherWorldArtifacts.js
// Export as a flat array; each item includes a `world` so services can group/pick randomly.

import { canyonArtifacts } from './canyonArtifacts.js';

export const otherWorldArtifacts = [
  // JARGONO (Swamps of Jargono)
  {
    id: 'jargono_artifact001',
    name: 'Swampheart Idol',
    world: 'Jargono',
    tags: ['Other World', 'Jargono', 'Artifact'],
    effects: {
      Agility: 1,
      Defense: 1, // numeric bonus lowers X+ style Defense via calculateStats
    },
    weight: 1,
    darkStone: false,
    upgradeSlots: 0,
    value: 0,
  },

  // TARGA (Targa Plateau)
  {
    id: 'targa_artifact001',
    name: 'Cryo-Node of the Ancients',
    world: 'Targa Plateau',
    tags: ['Other World', 'Targa', 'Artifact'],
    effects: { 'Spirit Armor': 1, Agility: 1 },
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },

  // CYNDER (Caverns of Cynder)
  {
    id: 'cynder_artifact001',
    name: 'Embercore Shard',
    world: 'Caverns of Cynder',
    tags: ['Other World', 'Cynder', 'Artifact', 'Dark Stone'],
    effects: { Strength: 1, 'Melee To-Hit': 1 },
    weight: 1,
    darkStone: true,
    upgradeSlots: 0,
    value: 0,
  },

  // TREDERRA
  {
    id: 'trederra_artifact001',
    name: 'War-Relic Capacitor',
    world: 'Trederra',
    tags: ['Other World', 'Trederra', 'Artifact'],
    effects: { Lore: 1, Initiative: 1 },
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },

  // DERELICT SHIP (folded in; no nested arrays)
  {
    id: 'derelict_ship_artifact001',
    slot: 'Gun',
    name: 'Boarding Rifle',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Gun', 'Rifle'],
    range: 8,
    shots: 2,
    rules: ['+1 Damage (or +2 if target is within 2 spaces).'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact002',
    name: 'Control Pad',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech'],
    rules: [
      'Once per Adventure, roll a D6 for every Auto Turret and Robot Enemy on your Map Tile. On 1–3, that model is removed (gain 20 XP for each).',
      'After each use, runs out of power (discard) on the D6 roll of 1.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact003',
    name: 'Science Log',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Journal', 'Science'],
    rules: [
      'Discard to add 3 extra dice to any Skill test.',
      'Requires Cunning 3 or higher to use.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact004',
    name: 'Enviro Shield',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Shield'],
    rules: [
      'Use 1 Grit to turn on. Until the next time Hold Back the Darkness fails, you are immune to Weather, Storm, and Space effects.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact005',
    name: 'Warp Generator',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Void'],
    rules: [
      'Use 1 Grit: Do 2 Wounds ignoring Defense to every Void and Demon Enemy on your Map Tile.',
      'Or discard to overload: Do D8 Wounds ignoring Defense to every Void and Demon Enemy on the entire board.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact006',
    name: 'Nano-Repair',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Medical', 'Tech'],
    rules: [
      'Discard to Fully Heal a Hero’s Health or to remove an Injury, Mutation, or Parasite.',
      'That Hero also gains 1 Corruption Point, ignoring Willpower.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact007',
    slot: 'Hand Weapon',
    name: 'Plasma Torch',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Hand', 'Weapon', 'Tech', 'Fire'],
    rules: [
      '+1 Strength.',
      'Use 1 Grit to add +2 Damage to one of your Combat Hits (may be used multiple times per Hit).',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact008',
    name: 'Security Key Card',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Key'],
    rules: ['Discard to automatically open any Door, or automatically seal a Broken Grate adjacent to you.'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact009',
    slot: 'Gun',
    name: 'Breaching Gun',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Gun', 'Shotgun'],
    range: 4,
    shots: 2,
    rules: [
      'Uses the D8 to Hit and for Damage (6+ counts as Critical Hit).',
      'Any model that takes one or more Wounds from this Gun during a turn also gains a Stunned Marker.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact010',
    name: 'Stasis Bomb',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Explosive'],
    rules: [
      'Discard to Throw as a Ranged Attack (Thrown and Bounces like Dynamite).',
      'Does no Damage, but any models in the same and adjacent spaces lose their next Activation.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact011',
    name: 'Thermal Gloves',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Clothing', 'Gloves'],
    rules: ['+2 Sanity.', 'You are immune to Burning Markers and Stunned Markers.'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact012',
    name: 'Gravity Boots',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Clothing', 'Boots'],
    rules: ['+2 Sanity.', 'You are immune to Gravity effects.'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact013',
    name: 'Sedative Injection',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Medical', 'Injection'],
    rules: [
      'Discard to Fully Heal a Hero’s Sanity or to remove a Madness.',
      'That Hero is -1 Initiative until the start of the next Adventure.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact014',
    name: 'Void Grenade',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Void', 'Explosive'],
    rules: [
      'Discard to Throw as a Ranged Attack (Thrown and Bounces like Dynamite).',
      'Does no Damage, but creates a Void Vortex centered in the space it lands in.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact015',
    name: 'Nutri-Pack',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Food'],
    rules: ['Discard to Heal D6 Health/Sanity (any mix).'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact016',
    name: 'Mission Log',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Journal'],
    rules: ['Discard to let every Hero Recover 1 Grit. You also gain 50 XP.'],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact017',
    slot: 'Gun',
    name: 'Energy Blaster',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Gun'],
    range: 8,
    shots: '*',
    rules: [
      'When fired, choose setting: Shots 3 with +0 Damage; Shots 2 with +1 Damage; or Shots 1 with +3 Damage.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact018',
    name: 'Vac-Suit',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Clothing', 'Torso', 'Pants', 'Heal'],
    rules: [
      '+2 Sanity.',
      'Endurance (4+): You do not take more than 4 Wounds from any single Hit.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact019',
    name: 'Medical Scanner',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Medical'],
    rules: [
      'Once per Adventure, when a Hero is rolling on the Injury Table, allow them to roll twice and choose one result.',
      'After rolling, runs out of power (discard) on the D6 roll of 1 or 2 only if one or more Keyword Models are on the board.',
      'Requires Cunning 3 or higher to use.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 1,
    value: 0,
  },
  {
    id: 'derelict_ship_artifact020',
    name: 'Space Parasite',
    world: 'Derelict Ship',
    tags: ['Other World', 'Derelict Ship', 'Artifact', 'Tech', 'Creature'],
    rules: [
      '+4 Sanity.',
      'You are immune to Space effects and Bleeding markers.',
      'Any time you would roll on the Madness table, you must roll twice and apply both results.',
      'May not be sold, traded, or discarded.',
    ],
    weight: 1,
    darkStone: false,
    upgradeSlots: 0,
    value: null, // non-sellable
  },

  // BLASTED WASTES
  {
    id: 'blasted_wastes_artifact001',
    name: 'Sunscorched Totem',
    world: 'Blasted Wastes',
    tags: ['Other World', 'Blasted Wastes', 'Artifact'],
    effects: { Initiative: 1, 'Ranged To-Hit': 1 },
    weight: 1,
    darkStone: false,
    upgradeSlots: 0,
    value: 0,
  },

  // THE CANYONS
  ...canyonArtifacts,
  {
    id: 'canyons_artifact001',
    name: 'Echo Stone',
    world: 'The Canyons',
    tags: ['Other World', 'The Canyons', 'Artifact'],
    effects: { Agility: 1, 'Melee To-Hit': 1 },
    weight: 1,
    darkStone: false,
    upgradeSlots: 0,
    value: 0,
  },
  // Read off the physical cards, May and June 2026
  {
    "id": "dark_stone_blade",
    "name": "Dark Stone Blade",
    "world": "Jargono",
    "slot": "Hand Weapon",
    "effects": [
      "Your Combat Hits are Critical Hits on rolls of 5 or 6 (instead of only on 6)."
    ],
    "tags": [
      "Other World",
      "Jargono",
      "Artifact",
      "Dark Stone",
      "Hand Weapon"
    ],
    "weight": 1,
    "twoHanded": false,
    "darkStone": true,
    "upgradeSlots": 0,
    "value": 475
  },
  {
    "id": "swamp_raptor_claw",
    "name": "Swamp Raptor Claw",
    "world": "Jargono",
    "slot": "Misc",
    "effects": [
      "Free Attack (Once per Fight): 1 Combat, Critical Hit on a 4, 5, or 6."
    ],
    "tags": [
      "Other World",
      "Jargono",
      "Artifact"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 300
  },
  {
    "id": "scorpion_claw_blade",
    "name": "Scorpion Claw Blade",
    "world": "Blasted Wastes",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Combat.",
      "Once per turn, you may ignore an Enemy's Armor ability for one of your Combat Hits."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Hand Weapon",
      "Blade"
    ],
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 600
  },
  {
    "id": "rusted_shackles",
    "name": "Rusted Shackles",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "+1 Spirit.",
      "+1 Health."
    ],
    "mods": {
      "Spirit": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Rust"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 375
  },
  {
    "id": "acidic_parasite",
    "name": "Acidic Parasite",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "-3 Health.",
      "Immune to Poison effects, but your Corruption Resistance is reduced by 1.",
      "At the start of each Adventure, you gain a personal Revive Token if you do not already have one (only usable by you).",
      "May not be sold, traded, or discarded."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Creature"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": null
  },
  {
    "id": "rail_gun",
    "name": "Rail Gun",
    "world": "Blasted Wastes",
    "slot": "Gun",
    "effects": [
      "Must discard 1 Scrap Token for each Shot taken.",
      "Range 14, Shots 1.",
      "No roll for Damage. Instead, the Damage is equal to the shortest distance to the Target."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Gun",
      "Rifle"
    ],
    "weight": 1,
    "twoHanded": true,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 850
  },
  {
    "id": "mk_iv_wardens_head",
    "name": "Mk. IV Warden's Head",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "+2 Sanity.",
      "All Heroes on your Map Tile are +2 Initiative during the first turn of an Ambush Attack."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Tech",
      "Robot"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 600
  },
  {
    "id": "desert_pike",
    "name": "Desert Pike",
    "world": "Blasted Wastes",
    "slot": "Hand Weapon",
    "effects": [
      "Your Combat Hits are +1 Damage.",
      "Also, you may assign your Combat Hits to targets that are up to 2 spaces away, rather than only adjacent."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Hand Weapon"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 675
  },
  {
    "id": "ktarr_necklace",
    "name": "K'tarr Necklace",
    "world": "Blasted Wastes",
    "slot": "Necklace",
    "effects": [
      "+1 Luck.",
      "You gain Keyword Tribal."
    ],
    "mods": {
      "Luck": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Tribal",
      "Charm"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 525
  },
  {
    "id": "the_krakens_nectar",
    "name": "The Kraken's Nectar",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "Gain 1 Nectar Token. Discard this Card."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Nectar",
      "Tokens"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": null
  },
  {
    "id": "reclamator",
    "name": "Reclamator",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "You may discard 4 Scrap Tokens to gain 1 Dark Stone or 1 Tech Token.",
      "Once per Adventure you may cancel a Depth Event."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 350
  },
  {
    "id": "wasteland_survival_gear",
    "name": "Wasteland Survival Gear",
    "world": "Blasted Wastes",
    "slot": "Coat",
    "effects": [
      "Uses your Coat and Face slots.",
      "Ignore Weather effects and immune to Poison.",
      "Once per turn, use 1 Grit to Heal D3+1 Wounds/Sanity (any mix)."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Clothing"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 725
  },
  {
    "id": "sand_boots",
    "name": "Sand Boots",
    "world": "Blasted Wastes",
    "slot": "Feet",
    "effects": [
      "+1 Luck.",
      "Once per Adventure you may double your move for the turn."
    ],
    "mods": {
      "Luck": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Clothing",
      "Boots"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 550
  },
  {
    "id": "shock_rod",
    "name": "Shock Rod",
    "world": "Blasted Wastes",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Initiative.",
      "Your Melee To Hit rolls of 6+ now also add a Stunned marker to the target (after any Damage is applied)."
    ],
    "mods": {
      "Initiative": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Hand Weapon",
      "Tech"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 2,
    "value": 450
  },
  {
    "id": "jagged_blade",
    "name": "Jagged Blade",
    "world": "Blasted Wastes",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Initiative.",
      "Once per turn, use 1 Grit to add D6 Damage to one of your Combat Hits."
    ],
    "mods": {
      "Initiative": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Hand Weapon",
      "Blade"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 450
  },
  {
    "id": "wasteland_goggles",
    "name": "Wasteland Goggles",
    "world": "Blasted Wastes",
    "slot": "Face",
    "effects": [
      "+1 Cunning.",
      "Once per Adventure or Travel/Town Stay, you may Re-roll a Skill test."
    ],
    "mods": {
      "Cunning": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Clothing",
      "Eyes"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 450
  },
  {
    "id": "shihari_finder",
    "name": "Shi'hari Finder",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "Roll one extra die when Scavenging.",
      "Once per Adventure, you may cancel a Depth Event on the D6 roll of 3+."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 650
  },
  {
    "id": "cargo_manifest",
    "name": "Cargo Manifest",
    "world": "Blasted Wastes",
    "slot": "Book",
    "effects": [
      "Discard when drawing Loot cards in the Blasted Wastes to draw D6 extra Loot Cards (Grit may not be used for this), instead of the normal 1 extra Loot card."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Book"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 50
  },
  {
    "id": "vento_glaive",
    "name": "Vento Glaive",
    "world": "Blasted Wastes",
    "slot": "Hand Weapon",
    "effects": [
      "+1 Agility.",
      "Your Combat Hits are +1 Damage."
    ],
    "mods": {
      "Agility": 1
    },
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Hand Weapon"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 750
  },
  {
    "id": "wasteland_wrap",
    "name": "Wasteland Wrap",
    "world": "Blasted Wastes",
    "slot": "Shoulders",
    "effects": [
      "+3 Health.",
      "While in the Blasted Wastes during the Night, you gain +2 Initiative."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Clothing",
      "Shoulders"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 1,
    "value": 400
  },
  {
    "id": "life_water",
    "name": "Life Water",
    "world": "Blasted Wastes",
    "slot": "Misc",
    "effects": [
      "Discard to Fully Heal your Health.",
      "OR Discard to Heal a single Injury, Madness, Mutation, or Curse."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Tonic"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 0,
    "value": 400
  },
  {
    "id": "callibara_cooling_vest",
    "name": "Callibara Cooling Vest",
    "world": "Blasted Wastes",
    "slot": "Torso",
    "effects": [
      "At the start of your Activation each turn, you may Heal 1 Wound on the D6 roll of 4+.",
      "You are also immune to all Heat effects."
    ],
    "tags": [
      "Other World",
      "Blasted Wastes",
      "Artifact",
      "Clothing",
      "Torso"
    ],
    "weight": 1,
    "darkStone": false,
    "upgradeSlots": 3,
    "value": 300
  },
  {
    "id": "twelfth_cavalry_jacket",
    "name": "12th Cavalry Jacket",
    "world": "The Canyons",
    "slot": "Coat",
    "effects": [
      "+2 Move.",
      "Armor 6+.",
      "Once per Adventure, Recover 1 Grit."
    ],
    "mods": {
      "Move": 2,
      "Armor": "6+"
    },
    "tags": [
      "Other World",
      "The Canyons",
      "Artifact",
      "Clothing",
      "Coat",
      "12th"
    ],
    "weight": 1,
    "twoHanded": false,
    "darkStone": false,
    "upgradeSlots": 1,
    "value": 550
  },
];

export default otherWorldArtifacts;

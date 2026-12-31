import { FORTRESS_CLASS_CARDS } from './fortressHeroes.js';

export const HERO_CLASS_CARDS = {
  ...FORTRESS_CLASS_CARDS,
  'Greek Champion': { classCards: [
    { id:'cunning_trickery', name:'Cunning Trickery', effects:{Cunning:1}, description:'+1 Cunning. Recover 1 Grit if empty at turn start. Spend Grit for other Heroes, or once per turn spend 1 to make a group reroll its To Hit rolls against one Hero.' },
    { id:'hunters_calling', name:"Hunter's Calling", effects:{rangedHit:'3+', meleeHit:'4+'}, description:'Act before tied Enemies. Ranged 3+, Melee 4+.', replaces:['Aegis Shield'], startingItems:['Bow of the Hunt'] },
    { id:'hero_of_legend', name:'Hero of Legend', effects:{'Max Grit':1,'Max Favor':1,Strength:1}, description:'+1 Max Grit, Max Favor and Strength. Start each Adventure with an extra Grit and Favor.' },
  ] },
  'Questing Knight': { classCards: [
    { id:'dragon_slayer', name:'Dragon Slayer', effects:{Initiative:1,'Max Grit':1,Cunning:1}, description:'+1 Initiative, Max Grit and Cunning. Immune to Fear. Once per turn ignore Endurance on one Hit.', replaces:['Valiant Sword'], startingItems:['Dragon Sword'] },
    { id:'guiding_visions', name:'Guiding Visions', effects:{Initiative:2}, description:'+2 Initiative, Holy and 1 extra starting Grit. Once per turn spend 1 Honor and 1 Grit to replace a revealed card. Once per Adventure add an extra Quest marker when gaining one.' },
    { id:'gallant', name:'Gallant', effects:{'Max Honor':1}, description:'+1 Honor. A natural 8 on a D8 Skill, Scavenge, Armor, Cover, Defense or To Hit roll counts as two successes.' },
  ] },
  'Indian Scout': { classCards: [
    {"id":"heightened_senses","name":"Heightened Senses","description":"Once per turn reroll one To Hit or Defense die.","effects":{}},
    {"id":"savage_attack","name":"Savage Attack","description":"Once per turn spend 1 Grit for +2 Combat until turn end.","effects":{}},
    {"id":"cavalry_scout","name":"Cavalry Scout","description":"Roll 2 dice for Move each turn and choose one.","effects":{}},
  ] },
  'Jargono Native': { classCards: [
    {"id":"pit_fighter","name":"Pit Fighter","description":"If starting an activation adjacent to an Enemy recover a Grit on D6 5+. Once per turn with a Shield equipped force a reroll of one just-rolled Enemy Hit against you.","effects":{}},
    {"id":"serpent_slayer","name":"Serpent Slayer","description":"+1 Move, and you may move through other models. You are also immune to Poison markers. Start with Dark Stone Daggers instead of the Tribal Shield and Dark Stone Blade.","effects":{"Move":1},"startingItems":["Dark Stone Daggers"],"replaces":["Tribal Shield","Dark Stone Blade"]},
    {"id":"treetop_hunter","name":"Treetop Hunter","description":"Ranged To Hit 4+. Once per turn when you kill with a Bow gain +1 Shot with that Bow. Start with Jargono Bow instead of Tribal Shield.","effects":{"Ranged To-Hit":"4+"},"startingItems":["Jargono Bow"],"replaces":["Tribal Shield"]},
  ] },
  'Wandering Samurai': { classCards: [
    {"id":"ronin","name":"Ronin","description":"+1 Max Fury and +1 Strength. When drawing Loot cards you may draw one extra, then choose one to discard. May not use Samurai Battle Tactics that are Keyword Healing.","effects":{"Max Fury":1,"Strength":1},"startingItems":["Samurai Armor","Ronin's Helmet"]},
    {"id":"sword_master","name":"Sword Master","description":"Rapid Strike: Any time you kill an Enemy with a Combat Hit using a Blade Hand Weapon, you immediately gain +1 Combat for that Attack (Limit +3).","effects":{}},
    {"id":"quiet_traveler","name":"Quiet Traveler","description":"Gain D3+1 Fury at the start of every Fight. Your two-handed Hand Weapons only take up one hand for you to use.","effects":{}},
  ] },
  'Law Man': { classCards: [
    {"id":"frontier_justice","name":"Frontier Justice","description":"Spend 1 Grit for +3 Damage to one Hit, once per Hit.","effects":{}},
    {"id":"iron_will","name":"Iron Will","description":"Once per turn spend 1 Grit to cancel Darkness on D6 4+.","effects":{}},
    {"id":"strong_leadership","name":"Strong Leadership","description":"Spend 1 Grit to heal 1 Health and 1 Sanity from yourself and each other Hero here. Gain 5 XP per Wound or Sanity healed from others.","effects":{}},
  ] },
  'Preacher': { classCards: [
    {"id":"firebrand","name":"Firebrand","description":"Once per turn reroll one casting die for a Judgement Sermon.","effects":{}},
    {"id":"missionary","name":"Missionary","description":"Once per turn reroll one casting die for a Blessing Sermon.","effects":{}},
    {"id":"redemptionist","name":"Redemptionist","description":"May use two-handed Guns. Start with Shotgun instead of Holy Book.","effects":{},"startingItems":["Shotgun"],"replaces":["Holy Book"]},
  ] },
  'Rancher': { classCards: [
    {"id":"home_remedies","name":"Home Remedies","description":"Spend 1 Grit to heal D6 Wounds from yourself or another adjacent Hero. Gain 5 XP per Wound healed from another Hero.","effects":{}},
    {"id":"swinging_rifle","name":"Swinging Rifle","description":"With a two-handed Gun spend 1 Grit during your activation for one automatic Combat Hit against each adjacent Enemy. This does not count as your Attack.","effects":{}},
    {"id":"farmstead_defender","name":"Farmstead Defender","description":"Without adjacent Enemies reroll one missed To Hit die per turn.","effects":{}},
  ] },
  'Saloon Girl': { classCards: [
    {"id":"knockout_punch","name":"Knockout Punch","description":"Spend 1 Grit to double the amount just rolled on one Damage roll. Once per Hit.","effects":{}},
    {"id":"dirty_fightin","name":"Dirty Fightin’","description":"All your Attacks do +1 Damage.","effects":{}},
    {"id":"acrobatic_dodge","name":"Acrobatic Dodge","description":"Move through other models. Once per turn reroll one failed Defense roll.","effects":{}},
  ] },
  'US Marshal': { classCards: [
    {"id":"cleaning_up_the_west","name":"Cleaning up the West","description":"On killing an Enemy you may heal 1 Wound and 1 Sanity and gain 10 XP.","effects":{}},
    {"id":"rolling_thunder","name":"Rolling Thunder","description":"On killing an Enemy you may recover a Grit on D6 4+.","effects":{}},
    {"id":"hardened_resolve","name":"Hardened Resolve","description":"+2 Sanity. Spend 1 Grit to heal 3 Wounds or 3 Sanity from yourself or another Hero here. Gain 5 XP per Wound or Sanity healed from another Hero.","effects":{},"extraSanity":2},
  ] },
  Cowboy: {
    classCards: [
      {
        id: 'daredevil',
        name: 'Daredevil',
        description: 'You are +2 Move. All of your Attacks on adjacent Large size (or bigger) Enemies are +1 Damage.',
        effects: { Move: 2, bonusDamageVsLargeAdjacent: 1 },
      },
      {
        id: 'trick_shooting',
        name: 'Trick Shooting',
        description: 'Use 1 Grit when you cause a Hit with a Gun, to immediately cause an additional D3 other Enemies in a continuous chain, starting adjacent to the target, to also take a single Hit from that Gun.',
        effects: {},
      },
      {
        id: 'watchman',
        name: 'Watchman',
        description: 'You always Activate before Enemies at your Initiative level. Also, all Heroes in your Posse gain +2 Initiative during the first turn of an Ambush Attack.',
        effects: { preemptiveActivation: true, posseInitiativeBonusAmbush: 2 },
        startingItems: ["Rider's Rifle"], replaces: ['Pistol']
      }
    ]
  },

  Prospector: {
    classCards: [
      {
        id: 'blast_miner',
        name: 'Blast Miner',
        description: 'Start every Adventure with 1 free Dynamite Token in your Side Bag. You also gain: Free Attack (once per Fight), Throw Dynamite.',
        effects: {},
      },
      {
        id: 'eagle_eye',
        name: 'Eagle Eye',
        description: 'You may Scavenge a Map Tile even if it already has a Scavenged marker on it (limit one extra Scavenge per Map Tile). Roll one extra die when Scavenging.',
        effects: {},
      },
      {
        id: 'speed_of_greed',
        name: 'Speed of Greed',
        description: 'Once per turn, use 1 Grit to double your Initiative and Move, as well as allowing you to automatically pass all Escape tests. Also, your Combat Hits are +1 Damage until the end of that turn.',
        effects: {},
      }
    ]
  },

  Drifter: {
    classCards: [
      {
        id: 'gunfighter',
        name: 'Gunfighter',
        description: 'For every 6+ To Hit with a Pistol, gain +1 Shot (max +3).',
        effects: {},
      },
      {
        id: 'no_name',
        name: 'No Name',
        description: 'The Hero has no name. +1 Agility. Start every Adventure with Max Grit.',
        effects: { Agility: 1, startWithMaxGrit: true },
      },
      {
        id: 'resourceful',
        name: 'Resourceful',
        description: 'Any time you draw one or more Loot, Scavenge, Darkness, or Encounter cards, you may draw one extra card, then choose one of those cards to discard.',
        effects: {},
      }
    ]
  },

  DarkStoneShaman: {
    classCards: [
      {
        id: 'spirit_guardian',
        name: 'Spirit Guardian',
        description: '+1 Strength. When casting Spirit Magik - Protection Spells, you may Re-roll one of the casting dice.',
        effects: { Strength: 1 },
        startingItems: ['Ancestral Shield']
      },
      {
        id: 'spirit_hunter',
        name: 'Spirit Hunter',
        description: '+1 Initiative. When casting Spirit Magik - Battle Spells, you may Re-roll one of the casting dice.',
        effects: { Initiative: 1 },
        startingItems: ['Dark Stone Hatchet', "Warrior's Speed"]
      },
      {
        id: 'spirit_shaper',
        name: 'Spirit Shaper',
        description: '+1 Max Grit. When casting Spirit Magik - Shapeshifting Spells, you may Re-roll one of the casting dice.',
        effects: { "Max Grit": 1 },
        startingItems: ['Bear Form']
      }
    ]
  },

  Bandido: {
    classCards: [
      {
        id: 'explosives_expert',
        name: 'Explosives Expert',
        description: 'Use 2 Grit to gain a Dynamite Token. Start with a Dynamite Satchel containing 2 Dynamite Tokens.',
        effects: {},
        startingItems: ['Dynamite Satchel'],
        startingTokens: { Dynamite: 2 }
      },
      {
        id: 'swindler',
        name: 'Swindler',
        description: 'Anytime you draw a Loot card, you may discard it and draw a new one. You must keep the second card drawn. You are also +1 Combat.',
        effects: { Combat: 1 },
      },
      {
        id: 'twin_guns',
        name: 'Twin Guns',
        description: 'You may fire two one-handed Guns per turn with no penalty for the off-hand Gun.',
        effects: {},
        startingItems: ['Pistol']
      }
    ]
  },

  FrontierDoc: {
    classCards: [
      {
        id: 'battlefield_experience',
        name: 'Battlefield Experience',
        description: 'You may move through other models during your movement, and you automatically pass all Escape tests. At the start of every Fight, Recover 1 Grit.',
        effects: { canMoveThroughModels: true, autoEscape: true },
      },
      {
        id: 'expert_surgeon',
        name: 'Expert Surgeon',
        description: 'When using your Field Surgery ability, the Injury/Mutation is Healed on the D6 roll of 4+ now.',
        effects: {},
        startingItems: ["Surgeon's Saw"]
      },
      {
        id: 'field_research',
        name: 'Field Research',
        description: 'Gain 50 XP the first time you encounter a new Enemy Type. Your Attacks are +1 Damage against all Enemy Types you have encountered before.',
        effects: { bonusDamageVsKnownEnemies: 1 },
        startingItems: ['Collection Jar']
      }
    ]
  },

  Gambler: {
    classCards: [
      {
        id: 'fancy_footwork',
        name: 'Fancy Footwork',
        description: 'Roll an extra die for Move each turn and choose. On doubles, recover 1 Fortune Token.',
        effects: {},
      },
      {
        id: 'high_roller',
        name: 'High Roller',
        description: 'To Hit rolls of 6+ do +1 Damage. Once per turn, when you Recover a Grit, you may also Recover 1 Fortune Token.',
        effects: {},
      },
      {
        id: 'side_bet',
        name: 'Side Bet',
        description: '+1 Luck. On three of a kind during Skill test, recover 1 Fortune. On three 1s, instead lose D3 Fortune.',
        effects: { Luck: 1 },
      }
    ]
  },

  Gunslinger: {
    classCards: [
      {
        id: 'pistol_fanning',
        name: 'Pistol Fanning',
        description: 'Use 1 Grit to double Shots with a one-handed Gun (once/turn). Requires a free hand.',
        effects: {},
      },
      {
        id: 'quickdraw',
        name: 'Quickdraw',
        description: 'During the first turn of a Fight, you are Initiative 10 and may gain +1 Shot with a one-handed Gun.',
        effects: {},
      },
      {
        id: 'reload',
        name: 'Reload',
        description: 'Use 2 Grit to re-fill D6 Shots into your Six Shooter Template.',
        effects: {},
      }
    ]
  },

  Orphan: {
    classCards: [
      {
        id: 'rage',
        name: 'Rage',
        description: 'Once per Fight, use 1 Grit to gain +2 Combat and +1 Damage on Combat Hits, or +1 Shot with a Gun.',
        effects: {},
      },
      {
        id: 'vengeance',
        name: 'Need For Vengeance',
        description: 'Start each Adventure with a Revive Token only usable by your Hero.',
        effects: { selfReviveToken: true },
      },
      {
        id: 'wiley',
        name: 'Wiley',
        description: 'Armor 6+. You may move through other models during your movement.',
        effects: { Armor: '6+', canMoveThroughModels: true },
      }
    ]
  },

  Outlaw: {
    classCards: [
      {
        id: 'outlaw_charm',
        name: 'Outlaw Charm',
        description: 'Once per turn, you may cause D3 Corruption Hits to an adjacent Hero to Recover 1 Grit. That Hero also gains 10 XP for each Corruption Hit rolled.',
        effects: {},
      },
      {
        id: 'hitman',
        name: 'Hitman',
        description: 'Move through other models. +1 Move.',
        effects: { Move: 1, canMoveThroughModels: true },
        startingItems: ['Sawed-Off Shotgun'], replaces: ['Outlaw Pistol']
      },
      {
        id: 'reckless',
        name: 'Reckless',
        description: 'Ranged To Hit and Defense values are swapped. To-Hit: 4+, Defense: 5+',
        effects: { rangedHit: '4+', defense: '5+' },
      }
    ]
  },

  TrederranVeteran: {
  classCards: [
    {
      id: 'tainted_by_war',
      name: 'Tainted by War',
      description: '+1 Max Grit. Start with a Mutation. When rolling for a Mutation, always roll twice and choose one.',
      effects: { "Max Grit": 1, mutationRollBonus: true, startsWithMutation: true }
    },
    {
      id: 'from_the_front_lines',
      name: 'From the Front Lines',
      description: 'Start every Adventure with D3 free Shatter Grenade Tokens in your Side Bag. You also gain: Free Attack (once per Fight), Throw Shatter Grenade.',
      effects: {},
      startingItems: ['Old Dark Stone Carbine'],
      replaces: ['Trusty Trench Pistol']
    },
    {
      id: 'field_officer',
      name: 'Field Officer',
      description: 'At the start of every Fight, all Heroes may Recover a Grit on the D6 roll of 5+ each (or 4+ each if you are Hero Level 4 or higher).',
      effects: {},
      startingItems: ["Officer's Sabre"]
    }
  ],
    factions: [
      {
        id: 'royal_foundry',
        name: 'Royal Foundry',
        description: '-3 Corruption Resistance, but +2 Health per Mutation. Once per Adventure, gain +2 Shots on a Ranged Attack with a Gun.',
        effects: { CorruptionResistance: 3, healthPerMutation: 2 }
      },
      {
        id: 'republic_of_tarkon',
        name: 'Republic of Tar-Kon',
        description: 'All Attacks are +1 Damage. Gain no XP from Loot cards, Scavenge cards, or from Healing other Heroes.',
        effects: { bonusDamage: 1, noXPLootScavengeHealing: true }
      },
      {
        id: 'the_union',
        name: 'The Union',
        description: 'Any time you use a Side Bag Token, roll a D6. On the roll of 5 or 6, do not discard it.',
        effects: { sideBag5PlusNoDiscard: true }
      },
      {
        id: 'kharkarus_konfederacy',
        name: 'Kharkarus Konfederacy',
        description: 'Start every Adventure with a free Revive token that only you can use. Going up a Level costs extra XP equal to the new Level x100.',
        effects: { selfReviveToken: true, levelXPExtraMultiplier: 100 }
      },
      {
        id: 'shintaro_core',
        name: 'Shintaro Core',
        description: 'Armor 5+. -1 Initiative. -1 on all Escape tests.',
        effects: { Armor: '5+', Initiative: -1, escapePenalty: 1 }
      },
      {
        id: 'liberation_army',
        name: 'Liberation Army',
        description: 'Once per Fight, take D3+1 Wounds, ignoring Defense and Armor, to add +D6 Damage to one of your Hits. Gain Keyword Fanatic. At the end of every Successful Adventure, gain 1 Health. At the end of any Failed Adventure, lose 2 Health permanently.',
        effects: { healthGainSuccessLossFailure: true }
      }
    ]
  }
};



// The Strike Team chooses a Trederran faction but does not take a Veteran upgrade.
for (const role of ['Specialist','Sergeant','Engineer','Legionnaire']) {
  HERO_CLASS_CARDS['Trederran - '+role] = {classCards:[], factions:HERO_CLASS_CARDS.TrederranVeteran.factions};
}

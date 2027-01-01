// Enemies transcribed from Nox's scans of the printed Enemy sheets.
//
// Top-level fields hold the normal side (or the brutal side when only that was
// scanned). stats.brutal also carries any field that changes on the brutal side;
// normalizeEnemyData applies it. "+N per Hero" values are totalled at spawn.
// eliteAbilities[i] is the result for a roll of i+1. "Peril" is the Peril Die.

import { epicEnemies } from './epicEnemies.js';
import { fortressEnemies } from './fortressEnemies.js';

export const officialEnemies = [
  ...epicEnemies,
  ...fortressEnemies,
  {
    name: "Ancient Horror",
    keywords: [
      "Void",
      "Ancient"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 2,
    move: "**",
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Terror (1) – Any Hero on the same Map Tile takes 1 Horror Hit at the start of their Activation.",
      "Smash – Ancient Horror To Hit rolls of 6 ignore a Hero's Defense.",
      "*Flailing Tentacles (3) – Rolls a 3 Combat Attack against every Hero within 3 spaces.",
      "**Eruption From Below – This Enemy does not Move normally. Instead, at the start of its Activation, roll a D6. On the roll of 4+ (or automatically if there are no Heroes within 3 spaces), it is immediately re-positioned as for an Ambush Attack (though it does NOT gain +2 Initiative)."
    ],
    eliteAbilities: [
      "Entangle – Any Hero wounded by an Ancient Horror may not move during their next Activation.",
      "Violent Eruption – When Ancient Horror is placed as an Ambush Attack (including Eruption From Below), all adjacent Heroes immediately take D6 Hits that do 2 Damage each.",
      "Writhing – +1 Defense and Tough (Immune to Critical Hits).",
      "Biting Suckers – Ancient Horror Combat Hits are now +2 Damage.",
      "Lashing Strike – Ancient Horrors are now Flailing Tentacles (5).",
      "Rumbling Ground – +2 Initiative and +5 Health."
    ],
    stats: {
      normal: {
        combat: "*",
        damage: 3,
        defense: 2,
        health: 18,
        xp: "10+5"
      },
      brutal: {
        combat: "*",
        damage: 5,
        defense: 3,
        health: 24,
        xp: "10+5",
        initiative: 3,
        abilities: [
          "Terror (2) – Any Hero on the same Map Tile takes 2 Horror Hits at the start of their Activation.",
          "Smash – Ancient Horror To Hit rolls of 6 ignore a Hero's Defense.",
          "*Flailing Tentacles (3) – Rolls a 3 Combat Attack against every Hero within 3 spaces.",
          "**Eruption From Below – This Enemy does not Move normally. Instead, at the start of its Activation, roll a D6. On the roll of 4+ (or automatically if there are no Heroes within 3 spaces), it is immediately re-positioned as for an Ambush Attack (though it does NOT gain +2 Initiative)."
        ],
        eliteAbilities: [
          "Entangle – Any Hero wounded by an Ancient Horror may not move during their next Activation.",
          "Violent Eruption – When Ancient Horror is placed as an Ambush Attack (including Eruption From Below), all adjacent Heroes immediately take D6 Hits that do 2 Damage each.",
          "Wriggling – +6 Health and Tough (Immune to Critical Hits).",
          "Biting Suckers – Ancient Horror Combat Hits are now +2 Damage.",
          "Lashing Strike – Ancient Horrors are now Flailing Tentacles (5).",
          "Nightmare of the Void – Any time a Hero on the same Map Tile as one or more Ancient Horrors wants to use Grit for any reason, they must spend 1 extra Grit to do so."
        ]
      }
    }
  },
  {
    name: "Ancient Spiders",
    keywords: [
      "Beast",
      "Void",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Small",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).",
      "Void Bite – Spider Melee To Hit rolls of 5+ do double Damage."
    ],
    eliteAbilities: [
      "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
      "Void Venom – Any Hero that takes one or more Wounds from Spider Combat Hits during the Turn gains a Void Venom marker.",
      "Thick Ichor – +2 Health",
      "Frosty Shells – Armor 5+",
      "Feeds on Technology – +1 Combat for every Tech Item and token the target has. +1 Initiative",
      "Deadly Venom – Spider Combat Hits are +2 Damage."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 0,
        health: 3,
        xp: "20"
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 0,
        health: 5,
        xp: "25",
        initiative: 7,
        eliteAbilities: [
          "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
          "Void Venom – Any Hero that takes one or more Wounds from Spider Combat Hits during the Turn gains a Void Venom marker.",
          "Acidic Ichor – Any Hero adjacent to a Spider when it is killed takes D3 Wounds, ignoring Defense.",
          "Frosty Shells – Armor 5+",
          "Feeds on Technology – +1 Combat for every Tech Item and token the target has. +1 Initiative",
          "Deadly Venom – Spider Combat Hits are +2 Damage."
        ]
      }
    }
  },
  {
    name: "Archive Guardian",
    keywords: [
      "Robot",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Extra Large",
    initiative: 2,
    move: 3,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
      "Archive Arsenal – Ranged Attack: At the end of its Move, makes a free Ranged Attack with each of the following: Particle Gatling Laser - Range 14, Shots 6, Damage 2 Targets every Hero in Range Fusion Blaster - Range 8, Shots 2, Damage 2D6 Targets 1 Random Hero",
      "Hardened Shell – Critical Hits only reduce the Guardian's Defense to 2 (instead of 0).",
      "Control Systems – Changes targets each turn but is -1 Shot with its Ranged Attacks for every full 15 Wounds it has on it."
    ],
    eliteAbilities: [
      "Advanced Archive Uplink – Ranged To Hit is now 3+.",
      "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of the Archive Guardian immediately takes D6 Corruption Hits.",
      "Self Repair (2) – Heals 2 Wounds at the start of each turn (or D6 Wounds if 5 or 6 Heroes).",
      "Ornate Construction – +15 Health, +2 Shots with the Particle Gatling Laser, and +1 Shot with the Fusion Blaster",
      "Plasma Shielding – The Archive Guardian now always count as having Cover 5+.",
      "Dark Stone Fusion Core – All Archive Guardian Attacks are now +2 Damage each."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: 4,
        health: "20 +10 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 6,
          damage: 2
        }
      },
      brutal: {
        combat: 4,
        damage: 6,
        defense: 4,
        health: "25 +15 per Hero",
        xp: "20+5",
        ranged: {
          toHit: "3+",
          shots: 8,
          damage: 3
        },
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
          "Archive Arsenal – Ranged Attack: At the end of its Move, makes a free Ranged Attack with each of the following: Particle Gatling Laser - Range 14, Shots 8, Damage 3 Targets every Hero in Range Fusion Blaster - Range 8, Shots 3, Damage 2 Peril Dice Targets 1 Random Hero",
          "Hardened Shell – Critical Hits only reduce the Guardian's Defense to 2 (instead of 0).",
          "Control Systems – Changes targets each turn but is -1 Shot with its Ranged Attacks for every full 15 Wounds it has on it."
        ],
        eliteAbilities: [
          "Eye of Eternity – Select a Random Hero at the start of each Turn. Until the end of the Turn, that Hero is -1 on their Defense rolls and their To Hit rolls (rolls of 6+ may still get Critical Hits).",
          "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of the Archive Guardian immediately takes D6 Corruption Hits.",
          "Self Repair (2) – Heals 2 Wounds at the start of each turn (or D6 Wounds if 5 or 6 Heroes).",
          "Archon Weaponry – Archive Guardian To Hit rolls of 6+ are now -1 Defense.",
          "Plasma Shielding – The Archive Guardian now always count as having Cover 5+.",
          "Ancient Core – All Archive Guardian Attacks are now +3 Damage each."
        ]
      }
    }
  },
  {
    name: "Archive Towers",
    keywords: [
      "Targa",
      "Hazard"
    ],
    world: "Targa Plateau",
    Size: "Large",
    initiative: 3,
    move: 0,
    escape: "1+",
    toHit: {
      melee: null,
      ranged: "4+"
    },
    abilities: [
      "Immobile – Archive Towers cannot be moved in any way.",
      "Archive Relay – While any Heroes are on the same Map Tile as Archive Towers, the Hold Back the Darkness roll needs to be 1 higher than normal. When Destroyed, roll a D6. On the roll of 4+, move the Darkness marker back 1 space on the Depth Track (ignore any special space moved onto).",
      "Lightning Blast – Ranged Attack: Range 8, Shots 2, Damage 2 Archive Tower Ranged Hits are +2 Damage for each other Archive Tower within 2 spaces of it."
    ],
    eliteAbilities: [
      "Ancient Technology – +4 Health",
      "Kre'ot Eye – Archive Tower Ranged To Hit is now 3+.",
      "Acquiring Knowledge – +2 Health. Whenever an Archive Tower does 1 or more Wounds to a Hero, place 1 Sanity marker here. When there are 3 Sanity here, remove them and add an Archive Marker to the Depth Track.",
      "Reinforced Data Cores – (Tough) Immune to Critical Hits",
      "Redundant Systems – +2 Health. When destroyed, only move the Darkness marker back a space on the D6 roll of 5+ instead.",
      "Chain Lightning – Lightning Blast is +1 Shot. For every successful Hit on the initial target, roll an extra 2 Shots against each other Hero within 2 spaces of the initial target (regardless of Range from the Archive Tower)."
    ],
    stats: {
      normal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 12,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 16,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 3
        },
        toHit: {
          melee: null,
          ranged: "3+"
        },
        abilities: [
          "Immobile – Archive Towers cannot be moved in any way.",
          "Archive Relay – While any Heroes are on the same Map Tile as Archive Towers, the Hold Back the Darkness roll needs to be 1 higher than normal. When Destroyed, roll a D6. On the roll of 4+, move the Darkness marker back 1 space on the Depth Track (ignore any special space moved onto).",
          "Lightning Blast – Ranged Attack: Range 8, Shots 3, Damage 3 Archive Tower Ranged Hits are +3 Damage for each other Archive Tower within 2 spaces of it."
        ],
        eliteAbilities: [
          "Ancient Architecture – +4 Health",
          "Dampening Shields – Until they Activate each Turn, Archive Towers gain Cover 5+ (ignore each Hit they would take on the D6 roll of 5+).",
          "Acquiring Knowledge – +2 Health. Whenever an Archive Tower does 1 or more Wounds to a Hero, place 1 Sanity marker here. When there are 3 Sanity here, remove them and add an Archive Marker to the Depth Track.",
          "Reinforced Data Cores – (Tough) Immune to Critical Hits",
          "Redundant Systems – +2 Health. When destroyed, only move the Darkness marker back a space on the D6 roll of 5+ instead.",
          "Chain Lightning – Lightning Blast is +1 Shot. For every successful Hit on the initial target, roll an extra 2 Shots against each other Hero within 2 spaces of the initial target (regardless of Range from the Archive Tower)."
        ]
      }
    }
  },
  {
    name: "Auto Turrets",
    keywords: [
      "Hazard",
      "Derelict Ship"
    ],
    world: "Derelict Ship",
    Size: "Large",
    initiative: 5,
    move: 0,
    escape: "1+",
    toHit: {
      melee: null,
      ranged: "4+"
    },
    abilities: [
      "Immobile – Auto Turrets cannot be moved in any way.",
      "Burst Cannons – Ranged Attack: Range 12, Shots 3, Damage 2. To Hit rolls of 6 do D6 Hits each.",
      "Explosive – When destroyed, every adjacent model takes D3 Wounds, ignoring Defense."
    ],
    eliteAbilities: [
      "Synth-Steel Construction – +8 Health",
      "Nano-Self Repair (2) – Heals 2 Wounds at the start of each turn.",
      "Advanced Targeting Matrix – Auto Turret Ranged To Hit is now 3+.",
      "Defense Shielding – Auto Turrets now have Armor 5+",
      "Alarm – The alarm set off by the defensive Auto Turrets activating has attracted attention. Draw a Threat card to add to the fight as an Ambush.",
      "Dark Stone Power Core – Burst Cannon Hits are now Damage 4 and when destroyed, every adjacent model takes D6 Wounds instead of D3."
    ],
    stats: {
      normal: {
        combat: null,
        damage: null,
        defense: 3,
        health: 12,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: null,
        damage: null,
        defense: 3,
        health: 16,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 4
        },
        initiative: 7,
        abilities: [
          "Immobile – Auto Turrets cannot be moved in any way.",
          "Burst Cannons – Ranged Attack: Range 12, Shots 3, Damage 4. To Hit rolls of 6 do D6 Hits each.",
          "Dark Stone Power Core – (Explosive) When destroyed, every adjacent model takes D6 Wounds, ignoring Defense.",
          "Defense Shielding – Auto Turrets now have Armor 5+ and are immune to Damage from Explosives."
        ],
        eliteAbilities: [
          "Synth-Steel Construction – +8 Health",
          "Nano-Self Repair (2) – Heals 2 Wounds at the start of each turn.",
          "Advanced Targeting Matrix – Auto Turret Ranged To Hit is now 3+.",
          "Laser Turrets – Burst Cannons are now +1 Shot and ignore Armor.",
          "Alarm – The alarm set off by the defensive Auto Turrets activating has attracted attention. Draw a Threat card to add to the fight as an Ambush.",
          "Multi-Targeting – Each Auto Turret will now select and fire its Burst Cannons at two different targets each turn."
        ]
      }
    }
  },
  {
    name: "B.E.A.C.O.N. Drones",
    keywords: [
      "Robot",
      "Derelict Ship"
    ],
    world: "Derelict Ship",
    Size: "Large",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Navigators of Darkness – BEACON Drone To Hit rolls of 6 cause Horror Hits instead of normal Hits (Damage amount remains the same).",
      "Energy Shielding – Immune to Critical Hits unless adjacent to attacker.",
      "Warp Pulse – At the end of its Move, all adjacent Heroes take 1 Hit for each Sanity Damage they currently have.",
      "Feedback Quake – When destroyed, all Heroes in the Derelict Ship OtherWorld immediately take D6 Hits that do 2 Damage each."
    ],
    eliteAbilities: [
      "Repair Diagnostic – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
      "Void Navigators – BEACON Drones gain Keyword Void and Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
      "Maintenance Claw – +2 Combat",
      "Targeting Grid – Melee To Hit is now 3+",
      "Deteriorating Memory – +4 Health and re-targets each turn.",
      "Warp Explosion – When destroyed, all Heroes on the same Map Tile take D6 Corruption Hits (if adjacent, 2D6 Corruption Hits instead)."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 18,
        xp: "10+5"
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 3,
        health: 24,
        xp: "10+5",
        initiative: 4,
        toHit: {
          melee: "3+",
          ranged: null
        },
        abilities: [
          "Navigators of Darkness – BEACON Drone To Hit rolls of 6 cause Horror Hits instead of normal Hits (Damage amount remains the same).",
          "Energy Shielding – Immune to Critical Hits unless adjacent to attacker.",
          "Warp Pulse – At the end of its Move, all adjacent Heroes take 1 Hit for each Sanity Damage they currently have.",
          "Electro-Feedback Quake – When destroyed, all Heroes in the Derelict Ship OtherWorld immediately take 2D6 Hits that do 2 Damage each."
        ],
        eliteAbilities: [
          "Repair Diagnostic – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
          "Void Navigators – BEACON Drones gain Keyword Void and Terror (2) - A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
          "Message From the Other Side – Heroes that are currently at less than half Sanity, and on the same Map Tile as one or more BEACON Drones, are -1 on all of their To Hit rolls (6+ are still Criticial Hits).",
          "Deteriorating Memory – +6 Health and re-targets each turn.",
          "Deteriorating Memory – +6 Health and re-targets each turn.",
          "Warp Explosion – When destroyed, all Heroes on the same Map Tile take D6 Corruption Hits (if adjacent, 2D6 Corruption Hits instead)."
        ]
      }
    }
  },
  {
    name: "Bandits",
    keywords: [
      "Outlaw"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Shootout",
      "Bandit Pistols – Ranged Attack: Range 6, Shots 3, Damage 2",
      "Hail of Bullets – Bandit Ranged To Hit rolls of 6 cause 3 Hits each."
    ],
    eliteAbilities: [
      "Rustlers – +5 Health",
      "Heavy Dusters – +1 Defense and +2 Health",
      "Thieves – +2 Initiative. Also, any Hero that takes one or more wounds from an adjacent Bandit must lose 1 Dark Stone or $100.",
      "Dark Stone Sights – Bandits are +2 Shots with their Ranged Attack",
      "Cutthroats – All Bandit Attacks are now Damage +1",
      "Gunfighters – Range To Hit is now 4+"
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 3,
        health: 3,
        xp: "15",
        ranged: {
          toHit: "5+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 3,
        health: 8,
        xp: "30",
        ranged: {
          toHit: "4+",
          shots: 5,
          damage: 3
        },
        initiative: 6,
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Shootout",
          "Bandit Pistols – Ranged Attack: Range 6, Shots 5, Damage 3",
          "Hail of Bullets – Bandit Ranged To Hit rolls of 6 cause 3 Hits each."
        ],
        eliteAbilities: [
          "Trigger Happy – Bandit Ranged To Hit rolls of 6 now cause 5 Hits each (instead of only 3).",
          "Heavy Dusters – +1 Defense and +2 Health",
          "Thieves – +2 Initiative. Also, any Hero that takes one or more wounds from an adjacent Bandit must lose 1 Dark Stone or $100.",
          "\"You'll Never Take me Alive!\" – While Wounded, a Bandit gains +2 Shots.",
          "Cutthroats – All Bandit Attacks are now Damage +1",
          "Ruthless Gunfighters – Range To Hit is now 3+"
        ]
      }
    }
  },
  {
    name: "Black Fang Tribe",
    keywords: [
      "Tribal",
      "Fanatic",
      "Black Fang"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "5+",
      ranged: null
    },
    abilities: [
      "Crazed from Dark Stone – Comes into play with a pool of Peril Die+2 Dark Stone for the group. Any time a Black Fang Enemy rolls one or more 6s on their To Hit rolls, discard 1 Dark Stone marker from the pool and the target automatically takes an extra D6 Combat Hits from that Enemy.",
      "Endurance (2) – This Enemy cannot take more than 2 Wounds from any single Hit (extra Damage is wasted).",
      "Wild Attack – When Attacking, makes a full Combat Attack against each adjacent Hero."
    ],
    eliteAbilities: [
      "Pillage – Any Hero that takes one or more Wounds during the Black Fang Tribe's Activation must roll a D6. On the roll of 1 or 2, that Hero must also lose 1 Dark Stone that is stolen and placed into the Dark Stone pool of the Black Fang Tribe.",
      "Void-Heightened Senses – +1 Defense and Melee To Hit 4+.",
      "Blood Hunt – Black Fang Tribe Combat Hits are +2 Damage",
      "Enraged – Any time a Black Fang Tribe model would be killed, roll a D6. On the roll of 4, 5, or 6, remove a Dark Stone from the pool to prevent that damage instead (if a 6 was rolled, he also Heals D6 Wounds).",
      "Dark Stone Madness – +4 Health and +2 Combat. This may be upgraded multiple times.",
      "Dark Stone Madness – +4 Health and +2 Combat. This may be upgraded multiple times."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 2,
        health: 6,
        xp: "40"
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 2,
        health: 10,
        xp: "55",
        initiative: 7,
        abilities: [
          "Crazed from Dark Stone – Comes into play with a pool of 2 Peril Dice Dark Stone for the group. Any time a Black Fang Enemy rolls one or more 6s on their To Hit rolls, discard 1 Dark Stone marker from the pool and the target automatically takes an extra D6 Combat Hits from that Enemy.",
          "Endurance (2) – This Enemy cannot take more than 2 Wounds from any single Hit (extra Damage is wasted).",
          "Wild Attack – When Attacking, makes a full Combat Attack against each adjacent Hero."
        ],
        eliteAbilities: [
          "Pillage – Any Hero that takes one or more Wounds during the Black Fang Tribe's Activation must roll a D6. On the roll of 1 or 2, that Hero must also lose 1 Dark Stone that is stolen and placed into the Dark Stone pool of the Black Fang Tribe.",
          "Void-Heightened Senses – +1 Defense and Melee To Hit 4+.",
          "Blood Massacre – Black Fang Tribe Combat Hits are +3 Damage",
          "Enraged – Any time a Black Fang Tribe model would be killed, roll a D6. On the roll of 4, 5, or 6, remove a Dark Stone from the pool to prevent that damage instead (if a 6 was rolled, he also Heals D6 Wounds).",
          "Dark Stone Madness – +4 Health and +2 Combat. This may be upgraded multiple times.",
          "Dark Stone Madness – +4 Health and +2 Combat. This may be upgraded multiple times."
        ]
      }
    }
  },
  {
    name: "BogBats",
    keywords: [
      "Demon",
      "Void"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: 12,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Flight – BogBats move through other models and change targets each turn.",
      "Nightmarish – For every Hit done by a BogBat, the Hero also takes 1 Horror Hit.",
      "Bog Venom – A hero that takes 1 or more Wounds from a BogBat Combat Hit also gains a Poison marker"
    ],
    eliteAbilities: [
      "Tenacious – BogBats are now Escape 5+.",
      "Shrieking – BogBats Nightmarish Horror Hits now do 2 Damage each",
      "Shadow Wings – + 2 Defense.",
      "Barbed Tail – +1 Combat.",
      "Armored Scales – +2 Health.",
      "Razor Wings – BogBats Combat Hits now do 3 Damage each."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 1,
        defense: 2,
        health: 1,
        xp: "20"
      },
      brutal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 2,
        xp: "30",
        initiative: 7,
        abilities: [
          "Flight – BogBats move through other models and change targets each turn.",
          "Nightmarish – For every Hit done by a BogBat, the Hero also takes 1 Horror Hit.",
          "Shrieking – BogBat Horror Hits do 2 Sanity Damage each.",
          "Bog Venom – A hero that takes 1 or more Wounds from a BogBat Combat Hit also gains a Poison marker"
        ],
        eliteAbilities: [
          "Tenacious – BogBats are now Escape 5+.",
          "Barbed Tail – +1 Combat.",
          "Shadow Wings – +2 Defense.",
          "Void Infection – Any Hero that takes 1 or more Wounds from a BogBat also takes 1 Corruption Hit.",
          "Dark Stone Theft – Any Hero that takes 1 or more Wounds from a BogBat must also discard a Dark Stone on the D6 roll of 1 or 2.",
          "Fluttering Swarm (Tough) – BogBats are Immune to Critical Hits."
        ]
      }
    }
  },
  {
    name: "Captain Burns",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistol – Ranged Attack: Range 8, Shots 4, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
      "\"Give 'em Hell Boys!\" – All Scafford models (including himself) gain +2 Shots while using their Firefight ability.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Hardened Veteran of the War – +6 Health and +2 Combat",
      "Iron Will – +1 Defense",
      "Dark Stone Greed – Captain Burns' Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Leading from the Front – +3 Health and Melee To Hit 3+",
      "Burns' Charge – While there are any other Scafford models on the board, Captain Burns gains Endurance (2) (may not take more than 2 Wounds per Hit. Extra Damage is wasted)."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 12,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 4,
          damage: 2
        }
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 3,
        health: 28,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 4,
          damage: 3
        },
        initiative: 5,
        toHit: {
          melee: "3+",
          ranged: "4+"
        },
        abilities: [
          "Assault",
          "Scafford Pistol – Ranged Attack: Range 8, Shots 4, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout even though he now has Assault).",
          "\"Give 'em Hell Boys!\" – All Scafford models (including himself) gain +2 Shots while using their Firefight ability.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Hardened Veteran of the War – +8 Health and +2 Combat",
          "Iron Will – +1 Defense",
          "Dark Stone Greed – Captain Burns' Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
          "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
          "Rebel Bite – Captain Burns' Melee To Hit rolls of 6+ cause a Bleeding marker (-3 Health, Use 1 Grit to discard) in addition to the normal Damage, if not defended against.",
          "Burns' Charge – While there are any other Scafford models on the board, Captain Burns gains Endurance (2) (may not take more than 2 Wounds per Hit. Extra Damage is wasted)."
        ]
      }
    }
  },
  {
    name: "Carnivorous Plants",
    keywords: [
      "Plant",
      "Hazard"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: null,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Immobile – Carnivorous Plants cannot be moved in any way.",
      "Snapping – Makes its full Combat Attack against every Hero within 2 spaces. Heroes may assign their Combat Hits to this Enemy from up to 2 spaces away.",
      "Tendril Vines – At the start of this Enemy Group's Activation, every Hero on the same or an adjacent Map Tile as one or more Carnivorous Plants must pass a Strength 5+ test or be pulled D6+2 spaces along the shortest path toward the nearest Carnivorous Plant, moving through other models along the way. A Hero moved in this way must make an Escape test to move during their next Activation."
    ],
    eliteAbilities: [
      "Razor Thorns – Carnivorous Plant Combat Hits are +2 Damage.",
      "Dissolving Drool – Carnivorous Plant Combat Hits are +1 Damage and ignore Armor.",
      "Creeper Vines – +5 Health",
      "Savage Snapping – +2 Combat",
      "Sealing Sap – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
      "Spitting Acid – At the start of their Activation (after Tendril Vines takes effect), each Carnivorous Plant makes a free Ranged Attack at a Random Hero using: Range 12, Shots 1, Damage - Bleeding Marker"
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 2,
        health: 10,
        xp: "0+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 2,
        health: 15,
        xp: "0+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        },
        eliteAbilities: [
          "Razor Thorns – Carnivorous Plant Combat Hits are +2 Damage.",
          "Dissolving Drool – Carnivorous Plant Combat Hits are +1 Damage and ignore Armor.",
          "Crawling Vines – Loses Immobile and gains Move 2",
          "Entangling Tendrils – Any Hero pulled by the Tendril Vines is -1 Defense until the end of the Turn.",
          "Sealing Sap – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
          "Spitting Acid – At the start of their Activation (after Tendril Vines takes effect), each Carnivorous Plant makes a free Ranged Attack at a Random Hero using: Range 12, Shots 2, Damage - Bleeding Marker"
        ]
      }
    }
  },
  {
    name: "Centurions",
    keywords: [
      "Robot",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Medium",
    initiative: 3,
    move: 4,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Relentless Advance – For Set Up, place in every space (not checkerboard). Only moves the shortest distance to reach its target. A Centurion is +1 Combat while adjacent to at least one other Robot Enemy.",
      "Power Swords – Centurion Melee To Hit rolls of 6+ ignore Defense and Armor.",
      "Blast Shields – Armor 5+ At the end of a Hero's Attack (if adjacent), for each Wound prevented by this Armor, the Hero both takes 1 Wound, ignoring Defense, and is thrown back 1 space directly away from a Random adjacent Centurion (moving through other models)."
    ],
    eliteAbilities: [
      "Ornate Craftsmanship – +2 Health and Tough (Immune to Critical Hits).",
      "Dark Stone Explosion – When destroyed, every Hero within 2 spaces takes D3 Corruption Hits, as well as 2 Hits that do 2 Damage each.",
      "Shield Wall – +3 Health. While adjacent to at least one other Robot Enemy, a Centurion is Armor 4+.",
      "Breach Protocol – +2 Combat and +1 Initiative",
      "Energized Shields – A Hero now takes 2 Wounds each for Blast Shield Armor saves.",
      "Plasma Swords – Centurion Combat Hits are +2 Damage and always ignore Armor."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 4,
        defense: 3,
        health: 4,
        xp: "25"
      },
      brutal: {
        combat: 2,
        damage: 6,
        defense: 3,
        health: 6,
        xp: "35",
        initiative: 4,
        eliteAbilities: [
          "Ornate Craftsmanship – +2 Health and Tough (Immune to Critical Hits).",
          "Dark Stone Explosion – When destroyed, every Hero within 2 spaces takes D3 Corruption Hits, as well as 2 Hits that do 2 Damage each.",
          "Shield Wall – +3 Health. While adjacent to at least one other Robot Enemy, a Centurion is Armor 4+.",
          "Archive Defenders – +2 Combat and +2 Health",
          "Energized Shields – A Hero now takes 2 Wounds each for Blast Shield Armor saves.",
          "Plasma Swords – Centurion Combat Hits are +2 Damage and always ignore Armor."
        ]
      }
    }
  },
  {
    name: "Children of the Mountain",
    keywords: [
      "Undead",
      "Tribal",
      "Mummy"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 2,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (1) – Any Hero starting their Activation adjacent takes 1 Horror Hit.",
      "Grave Goods – When this Enemy Group enters play, draw a Grave Goods card for them.",
      "Lunge – This Enemy gains +2 Move if it allows it to reach its target.",
      "Ceremonial Weapons – This Enemy's Melee To Hit rolls of 6+ do +2 Damage.",
      "Curse of the Mountain – At the start of each turn, every Hero on the same Map Tile as one or more Children of the Mountain takes 1 Corruption Hit."
    ],
    eliteAbilities: [
      "Dessicated Husks – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
      "Bound Limbs – -2 Combat and reduced to Escape 3+, but now have Fear (3) instead.",
      "Ancient Hate – +3 Combat and gain Keyword Ancient.",
      "Leap – +3 Move and moves through other models.",
      "Twisted Scream – +1 Damage and Children of the Mountain Horror Hits cause 2 Sanity Damage each.",
      "Mummy Juice – +2 Health. For each Critical Hit assigned to a Children of the Mountain, the Hero takes 1 Corruption Hit."
    ],
    stats: {
      normal: {
        combat: 5,
        damage: 2,
        defense: 4,
        health: 5,
        xp: "15+5"
      },
      brutal: {
        keywords: ["Undead", "Tribal", "Mummy", "Ancient"],
        combat: 8,
        damage: 3,
        defense: 4,
        health: 8,
        xp: "20+5",
        abilities: [
          "Fear (2) – Any Hero starting their Activation adjacent takes 2 Horror Hit.",
          "Grave Goods – When this Enemy Group enters play, draw a Grave Goods card for them.",
          "Lunge – This Enemy gains +2 Move if it allows it to reach its target.",
          "Ceremonial Weapons – This Enemy's Melee To Hit rolls of 6+ do +2 Damage.",
          "Curse of the Mountain – At the start of each turn, every Hero on the same Map Tile as one or more Children of the Mountain takes 1 Corruption Hit."
        ],
        eliteAbilities: [
          "Dessicated Husks – Regeneration (2) - Heals 2 Wounds at the start of each turn.",
          "Bound Limbs – -2 Combat and reduced to Escape 3+, but now have Fear (3) instead, as well as Terror (1) - Any Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
          "Devastating Curse – Whenever a Hero kills a Children of the Mountain model, they take D6 Corruption Hits.",
          "Leap – +3 Move and moves through other models.",
          "Twisted Scream – +1 Damage and Children of the Mountain Horror Hits cause 2 Sanity Damage each.",
          "Mummy Juice – +2 Health. For each Critical Hit assigned to a Children of the Mountain, the Hero takes 1 Corruption Hit."
        ]
      }
    }
  },
  {
    name: "Coffin Breakers",
    keywords: [
      "Undead",
      "Outlaw"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent takes 2 Horror Hits.",
      "Grave Shovels – Coffin Breaker Hits ignore Armor and Heroes may not Re-roll Defense rolls.",
      "Coffin Shields – Immune to Critical Hits from Ranged Attacks, and has a Cover 4+ save against Explosives.",
      "Unearthed – At the start of each turn, roll a D6 for this Enemy Group's behavior until the end of the turn: 1) Dead Rage - +3 Combat 2-3) Skirmish - Re-targets and Moves through other models. Melee To Hit 3+. 4-5) Shield Wall - While adjacent to another Coffin Breaker, gains Cover 4+. 6) Coffin Smash - Coffin Breaker To Hit rolls of 6+ ignore Defense."
    ],
    eliteAbilities: [
      "Broken Boards – Coffin Breakers now take 1 less Wound from every Hit they take. +2 Health",
      "Bleached Bones – +1 Combat. Coffin Breakers will always try to end their move next to as many other Coffin Breakers as possible when moving to attack their target Hero.",
      "Unrelenting Hate – Coffin Breaker Combat Hits are +1 Damage for each Hero adjacent to them.",
      "Rusty Shovels – Heroes are -1 to their Defense rolls against Coffin Breaker Combat Hits.",
      "Glowing Eyes – Coffin Breaker Horror Hits do 2 Sanity Damage each.",
      "Shallow Graves – Coffin Breakers now roll twice on their Unearthed chart each turn, gaining both abilities (Re-rolling duplicates)."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: 5,
        health: 2,
        xp: "25"
      },
      brutal: {
        combat: 4,
        damage: 6,
        defense: 5,
        health: 5,
        xp: "40",
        initiative: 5,
        abilities: [
          "Fear (3) – A Hero starting their Activation adjacent takes 3 Horror Hits.",
          "Grave Shovels – Coffin Breaker Hits ignore Armor and Heroes may not Re-roll Defense rolls.",
          "Coffin Shields – Immune to Critical Hits from Ranged Attacks, and has a Cover 4+ save against Explosives.",
          "Unearthed – At the start of each turn, roll twice on the following chart for this Group's behavior (gaining both, Re-roll duplicates) until end of turn: 1) Dead Rage - +3 Combat 2-3) Skirmish - Re-targets and Moves through other models. Melee To Hit 3+. 4-5) Shield Wall - While adjacent to another Coffin Breaker, gains Cover 4+. 6) Coffin Smash - Coffin Breaker To Hit rolls of 6+ ignore Defense."
        ],
        eliteAbilities: [
          "Broken Boards – Coffin Breakers now take 1 less Wound from every Hit they take. +2 Health",
          "Bleached Bones – +1 Combat. Coffin Breakers will always try to end their move next to as many other Coffin Breakers as possible when moving to attack their target Hero.",
          "Unrelenting Hate – Coffin Breaker Combat Hits are +1 Damage for each Hero adjacent to them.",
          "Rusty Shovels – Heroes are -1 to their Defense rolls against Coffin Breaker Combat Hits.",
          "Glowing Eyes – Coffin Breaker Horror Hits do 2 Sanity Damage each.",
          "Empty Graves to Fill – At the end of the Coffin Breakers' Move, every Hero takes 2 Wounds, ignoring Defense, for each Coffin Breaker adjacent to them."
        ]
      }
    }
  },
  {
    name: "Colonel Scafford",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 7,
    move: 10,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "3+"
    },
    abilities: [
      "Shootout",
      "The Colonel's Pistols – Ranged Attack: Range 8, Shots 4, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
      "Southern Grit – Has 2 Grit markers (or 3 if there 5 or 6 Heroes). Whenever any Scafford Enemy takes 3 or more Wounds from a Single Hit, discard one Grit to give that model Armor 4+ against the Wounds from that Hit. These Grit Re-fill at the start of each turn.",
      "Scafford Leader – All other Scafford Enemies gain +2 Initiative and +1 Shot/Combat for their Attacks.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "\"You'll Never Take Me Alive!\" – Colonel Scafford has 1 Revive Token - When killed, he is instantly healed back to 10 Health.",
      "Ruthless Leader – Heroes may not target Colonel Scafford with a Ranged Attack if there is another Scafford model closer.",
      "Dark Stone Horde – Colonel Scafford's Attacks are +1 Damage for each Dark Stone shard or Item the target is carrying (max +3). At the end of the Fight, all Heroes gain D6 Dark Stone.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Mutant Spite – Gains +3 Health for each Hero with no Mutations.",
      "\"The South Will Rise Again!\" – All Enemies gain Regeneration (2)."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 3,
        health: "15 +3 per Hero",
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: 4,
          damage: 2
        }
      },
      brutal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: "20 +5 per Hero",
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: 6,
          damage: 3
        },
        initiative: 8,
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        abilities: [
          "Shootout",
          "The Colonel's Pistols – Ranged Attack: Range 8, Shots 6, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
          "Mutant Grit – Has 3 Grit markers (or 4 if there 5 or 6 Heroes). Whenever any Scafford Enemy takes 3 or more Wounds from a Single Hit, discard one Grit to give that model Armor 3+ against the Wounds from that Hit. These Grit Re-fill at the start of each turn.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Scafford Leader – All other Scafford Enemies gain +2 Initiative and +1 Shot/Combat for their Attacks.",
          "Tough – Immune to Critical Hits."
        ]
      }
    }
  },
  {
    name: "Conquistadors",
    keywords: [
      "Rival",
      "Spanish",
      "Conquistador"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 3,
    move: 4,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Rival Specialties",
      "Spanish Gear – Armor 4+ Conquistador Enemy To Hit rolls of 6+ do +2 Damage and are -1 Defense.",
      "Fiendish Ambition – The first time that a 1 is rolled by a Conquistador Enemy each Attack (either for To Hit or Damage), Re-roll that die, adding +2 to the result.",
      "Ruthless Conquest – For each wounding Combat Hit a Conquistador Enemy does to a Hero, that Hero loses $25 and the Enemy Heals 1 Wound. When this Enemy is killed, the Hero gains $200."
    ],
    eliteAbilities: [
      "No Quarter – +2 Combat",
      "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
      "Toledo Steel – Unmodified Hero Defense rolls of 1 add +3 Damage to that Hit, even if then Re-rolled.",
      "Dueling Tactics – Heroes adjacent to one or more Conquistador Enemies are -1 on their To Hit rolls (natural 6+ may still count as a Critical Hit).",
      "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
      "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "D6",
        defense: 4,
        health: 10,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 4,
        damage: "Peril",
        defense: 4,
        health: 15,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        },
        initiative: 4,
        eliteAbilities: [
          "Veterans of Distant Wars – Combat Damage is now 2 Peril Dice",
          "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
          "Toledo Steel – Unmodified Hero Defense rolls of 1 add +3 Damage to that Hit, even if then Re-rolled.",
          "Dueling Tactics – Heroes adjacent to one or more Conquistador Enemies are -1 on their To Hit rolls (natural 6+ may still count as a Critical Hit).",
          "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
          "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
        ]
      }
    }
  },
  {
    name: "Corpse Pile",
    keywords: [
      "Undead"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 0,
    move: 0,
    escape: "1+",
    toHit: {
      melee: null,
      ranged: null
    },
    abilities: [
      "Immobile – Corpse Piles cannot be moved in any way.",
      "Fear (1) – A Hero starting their Activation adjacent automatically takes 1 Horror Hit.",
      "Spawner – At the end of each Fight Round, roll a D6 for each Corpse Pile. On the roll of 4+, place 1 new Hungry Dead adjacent to it. If there are no empty spaces adjacent, instead every Hero adjacent to the Corpse Pile takes 1 Hit (Damage 3)."
    ],
    eliteAbilities: [
      "Heaping Pile – +4 Health",
      "Unholy Stench – Fear (1) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Bloated Remains – +1 Defense",
      "Squirming Pile – Corpse Piles now spawn a new Hungry Dead on the roll of 3+.",
      "Freshly Stacked – Corpse Piles now roll twice each turn to spawn a Hungry Dead."
    ],
    stats: {
      normal: {
        combat: 0,
        damage: 0,
        defense: 2,
        health: 6,
        xp: "10+5"
      },
      brutal: {
        combat: 0,
        damage: 0,
        defense: 3,
        health: 10,
        xp: "15+5",
        abilities: [
          "Immobile – Corpse Piles cannot be moved in any way.",
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hit.",
          "Spawner – At the end of each Fight Round, roll a D6 for each Corpse Pile. On the roll of 4+, place 1 new Hungry Dead adjacent to it. If there are no empty spaces adjacent, instead every Hero adjacent to the Corpse Pile takes 1 Hit (Damage 3)."
        ],
        eliteAbilities: [
          "Heaping Pile – +4 Health",
          "Unholy Stench – Fear (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Bloated Remains – +1 Defense",
          "Squirming Pile – Corpse Piles now spawn a new Hungry Dead on the roll of 3+.",
          "Freshly Stacked – Corpse Piles now roll twice each turn to spawn a Hungry Dead."
        ]
      }
    }
  },
  {
    name: "Crab Spiders",
    keywords: [
      "Beast",
      "Void",
      "Pharrox"
    ],
    world: "Pharrox",
    Size: "Small",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).",
      "Deep Sea Exoskeleton – Armor 4+"
    ],
    eliteAbilities: [
      "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
      "Mending Limbs – Regeneration (2) - Heals 2 Wounds at the start of each Turn.",
      "Thick Ichor – +2 Health.",
      "Extremophiles – +1 Defense and immune to all Damage and effects of Spells and Explosives.",
      "Vicious Bite – Now Melee To Hit 3+.",
      "Serrated Jaws – Spider Melee To Hit rolls of 6+ ignore Defense."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 0,
        health: 3,
        xp: "15"
      },
      brutal: {
        combat: 2,
        damage: 4,
        defense: 0,
        health: 5,
        xp: "20",
        initiative: 7,
        eliteAbilities: [
          "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
          "Mending Limbs – Regeneration (2) - Heals 2 Wounds at the start of each Turn.",
          "Rapid Chomping – +2 Combat",
          "Extremophiles – +1 Defense and immune to all Damage and effects of Spells and Explosives.",
          "Vicious Bite – Now Melee To Hit 3+.",
          "Serrated Jaws – Spider Melee To Hit rolls of 6+ ignore Defense."
        ]
      }
    }
  },
  {
    name: "Creeping Shadows",
    keywords: [
      "Darkness",
      "Demon",
      "Hazard"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 7,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Flowing Shape – Moves through and may be moved through by other models, and may occupy the same space as other models (limit 1 Creeping Shadow per space). Always moves the shortest distance to try and get into the same space as its target. A Creeping Shadow uses its full Combat against every Hero in the same and adjacent spaces to it. When Ambushing, appears in the same space as its target.",
      "Dark Whisper – Each Creeping Shadow To Hit roll of 6+ also triggers Voices in the Dark for the Hero (D6 Horror Hits), in addition to the normal Combat Hit (even within the Lantern's light).",
      "*Living Darkness – A Creeping Shadow's Defense is equal to the number of spaces it is from the Light Source. If the Mission makes the Map Tile Well Lit, use Defense 2.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Savage Darkness – +2 Combat",
      "Clawing Fingers – Melee To Hit is now 3+.",
      "Swirling Black Form – +4 Health",
      "Abyssal Dread – Heroes on the same Map Tile as a Creeping Shadow may not use Ability Tokens. Heroes in the same or adjacent space as a Creeping Shadow may not use Grit.",
      "Ethereal – Endurance (3) (May not take more than 3 Wounds per Hit).",
      "The Power of Evil – While one or more Creeping Shadows are on the board, the Light Source only covers the Map Tile the Lantern is on (rather than the same and adjacent Map Tiles). Also, Creeping Shadows' Damage counts as 6 (instead of D6) on any turn in which the Hold Back the Darkness roll is failed."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "D6",
        defense: "*",
        health: 6,
        xp: "25"
      },
      brutal: {
        combat: 4,
        damage: "D6",
        defense: "*",
        health: 10,
        xp: "40",
        initiative: 9,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Terrifying Knowledge – Creeping Shadow Horror Hits now do 2 Sanity Damage each.",
          "Suffocating Dark – Creeping Shadow Attacks ignore Armor and Cover.",
          "Nightmare Form – +5 Health",
          "Abyssal Dread – Heroes on the same Map Tile as a Creeping Shadow may not use Ability Tokens. Heroes in the same or adjacent space as a Creeping Shadow may not use Grit.",
          "Ethereal – Endurance (3) (May not take more than 3 Wounds per Hit).",
          "The Power of Evil – While one or more Creeping Shadows are on the board, the Light Source only covers the Map Tile the Lantern is on (rather than the same and adjacent Map Tiles). Also, Creeping Shadows' Damage counts as 6 (instead of D6) on any turn in which the Hold Back the Darkness roll is failed."
        ]
      }
    }
  },
  {
    name: "Croxin Beast",
    keywords: [
      "Beast",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Extra Large",
    initiative: 4,
    move: 6,
    escape: "Number of Heroes or higher",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
      "Smash – Croxin Beast Melee To Hit rolls of 6+ ignore Defense.",
      "Spiked Tail – After its normal Attack, makes an extra 1 Combat Tail Attack at a Random Hero within 3 spaces, using the D8 To Hit.",
      "Tenacious (3) – Every consecutive normal Attack this Enemy makes on the same Target gains an additional +3 Combat.",
      "Endurance (3) – May not take more than 3 Wounds from any single Hit (extra Damage is wasted).",
      "Tough – Immune to Critical Hits",
      "*The Croxin Beast gains +10 Health and +1 Initiative, for each Elite ability it has."
    ],
    eliteAbilities: [
      "Horrible Breath – Heroes adjacent to the Croxin Beast may not use or Recover Grit or Ambition.",
      "Crushing Bite – Any Hero that takes 3 or more Hits from the Croxin Beast during its normal Attack (even if Defended) also gains a Bleeding marker.",
      "Massive Claws – +2 Combat",
      "Thick Scales – The Croxin Beast is now Endurance (2) instead.",
      "Bone Plating – The Croxin Beast is now Defense 3.",
      "Blood Frenzy – The Croxin Beast moves through other models and all of its Attacks are +1 Damage for each Hero on its Map Tile."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 2,
        health: "20 +5 per Hero",
        xp: "5+5"
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 3,
        health: "40 +5 per Hero",
        xp: "10+5",
        initiative: 5,
        abilities: [
          "Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
          "Smash – Croxin Beast Melee To Hit rolls of 6+ ignore Defense.",
          "Spiked Tail – After its normal Attack, makes an extra 2 Combat Tail Attack at a Random Hero within 3 spaces, using the D8 To Hit.",
          "Tenacious (3) – Every consecutive normal Attack this Enemy makes on the same Target gains an additional +3 Combat.",
          "Endurance (3) – May not take more than 3 Wounds from any single Hit (extra Damage is wasted).",
          "Tough – Immune to Critical Hits",
          "*The Croxin Beast gains +10 Health and +1 Initiative, for each Elite ability it has."
        ],
        eliteAbilities: [
          "Horrible Breath – Heroes adjacent to the Croxin Beast may not use or Recover Grit or Ambition.",
          "Crushing Bite – Any Hero that takes 3 or more Hits from the Croxin Beast during its normal Attack (even if Defended) also gains a Bleeding marker.",
          "Single Minded Hunger – +1 Combat and increased to Tenacious (5)",
          "Thick Scales – The Croxin Beast is now Endurance (2) instead.",
          "Cold Dead Eyes – Once per Attack, the Croxin Beast may Re-roll all of its To Hit rolls of 1.",
          "Blood Frenzy – The Croxin Beast moves through other models and all of its Attacks are +1 Damage for each Hero on its Map Tile."
        ]
      }
    }
  },
  {
    name: "Custodians of Targa",
    keywords: [
      "Robot",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Large",
    initiative: 4,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: "3+"
    },
    abilities: [
      "Assault",
      "Electro-shock – At the start of this Enemy's Activation, every adjacent Hero takes 3 Hits.",
      "Defense Laser – Ranged Attack: Range 8, Shots 2, Damage 3",
      "Repair (2) – At the start of this Enemy's Activation, if there are no adjacent Heroes, Heals 2 Wounds from itself and all adjacent Targa Pylon and Robot Enemies.",
      "Repair Protocol – When selecting a target, include any damaged Targa Pylons (will move to get adjacent for Repair, but targets a Random Hero with Defense Laser)."
    ],
    eliteAbilities: [
      "Ornate Craftsmanship – +4 Health",
      "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of a Custodian of Targa immediately takes D6 Corruption Hits.",
      "Enhanced Repair – The Repair (2) ability now Heals even if there are Heroes adjacent to the Custodian.",
      "Power Spark – Electro-Shock now causes D6 Hits that do 2 Damage each.",
      "Plasma Shields – Custodians of Targa are immune to Critical Hits",
      "Multi-Laser – The Defense Laser is +2 Shots."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 1,
        defense: 3,
        health: 8,
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 3
        }
      },
      brutal: {
        combat: 4,
        damage: 2,
        defense: 3,
        health: 12,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 4
        },
        initiative: 5,
        abilities: [
          "Assault",
          "Power-shock – At the start of this Enemy's Activation, every adjacent Hero takes D6 Hits. that do 2 Damage each.",
          "Defense Laser – Ranged Attack: Range 8, Shots 2, Damage 4",
          "Repair (2) – At the start of this Enemy's Activation, if there are no adjacent Heroes, Heals 2 Wounds from itself and all adjacent Targa Pylon and Robot Enemies.",
          "Repair Protocol – When selecting a target, include any damaged Targa Pylons (will move to get adjacent for Repair, but targets a Random Hero with Defense Laser)."
        ],
        eliteAbilities: [
          "Plasma Tools – Custodians of Targa Combat Hits are +2 Damage",
          "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of a Custodian of Targa immediately takes D6 Corruption Hits.",
          "Enhanced Repair – The Repair (2) ability now Heals even if there are Heroes adjacent to the Custodian.",
          "Target Lock – Defense Laser To Hit rolls of 6+ now do double Damage.",
          "Plasma Shields – Custodians of Targa are immune to Critical Hits",
          "Multi-Laser – The Defense Laser is +2 Shots."
        ]
      }
    }
  },
  {
    name: "Dark Stone Brutes",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 2,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Smash – Dark Stone Brute To Hit rolls of 6 ignore a Hero's Defense.",
      "Fused with Dark Stone – Any time a Hero does one or more Wounds to a Dark Stone Brute, they may collect 1 Dark Stone on the D6 roll of 5 or 6 (limit once per turn).",
      "*Crazed – When attacking, if there are more than one adjacent Hero, targets every adjacent Hero with Combat 2 instead.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Dark Stone Fist – Each Dark Stone Brute Combat Hit also causes 1 Corruption Hit (on a Smash, Willpower may still be used).",
      "Dark Stone Rage – Combat is now 4/3*",
      "Bounce Bullets – +1 Defense against Gun Hits.",
      "Grapple – Escape is now 4+. Also, any time a Hero adjacent to one or more Dark Stone Brutes rolls a '1' on a To Hit roll, that Hero takes 1 automatic Combat Hit from each adjacent Dark Stone Brute (use Defense as normal).",
      "Heavy Stone – +4 Health",
      "Beyond Reason – Dark Stone Brute Combat Hits are now Damage +2."
    ],
    stats: {
      normal: {
        combat: "3/2*",
        damage: 4,
        defense: 4,
        health: 8,
        xp: "15+5"
      },
      brutal: {
        combat: "4/3*",
        damage: 5,
        defense: 4,
        health: 12,
        xp: "25+5",
        abilities: [
          "Smash – Dark Stone Brute To Hit rolls of 6 ignore a Hero's Defense.",
          "Fused with Dark Stone – Any time a Hero does one or more Wounds to a Dark Stone Brute, they may collect 1 Dark Stone on the D6 roll of 5 or 6 (limit once per turn).",
          "*Crazed – When attacking, if there are more than one adjacent Hero, targets every adjacent Hero with Combat 3 instead.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Dark Stone Fist – Each Dark Stone Brute Combat Hit also causes 1 Corruption Hit (on a Smash, Willpower may still be used).",
          "Vestiges of Humanity – Dark Stone Brute Melee To Hit is now 3+.",
          "Bounce Bullets – +1 Defense against Gun Hits.",
          "Grapple – Escape is now 4+. Also, any time a Hero adjacent to one or more Dark Stone Brutes rolls a '1' on a To Hit roll, that Hero takes 1 automatic Combat Hit from each adjacent Dark Stone Brute (use Defense as normal).",
          "Ground Pound – At the start of the Dark Stone Brute Activation, every Hero within 2 spaces of one or more Dark Stone Brutes takes D6 Hits.",
          "Beyond Reason – Dark Stone Brute Combat Hits are now Damage +2."
        ]
      }
    }
  },
  {
    name: "Dark Stone Hydra",
    keywords: [
      "Mutant",
      "Beast"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 5,
    move: 12,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Fear (3) – A Hero starting their Activation adjacent automatically takes 3 Horror Hits.",
      "Dark Stone Radiation (2) – A Hero ending their Move adjacent takes 2 Corruption Hits.",
      "Slither – Moves through other models and changes targets each turn.",
      "Regeneration (D6) – Heals D6 Wounds at the start of each turn (or D3 if only 1 or 2 Heroes).",
      "Multiple Heads – While the Dark Stone Hydra is at 20 Health or less it is -1 Combat. While at 10 Health or less it is -2 Combat.",
      "Dark Stone Scales – When killed, every Hero gains D3 Dark Stone."
    ],
    eliteAbilities: [
      "Death Rattle – Fear (3) is replaced with Terror (3) - A Hero starting their Activation on the same Map Tile takes 3 Horror Hits..",
      "Slashing Tail – At the end of the Dark Stone Hydra's move, every adjacent Hero takes 1 Hit that is Damage 3.",
      "Crushing Grip – Any Hero that fails an Escape test adjacent to the Dark Stone Hydra takes 3 Hits that are Damage 2 each.",
      "Long Fangs – Dark Stone Hydra Combat Hits are now +2 Damage.",
      "Twisting Scales (Tough) – Immune to Critical Hits",
      "Dark Stone Venom – Dark Stone Hydra To Hit rolls of 6 now also cause D3 Corruption Hits."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 5,
        defense: 3,
        health: "10 +5 per Hero",
        xp: "10+5"
      },
      brutal: {
        combat: 3,
        damage: 7,
        defense: 3,
        health: "20 +5 per Hero",
        xp: "20+5",
        initiative: 7,
        escape: "5+",
        abilities: [
          "Terror (3) – A Hero starting their Activation on the same Map Tile automatically takes 3 Horror Hits.",
          "Dark Stone Radiation (2) – A Hero ending their Move adjacent takes 2 Corruption Hits.",
          "Slither – Moves through other models and changes targets each turn.",
          "Regeneration (D6) – Heals D6 Wounds at the start of each turn (or D3 if only 1 or 2 Heroes).",
          "Multiple Heads – While the Dark Stone Hydra is at 20 Health or less it is -1 Combat. While at 10 Health or less it is -2 Combat.",
          "Dark Stone Scales – When killed, every Hero gains D3 Dark Stone."
        ],
        eliteAbilities: [
          "Multi-Strike – At the end of its Move Attacks every adjacent Hero.",
          "Slashing Tail – At the end of the Dark Stone Hydra's move, every adjacent Hero takes 1 Hit that is Damage 3.",
          "Crushing Grip – Any Hero that fails an Escape test adjacent to the Dark Stone Hydra takes 3 Hits that are Damage 2 each.",
          "Extra Head – +1 Combat",
          "Twisting Scales (Tough) – Immune to Critical Hits",
          "Dark Stone Venom – Dark Stone Hydra To Hit rolls of 6 now also cause D3 Corruption Hits."
        ]
      }
    }
  },
  {
    name: "Dark Stone Scorpion",
    keywords: [
      "Mutant",
      "Beast"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent takes 2 Horror Hits.",
      "Dark Stone Radiation (2) – A Hero ending their Move adjacent takes 2 Corruption Hits.",
      "Scutter – Moves through other models and changes targets each turn.",
      "Pinching Claws – This Enemy's Melee To Hit rolls of 6+ do double Damage. If an Ally model is wounded by one of these Hits, it is cut in half (killed)!",
      "Stinging Tail – At the start of its Activation, one Random Hero within 3 Spaces must pass an Agility 5+ test or take D6 Wounds, ignoring Defense, and gains a Potent Poison marker.",
      "Dark Stone Spines – When killed, every Hero gains D3+1 Dark Stone."
    ],
    eliteAbilities: [
      "Chitter – Fear (2) is replaced with Terror (2) - A Hero starting their Activation on the same Map Tile takes 2 Horror Hits..",
      "Armored Shell – Critical Hits only reduce the Dark Stone Scorpion's Defense to 2 (instead of 0).",
      "Rapid Sting – The Dark Stone Scorpion now uses its Stinging Tail to strike at 2 Random Heroes at the start of its Activation each turn.",
      "Dripping Mandibles – Any Hero that takes 1 or more Wounds from Dark Stone Scorpion Attacks during the turn also gains a Poison marker.",
      "Feisty – +2 Combat",
      "Vicious Speed – +2 Damage on Combat Hits against Heroes with lower Initiative. +6 Health."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 3,
        defense: 4,
        health: "12 +3 per Hero",
        xp: "15+5"
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 4,
        health: "18 +3 per Hero",
        xp: "25+5",
        abilities: [
          "Fear (2) – A Hero starting their Activation adjacent takes 2 Horror Hits.",
          "Dark Stone Radiation (2) – A Hero ending their Move adjacent takes 2 Corruption Hits.",
          "Scutter – Moves through other models and changes targets each turn.",
          "Pinching Claws – This Enemy's Melee To Hit rolls of 6+ do double Damage. If an Ally model is wounded by one of these Hits, it is cut in half (killed)!",
          "Deadly Tail – At the start of its Activation, one Random Hero within 3 Spaces must pass an Agility 6+ test or take D6 Wounds, ignoring Defense, and gains a Potent Poison marker.",
          "Dark Stone Spines – When killed, every Hero gains D3+1 Dark Stone."
        ],
        eliteAbilities: [
          "Chitter – Fear (2) is replaced with Terror (2) - A Hero starting their Activation on the same Map Tile takes 2 Horror Hits..",
          "Armored Shell – Critical Hits only reduce the Dark Stone Scorpion's Defense to 2 (instead of 0).",
          "Rapid Sting – The Dark Stone Scorpion now uses its Stinging Tail to strike at 2 Random Heroes at the start of its Activation each turn.",
          "Dripping Mandibles – Any Hero that takes 1 or more Wounds from Dark Stone Scorpion Attacks during the turn also gains a Poison marker.",
          "Beady Black Eyes – +2 Combat and +1 Defense",
          "Vicious Speed – +2 Damage on Combat Hits against Heroes with lower Initiative. +6 Health."
        ]
      }
    }
  },
  {
    name: "The Devil of Black Rock",
    keywords: [
      "Void",
      "Beast",
      "Sinister",
      "Legendary"
    ],
    world: "Mines",
    Size: "Large",
    initiative: null,
    move: 7,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 3 Horror Hits.",
      "Void Chiton – Always counts as having Cover 5+. Critical Hits only reduce this Enemy's Defense to 3 (rather than 0).",
      "*Phased Time – At the start of each turn, roll 3 dice for Initiative. This Enemy Activates once at each Initiative Level rolled. For any double rolled, instead of Activating again at that Initiative Level, it Heals Wounds equal to that die's roll and has Cover 3+ this turn (instead of 5+).",
      "Rampage – Moves through other models and re-targets at the start of each of its Activations."
    ],
    eliteAbilities: [
      "Razor Claws – This Enemy's Combat Hits are now +2 Damage each.",
      "Terrifying Mutations – Add an extra Beast Unleashed Trait to all Beast Enemys for this Fight.",
      "Jagged Shell – +10 Health. Any failed Escape roll while adjacent to this Enemy does D6 Hits to that Hero (doing 2 Damage each).",
      "Dead Eyes – All Heroes on this Enemy's Map Tile are -1 to their Willpower rolls and take 2 Horror Hits whenever they use a Grit or Ability Token.",
      "Sweeping Slash – +1 Combat and ignores Armor.",
      "Born of Darkness – Now rolls 4 dice for Initiative each turn."
    ],
    stats: {
      normal: {
        combat: "2 +1 per Hero",
        damage: "Peril",
        defense: 5,
        health: "40 +5 per Hero",
        xp: "15+5"
      },
      brutal: {
        combat: "3 +1 per Hero",
        damage: "2 Peril",
        defense: 5,
        health: "50 +5 per Hero",
        xp: "15+5",
        abilities: [
          "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 3 Horror Hits.",
          "Void Chiton – Always counts as having Cover 5+. Critical Hits only reduce this Enemy's Defense to 3 (rather than 0).",
          "*Phased Time – At the start of each turn, roll 4 dice for Initiative. This Enemy Activates once at each Initiative Level rolled. For any double rolled, instead of Activating again at that Initiative Level, it Heals Wounds equal to that die's roll and has Cover 3+ this turn (instead of 5+).",
          "Rampage – Moves through other models and re-targets at the start of each of its Activations."
        ],
        eliteAbilities: [
          "Razor Claws – This Enemy's Combat Hits are now +2 Damage each.",
          "Terrifying Mutations – Add an extra Beast Unleashed Trait to all Beast Enemys for this Fight.",
          "Acidic Shell – +15 Health. Any failed Escape roll while adjacent to this Enemy does 2D6 Hits to that Hero (doing 2 Damage each).",
          "Dead Eyes – All Heroes on this Enemy's Map Tile are -1 to their Willpower rolls and take 2 Horror Hits whenever they use a Grit or Ability Token.",
          "Scissor Slash – Ignores Armor. This Enemy's To Hit rolls of 6+ do double the Damage rolled.",
          "One with the Darkness – Now rolls 5 dice for Initiative each turn."
        ]
      }
    }
  },
  {
    name: "Dread Inquisitors",
    keywords: [
      "Cult",
      "Dread",
      "Crimson Hand"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 5,
    escape: "5+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Bring Out Your Dead – When this Enemy Group enters play, draw a Vile Plague card. Also place D6 Rotten Corpse Tokens on the board, placed as though they were Enemies with Initiative 0.",
      "Fear (1) – A Hero starting its Activation adjacent takes 1 Horror Hit.",
      "*Vicious Weapons – Dread Inquisitor Hits ignore Armor and have a Damage value equal to the To Hit roll.",
      "Fueled by Dread – Dread Inquisitors are +1 Defense for each Growing Dread card in the stack, and +1 Combat for each Growing Dread card in the discard pile.",
      "*Dread Inquisitors gain +1 Combat for each Elite ability they have"
    ],
    eliteAbilities: [
      "Iron Shackles – Whenever a Hero takes 1 or more Wounds from Dread Inquisitor Combat Hits, they are -1 on their To Hit rolls during their next Activation (natural rolls of 6+ may still count as Critical Hits).",
      "Sinister Masks – Dread Inquisitor Fear (1) is replaced with Terror (1).",
      "Heavy Cloaks – +3 Health",
      "Persecution – +1 Combat for each Mutation and Corruption the target has.",
      "Plague Doctors – Draw 2 Vile Plagues when entering play instead of 1.",
      "Spreading Dread – While there are any Dread Inquisitors on the board, at the start of each turn, add a Growing Dread card to the stack."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: "*",
        defense: 3,
        health: 9,
        xp: "40"
      },
      brutal: {
        combat: 3,
        damage: "*",
        defense: 3,
        health: 12,
        xp: "50",
        abilities: [
          "Plague Dead – When this Enemy Group enters play, draw 2 Vile Plague cards. Also place D6 Rotten Corpse Tokens on the board, placed as though they were Enemies with Initiative 0.",
          "Terror (1) – A Hero starting its Activation on the same Map Tile takes 1 Horror Hit.",
          "*Vicious Weapons – Dread Inquisitor Hits ignore Armor and have a Damage value equal to the To Hit roll.",
          "Fueled by Dread – Dread Inquisitors are +1 Defense for each Growing Dread card in the stack, and +1 Combat for each Growing Dread card in the discard pile.",
          "*Dread Inquisitors gain +1 Combat for each Elite ability they have"
        ],
        eliteAbilities: [
          "Iron Shackles – Whenever a Hero takes 1 or more Wounds from Dread Inquisitor Combat Hits, they are -1 on their To Hit rolls during their next Activation (natural rolls of 6+ may still count as Critical Hits).",
          "Awful Stench – At the end of each Turn, every Rotting Corpse Token does a Corruption Hit to each Hero within 2 spaces.",
          "Layered Robes – +4 Health",
          "Persecution – +1 Combat for each Mutation and Corruption the target has.",
          "Plague Bearers – Status Effect markers may not be removed while adjacent to a Dread Inquisitor. Now Escape 6+",
          "Spreading Dread – While there are any Dread Inquisitors on the board, at the start of each turn, add a Growing Dread card to the stack."
        ]
      }
    }
  },
  {
    name: "Egg Sacks",
    keywords: [
      "Void",
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 0,
    move: 0,
    escape: "2+",
    toHit: {
      melee: null,
      ranged: null
    },
    abilities: [
      "Immobile – This Enemy cannot be moved in any way.",
      "Spawn – At the end of each turn, roll 2 dice for the Egg Sack. For each roll of 4+, place 1 new Void Spider adjacent to it. If a Void Spider cannot be placed for any reason, instead every Hero adjacent to the Egg Sack takes 1 Hit that does 4 Damage.",
      "Gooey Webbing – Whenever a Hero ends their Move on the same Map Tile as 1 or more Egg Sacks, they must make an Agility 5+ test. If failed, gain a Webbed marker.",
      "Countless Eggs – Endurance (3) This Enemy may not take more than 3 Wounds from any Hit (extra Damage is wasted)."
    ],
    eliteAbilities: [
      "Undulating Eggs – Group Terror (2) - Heroes starting their Activation on the same Map Tile as 1 or more Egg Sacks take 2 Horror Hits.",
      "Bursting Sacks – When an Egg Sack is killed, all Heroes within 2 spaces take D6 Wounds, ignoring Defense.",
      "Void Silk – Gooey Webbing now requires Agility 6+.",
      "Leathery Shell – +6 Health",
      "Acidic Webs – At the start of each Turn, Heroes take 1 Wound, ignoring Defense, for each Webbed marker they have.",
      "Too Many Spiders – Egg Sacks now roll 3 dice for their Spawn ability."
    ],
    stats: {
      normal: {
        combat: 0,
        damage: 0,
        defense: 2,
        health: 15,
        xp: "5+5"
      },
      brutal: {
        combat: 0,
        damage: 0,
        defense: 2,
        health: 21,
        xp: "10+5",
        abilities: [
          "Immobile – This Enemy cannot be moved in any way.",
          "Spawn – At the end of each turn, roll 3 dice for the Egg Sack. For each roll of 4+, place 1 new Void Spider adjacent to it. If a Void Spider cannot be placed for any reason, instead every Hero adjacent to the Egg Sack takes 1 Hit that does 4 Damage.",
          "Gooey Webbing – Whenever a Hero ends their Move on the same Map Tile as 1 or more Egg Sacks, they must make an Agility 5+ test. If failed, gain a Webbed marker.",
          "Countless Eggs – Endurance (3) This Enemy may not take more than 3 Wounds from any Hit (extra Damage is wasted)."
        ],
        eliteAbilities: [
          "Undulating Eggs – Group Terror (2) - Heroes starting their Activation on the same Map Tile as 1 or more Egg Sacks take 2 Horror Hits.",
          "Bursting Sacks – When an Egg Sack is killed, all Heroes within 2 spaces take D6 Wounds, ignoring Defense.",
          "Void Silk – Gooey Webbing now requires Agility 6+.",
          "Slippery Shell – +4 Health",
          "Acidic Webs – At the start of each Turn, Heroes take 1 Wound, ignoring Defense, for each Webbed marker they have.",
          "Violent Eruption – Whenever a new Spider is Spawned by an Egg Sack, every Hero adjacent to that Egg Sack takes 2 Wounds, ignoring Defense."
        ]
      }
    }
  },
  {
    name: "'Fast Draw' Jeb Scafford",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "3+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistols – Ranged Attack: Range 8, Shots 2, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
      "Supernatural Senses – All other Scafford models gain +2 Initiative.",
      "Dead Eye – 'Fast Draw' Jeb Scafford's To Hit rolls of 6+ do an extra +D6 Damage each."
    ],
    eliteAbilities: [
      "Veteran of the War – +5 Health and +1 Initiative",
      "Blind Vengeance – +1 Defense",
      "Dark Stone Greed – 'Fast Draw' Jeb's Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Ruthless Mutant – All of 'Fast Draw' Jeb's Attacks are now Damage +1",
      "Ultimate Gunfighter – 'Fast Draw' Jeb now has +D6 Shots each time he makes a Ranged Attack."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 10,
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 20,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 4,
          damage: 3
        },
        initiative: 7,
        abilities: [
          "Shootout",
          "Scafford Pistols – Ranged Attack: Range 8, Shots 4, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
          "Supernatural Senses – All other Scafford models gain +2 Initiative.",
          "Dead Eye – 'Fast Draw' Jeb Scafford's To Hit rolls of 6+ do an extra +Peril Die Damage each."
        ],
        eliteAbilities: [
          "Pistols Blazing – 'Fast Draw' Jeb's Scafford Pistols are +4 Shots",
          "Blind Vengeance – +1 Defense",
          "Dark Stone Greed – 'Fast Draw' Jeb's Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
          "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
          "Precognition – 'Fast Draw' Jeb is always considered to have Cover 5+ (cancel each Hit assigned to him on the D6 roll of 5+ each).",
          "Ultimate Killer – 'Fast Draw' Jeb now has Ranged To Hit 2+"
        ]
      }
    }
  },
  {
    name: "Feathered Serpents",
    keywords: [
      "Myth",
      "Beast"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 7,
    move: 12,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Flight – Moves through other models and changes targets each turn.",
      "Venom Strike – Feathered Serpent Melee To Hit rolls of 6+ ignore Defense, and if the target takes 1 or more Wounds from the Hit, they also gain a Poison marker.",
      "Kotak's Protection – When this Enemy is reduced to 0 Health, it immediately Heals D6-3 Wounds. If still at 0 Health, it is killed."
    ],
    eliteAbilities: [
      "Hiss and Strike – Feathered Serpents are +2 Combat when attacking a Hero that has not Activated yet this turn.",
      "Sweeping Wings – +1 Initiative and +1 Defense",
      "Shimmering Scales – +1 Health and Kotak's Protection now Heals D6-2 instead.",
      "Vicious Fangs – Feathered Serpent Combat Hits are +2 Damage and ignore Armor.",
      "Powerful Venom – Venom Strike Hits now do D3 Poison markers instead.",
      "Sacred Vengeance – When a Feathered Serpent is reduced to 0 Health (before rolling for Kotak's Protection), it immediately lashes out, making a free Melee Attack with its full Combat against every adjacent Hero."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 3,
        xp: "20"
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 4,
        health: 4,
        xp: "30",
        initiative: 8,
        eliteAbilities: [
          "Hiss and Strike – Feathered Serpents are +2 Combat when attacking a Hero that has not Activated yet this turn.",
          "Paralyzing Poison – Any Hero wounded by Feathered Serpent Combat Hits cannot get Critical Hits on their Attacks during their next Activation.",
          "Shimmering Scales – +1 Health and Kotak's Protection now Heals D6-2 instead.",
          "Vicious Fangs – Feathered Serpent Combat Hits are +2 Damage and ignore Armor.",
          "Powerful Venom – Venom Strike Hits now do D3 Poison markers instead.",
          "Sacred Vengeance – When a Feathered Serpent is reduced to 0 Health (before rolling for Kotak's Protection), it immediately lashes out, making a free Melee Attack with its full Combat against every adjacent Hero."
        ]
      }
    }
  },
  {
    name: "Feljeagór Deathbringers",
    keywords: [
      "Thunderforged",
      "Myth",
      "Construct"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Thunderforged – Armor 4+",
      "Bound Lightning – (Tough) Immune to Critical Hits. For each Critical Hit an adjacent Hero assigns to this Enemy, that Hero also takes D3 Wounds, ignoring Defense.",
      "Fel Sword – At the start of each turn, place a Sanity marker here. This Enemy is +1 Damage for each Sanity marker here. Also, this Enemy's Combat Hits ignore Armor and Shields.",
      "Dragon Horn – At the start of each turn, the Dragon Horn of the Deathbringers rings out. All Heroes take 2 Horror Hits and the Deathbringers are +D6 Combat until the end of the turn (roll once for all Deathbringers).",
      "*The Feljeagor Deathbringers gain +2 Health for each Elite ability they have."
    ],
    eliteAbilities: [
      "Bringers of Ragnarok – While there are any Feljeagórs on the board, the roll needed to Hold Back the Darkness is 1 higher than normal.",
      "Brutal Slice – Deathbringer Melee To Hit rolls of 5+ are +1 Damage and count as hitting the target, as well as each other Hero adjacent to the target.",
      "Forged in the Underworld – +3 Health",
      "Thunder Speed – +1 Initiative, and now Melee To Hit 3+",
      "Horn of Fafnir – The Dragon Horn now adds +Peril Die Combat instead.",
      "Kingslayers – Heroes are -1 on their Defense rolls against Deathbringer Combat Hits."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 3,
        defense: 4,
        health: 5,
        xp: "20+5"
      },
      brutal: {
        combat: 2,
        damage: 4,
        defense: 4,
        health: 9,
        xp: "25+5",
        initiative: 5,
        move: 6,
        abilities: [
          "Thunderforged – Armor 4+",
          "Bound Lightning – (Tough) Immune to Critical Hits. For each Critical Hit an adjacent Hero assigns to this Enemy, that Hero also takes D3 Wounds, ignoring Defense.",
          "Fel Sword – At the start of each turn, place a Sanity marker here. This Enemy is +1 Damage for each Sanity marker here. Also, this Enemy's Combat Hits ignore Armor and Shields.",
          "Dragon Horn of Fafnir – At the start of each turn, the Dragon Horn of Fafnir rings out. All Heroes take 3 Horror Hits and the Deathbringers are +Peril Die Combat until the end of the turn (roll once for all Deathbringers).",
          "*The Feljeagor Deathbringers gain +2 Health for each Elite ability they have."
        ],
        eliteAbilities: [
          "Bringers of Ragnarok – While there are any Feljeagórs on the board, the roll needed to Hold Back the Darkness is 1 higher than normal.",
          "Brutal Slice – Deathbringer Melee To Hit rolls of 5+ are +1 Damage and count as hitting the target, as well as each other Hero adjacent to the target.",
          "Forged in the Underworld – +3 Health",
          "Thunder Speed – +1 Initiative, and now Melee To Hit 3+",
          "Fafnir's Curse – Whenever the Hold Back the Darkness roll is failed, all Heroes are -1 on their Willpower rolls until the end of the Turn.",
          "Kingslayers – Heroes are -1 on their Defense rolls against Deathbringer Combat Hits."
        ]
      }
    }
  },
  {
    name: "Feljeagór Slayers",
    keywords: [
      "Thunderforged",
      "Myth",
      "Construct"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 3,
    move: 4,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Thunderforged – Armor 4+",
      "Bound Lightning – (Tough) Immune to Critical Hits. For each Critical Hit an adjacent Hero assigns to this Enemy, that Hero also takes D3 Wounds, ignoring Defense.",
      "Slayer Axe – At the start of each turn, place a Sanity marker here. This Enemy is +1 Damage for each Sanity marker here. Also, its To Hit rolls of 6+ ignore Defense.",
      "Fel Horn – When entering play, and whenever the Hold Back the Darkness roll is failed, add D3 Rage tokens to the Record Sheet of each Enemy Group in play. When an Enemy model attacks, remove 1 Rage token from its sheet and it gets +2 Combat. Whenever an Enemy model would take damage, remove 1 Rage token from its sheet and prevent D6 Damage (before Armor).",
      "*The Feljeagór Slayers gain +2 Health for each Elite ability they have."
    ],
    eliteAbilities: [
      "Bringers of Ragnarok – While there are any Feljeagórs on the board, the roll needed to Hold Back the Darkness is 1 higher than normal.",
      "Brutal Swing – +1 Combat. Feljeagór Combat Hits ignore Shields and Armor.",
      "Forged in the Underworld – +1 Defense and +3 Health",
      "Lightning Speed – +2 Move, +2 Initiative, and +1 Combat",
      "Horn of Sindri – The Fel Horn now adds D6 Rage tokens instead.",
      "Godslayers – Feljeagór Combat Hits ignore Armor and are +X Damage, where X is equal to the target's Hero Level."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 1,
        defense: 3,
        health: 6,
        xp: "15+5"
      },
      brutal: {
        combat: 4,
        damage: 2,
        defense: 4,
        health: 12,
        xp: "25+5",
        initiative: 4,
        eliteAbilities: [
          "Bringers of Ragnarok – While there are any Feljeagórs on the board, the roll needed to Hold Back the Darkness is 1 higher than normal.",
          "Brutal Swing – +1 Combat. Feljeagór Combat Hits ignore Shields and Armor.",
          "Thunderforged Executioners – Now place 2 Sanity markers here at the start of each turn, instead.",
          "Lightning Speed – +2 Move, +2 Initiative, and +1 Combat",
          "Horn of Sindri – The Fel Horn now adds D6 Rage tokens instead.",
          "Godslayers – Feljeagór Combat Hits ignore Armor and are +X Damage, where X is equal to the target's Hero Level."
        ]
      }
    }
  },
  {
    name: "Fenris Wolves",
    keywords: [
      "Beast",
      "Myth"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 7,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (2) – Any Hero starting their Activation adjacent takes 2 Horror Hits.",
      "Endurance (3) – May not take more than 3 Wounds from any single Hit.",
      "Lunging Pounce – Moves through other models and only moves the shortest distance to reach its target.",
      "Relentless Attack – For each successful Melee To Hit roll a Fenris Wolf gets against a Hero, it gains +1 Combat for that Attack (this may cascade)."
    ],
    eliteAbilities: [
      "Supernatural Trackers – +1 Combat. During the first turn of a Fight, Fenris Wolves gain +X Defense where X is equal to the number of spaces the Hero Party marker is from the Entrance space on the Depth Track.",
      "Glowing Eyes – Fenris Wolves now Re-roll their first missed To Hit roll each Attack.",
      "Thick Hide – +8 Health",
      "Dripping Fangs – +3 Combat",
      "Crushing Bite – Fenris Wolves' To Hit rolls of 6+ are now +3 Damage each.",
      "Children of Fenrir – +2 Combat. Any Hero KO'd by a Fenris Wolf Attack must roll once immediately on the Injury Table (in addition to the Injury roll when Recovering)."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 3,
        health: 12,
        xp: "10+5"
      },
      brutal: {
        combat: 5,
        damage: 4,
        defense: 3,
        health: 18,
        xp: "15+5",
        initiative: 8,
        eliteAbilities: [
          "Supernatural Trackers – +1 Combat. During the first turn of a Fight, Fenris Wolves gain +X Defense where X is equal to the number of spaces the Hero Posse marker is from the Entrance space on the Depth Track.",
          "Glowing Eyes – Fenris Wolves now Re-roll their first missed To Hit roll each Attack.",
          "Thick Hide – +8 Health",
          "Dripping Fangs – +3 Combat",
          "Crushing Bite – Fenris Wolves' To Hit rolls of 6+ are now +3 Damage each.",
          "Children of Fenrir – +2 Combat. Any Hero KO'd by a Fenris Wolf Attack must roll once immediately on the Injury Table (in addition to the Injury roll when Recovering)."
        ]
      }
    }
  },
  {
    name: "Feral Vampires",
    keywords: [
      "Vampire",
      "Undead"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 5,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Blood Drain – Any time this Enemy does 1 or more Wounds to a Hero with its Combat Hits, it Heals 1 Wound from itself.",
      "Mist Form – Armor 5+",
      "Vampiric Bite – Feral Vampire To Hit rolls of 6 ignore Defense, and roll a further D6. If this roll is also 6, the Hero gains a Bitten marker."
    ],
    eliteAbilities: [
      "Hideous – Feral Vampires are now Fear (3) and have +1 Health.",
      "Transfixing Stare – A Hero currently being targeted by a Feral Vampire may not use Grit.",
      "Grave Strength – Feral Vampire Combat Hits are +2 Damage.",
      "Flight – Feral Vampires now move through other models and change targets each turn. They are also +2 Initiative.",
      "Masters of Mist – Mist Form is now Armor 4+.",
      "Ancient – +2 Health, +1 Combat, and gain Keyword Ancient."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 4,
        health: 8,
        xp: "15+5"
      },
      brutal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: 12,
        xp: "15+5",
        initiative: 6,
        abilities: [
          "Fear (3) – A Hero starting their Activation adjacent automatically takes 3 Horror Hits.",
          "Savage Blood Drain – Any time this Enemy does 1 or more Wounds to a Hero with its Combat Hits, it Heals D3 Wounds from itself.",
          "Mist Form – Armor 5+",
          "Vampiric Bite – Feral Vampire To Hit rolls of 6 ignore Defense, and roll a further D6. If this roll is also 6, the Hero gains a Bitten marker."
        ],
        eliteAbilities: [
          "Dark Control – Vampiric Bite To Hit rolls of 6 now become a Bitten marker on the further roll of 5 or 6 instead.",
          "Transfixing Stare – A Hero currently being targeted by a Feral Vampire may not use Grit.",
          "Nosferat – Feral Vampires are now Melee To Hit 3+",
          "Flight – Feral Vampires now move through other models and change targets each turn. They are also +2 Initiative.",
          "Masters of Mist – Mist Form is now Armor 4+.",
          "Ancient – +4 Health, +2 Combat, and gain Keyword Ancient."
        ]
      }
    }
  },
  {
    name: "Fire Giant",
    keywords: [
      "Giant",
      "Cynder",
      "Myth"
    ],
    world: "Caverns of Cynder",
    Size: "Extra Large",
    initiative: 4,
    move: "Peril",
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile takes 3 Horror Hits.",
      "Tough – Immune to Critical Hits",
      "Wild Attacks – Moves through other models and changes targets each turn.",
      "Burning Rage – The Fire Giant gains 1 Rage marker for each Wounding Hit it receives. The Fire Giant is +1 Damage on its Combat Hits for every 2 Rage markers it currently has.",
      "Fiery Roar – The Fire Giant rolls extra Combat each turn equal to its Movement roll.",
      "Charred Club – Fire Giant Melee To Hit rolls of 6+ also give the Hero a Burning marker (Status Effect), even if Defended.",
      "*The Fire Giant gains +6 Health and +1 Combat, for each Elite ability it has."
    ],
    eliteAbilities: [
      "Helm of Muspelheim – When killed, remove 8 of its Rage (if possible) to return the Fire Giant to life, healing 2D6 Wounds.",
      "Belian Runes – Makes its full Combat Attack against every adjacent Hero.",
      "Cursed Warrior – Any Hero starting their Activation adjacent to the Fire Giant takes 1 Corruption Hit.",
      "Fiery Terror – Increased to Unspeakable Terror (4) and Fire Giant Horror Hits do 2 Sanity Damage each.",
      "Fire and Fury – Burning Rage is now +1 Damage for each Rage marker.",
      "Heat in His Veins – The Fire Giant now has Regeneration (3) (Heals 3 Wounds at the start of each turn)."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 4,
        health: "18 +2 per Hero",
        xp: "15+5"
      },
      brutal: {
        combat: 6,
        damage: 3,
        defense: 4,
        health: "30 +3 per Hero",
        xp: "20+5",
        toHit: {
          melee: "3+",
          ranged: null
        }
      }
    }
  },
  {
    name: "Frost Giant",
    keywords: [
      "Giant",
      "Frozen",
      "Myth"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 3,
    move: "D8",
    escape: "4+",
    toHit: {
      melee: "5+",
      ranged: null
    },
    abilities: [
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile takes 3 Horror Hits.",
      "Icy Behemoth – Armor 5+",
      "Tough – Immune to Critical Hits",
      "Wild Attacks – Moves through other models and changes targets each turn.",
      "Massive Club – Frost Giant Melee To Hit rolls of 6+ are -1 to the target Hero's Defense, and also do 1 normal Combat Hit to all Heroes adjacent to the target.",
      "Bellowing Roar – Whenever the Frost Giant rolls a 6+ for Move, until the end of the turn, its Combat is doubled.",
      "*The Frost Giant gains +10 Health and +1 Combat, for each Elite ability it has."
    ],
    eliteAbilities: [
      "Iron Helm – Defense 5 against the first Hit assigned to him by each Hero during the turn.",
      "Spiked Club – Frost Giant Melee To Hit rolls of 6+ now count as 2 Combat Hits to the target as well as all Heroes adjacent to the target.",
      "Ice in His Veins – The Frost Giant now has Regeneration (2) (Heals 2 Wounds at the start of each turn).",
      "Frozen Terror – +1 Damage and increased to Unspeakable Terror (4)",
      "Always Angry – +2 Combat",
      "Ancient Warrior – The Frost Giant is now Melee To Hit 4+"
    ],
    stats: {
      normal: {
        combat: 6,
        damage: 5,
        defense: 3,
        health: "24 +3 per Hero",
        xp: "10+5"
      },
      brutal: {
        combat: 8,
        damage: 6,
        defense: 3,
        health: "40 +5 per Hero",
        xp: "10+5",
        toHit: {
          melee: "4+",
          ranged: null
        },
        eliteAbilities: [
          "Iron Helm – Defense 5 against the first Hit assigned to him by each Hero during the turn.",
          "Spiked Club – Frost Giant Melee To Hit rolls of 6+ now count as 2 Combat Hits to the target as well as all Heroes adjacent to the target.",
          "Ice in His Veins – The Frost Giant now has Regeneration (2) (Heals 2 Wounds at the start of each turn).",
          "Frozen Terror – +1 Damage and increased to Unspeakable Terror (4)",
          "Always Angry – +2 Combat",
          "Ice Bridge Guard – The Frost Giant is now Melee To Hit 3+"
        ]
      }
    }
  },
  {
    name: "Ghost Warriors",
    keywords: [
      "Tribal",
      "Demon"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 7,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "From the Spirit World – Ghost Warriors always Ambush and are +2 Combat on the first turn of an Ambush.",
      "Phase Jitter – Ghost Warriors are immune to Critical Hits and Hero Ranged Attacks will only Hit them on To Hit rolls of 5+.",
      "Ghost Jump – Ghost Warriors move through other models and change targets each turn.",
      "Possessed – Ghost Warriors are +2 Damage on all Hits from and against Heroes with Spirit 3 or higher."
    ],
    eliteAbilities: [
      "Demonic Battlecry – Ghost Warriors now have Fear (2) - A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Spirit Hunters – Ghost Warriors gain an extra +1 Combat and +1 Damage against Heroes with Spirit 3 or higher.",
      "Hateful Eyes – Ghost Warriors are +2 Damage on all Attacks.",
      "Savage Brutality – +1 Combat and Melee To Hit 3+ now",
      "Hell Hatchets – Ghost Warrior Attacks now ignore Armor and every Combat Hit also causes 1 Horror Hit.",
      "Warp Jitter – Ghost Warriors are +2 Health and may now only be Hit by Melee Attacks on To Hit rolls of 5+ as well."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 3,
        defense: 3,
        health: 6,
        xp: "50"
      },
      brutal: {
        combat: 3,
        damage: 5,
        defense: 3,
        health: 9,
        xp: "15+5",
        initiative: 8,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Demonic Battlecry – Ghost Warriors now have Fear (2) - A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "Spirit Hunters – Ghost Warriors gain an extra +1 Combat and +1 Damage against Heroes with Spirit 3 or higher.",
          "Without Warning – Ghost Warriors are +1 Defense in the first turn of a Fight.",
          "Fallen Totem – At the start of each turn, every Hero must pass a Lore 5+ test, or take D6 Horror Hits.",
          "Hell Hatchets – Ghost Warrior Attacks now ignore Armor and every Combat Hit also causes 1 Horror Hit.",
          "Warp Jitter – Ghost Warriors are +2 Health and may now only be Hit by Melee Attacks on To Hit rolls of 5+ as well."
        ]
      }
    }
  },
  {
    name: "Goliath",
    keywords: [
      "Demon"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 2,
    move: 6,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 3 Horror Hits.",
      "*Flailing Tentacles (3) – Rolls a 3 Combat Attack against every Hero within 3 spaces.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Crushing Blows – The Goliath's Melee attacks are now Damage +1.",
      "Screaming of Lost Souls – The Goliath is now Unspeakable Terror (5).",
      "Hardened Skin – +1 Defense",
      "Entangle – Any Hero wounded by the Goliath's Melee attacks may not move during their next Activation.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Extra Arms – The Goliath now does 4 Combat Attacks on every Hero within range."
    ],
    stats: {
      normal: {
        combat: "*",
        damage: 3,
        defense: 3,
        health: 24,
        xp: "10+5"
      },
      brutal: {
        combat: "*",
        damage: 4,
        defense: 3,
        health: 36,
        xp: "20+5",
        initiative: 3,
        abilities: [
          "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 3 Horror Hits.",
          "*Flailing Tentacles (4) – Rolls a 4 Combat Attack against every Hero within 4 spaces.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Entangle – Any Hero wounded by the Goliath's Melee attacks may not move during their next Activation.",
          "Screaming of Lost Souls – The Goliath is now Unspeakable Terror (5).",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Corrupting Influence – At the start of each turn, every Hero on the same or adjacent Map Tile as the Goliath takes 2 Corruption Hits.",
          "Ancient – +10 Health.",
          "Demonic Rage – While the Goliath has less than half of its Health remaining, its Combat Hits are +2 Damage."
        ]
      }
    }
  },
  {
    name: "Gremians",
    keywords: [
      "Demon",
      "Myth"
    ],
    world: "Mines",
    Size: "Small",
    initiative: 5,
    move: 8,
    escape: "5+",
    toHit: {
      melee: null,
      ranged: null
    },
    abilities: [
      "*Mischief – Instead of a normal Melee Attack, each Gremian does 1 automatic Combat Hit to every adjacent Hero.",
      "**Pile On – Gremian Combat Hits each do Damage equal to the number of Gremians adjacent to that Hero.",
      "Sneaky – Moves through other models. While adjacent to 1 or more Gremians, anytime a Hero rolls a To Hit roll of 1, at the end of the Hero's Attack place a new Gremian into the Fight (if possible), adjacent to that Hero."
    ],
    eliteAbilities: [
      "Too Fast to Catch – Armor 4+",
      "Rusty Daggers – Gremians now do 2 automatic Combat Hits each to every adjacent Hero with their Mischief ability.",
      "Creepy Laughter – Gremians now have Fear (1) (Every Hero starting their Activation adjacent takes 1 Horror Hit).",
      "Jumping and Squirming – +2 Health",
      "Glowing Eyes – Heroes are now -2 on all Damage rolls against Gremians..",
      "Just the Worst – Any time a Hero would kill a Gremian, they must make a Cunning 5+ test. If failed, the Gremian ignores that Damage and instead that Hero takes 1 Wound, ignoring Defense and Armor."
    ],
    stats: {
      normal: {
        combat: "*",
        damage: "**",
        defense: 6,
        health: 1,
        xp: "10"
      },
      brutal: {
        combat: "*",
        damage: "**",
        defense: 7,
        health: 2,
        xp: "15",
        initiative: 6,
        abilities: [
          "*Vile Mischief – Instead of a normal Melee Attack, each Gremian does 2 automatic Combat Hits to every adjacent Hero.",
          "**Pile On – Gremian Combat Hits each do Damage equal to the number of Gremians adjacent to that Hero.",
          "Sneaky – Moves through other models. While adjacent to 1 or more Gremians, anytime a Hero rolls a To Hit roll of 1, at the end of the Hero's Attack place a new Gremian into the Fight (if possible), adjacent to that Hero."
        ],
        eliteAbilities: [
          "Too Fast to Catch – Armor 4+",
          "Swarming Mob – Gremians now do +2 Damage with their Pile On ability.",
          "Creepy Laughter – Gremians now have Fear (1) (Every Hero starting their Activation adjacent takes 1 Horror Hit).",
          "Jumping and Squirming – +2 Health",
          "Glowing Eyes – Heroes are now -2 on all Damage rolls against Gremians..",
          "Just the Worst – Any time a Hero would kill a Gremian, they must make a Cunning 5+ test. If failed, the Gremian ignores that Damage and instead that Hero takes 1 Wound, ignoring Defense and Armor."
        ]
      }
    }
  },
  {
    name: "Guardian",
    keywords: [
      "Robot",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Extra Large",
    initiative: 2,
    move: 6,
    escape: "2+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Burning Laser – Ranged Attack: At the start of its Activation, makes a free Ranged Attack at a Random Hero. Range 12, Shots 2, Damage Peril Die",
      "Quake Smash – Guardian To Hit rolls of 6 ignore the target's Defense and do one Combat Hit on every other Hero within 2 spaces of the target.",
      "Hardened Shell – Critical Hits only reduce the Guardian's Defense to 2 (instead of 0).",
      "Control Systems – This Enemy changes targets each turn, but is -1 Combat for every full 10 Wounds it has on it."
    ],
    eliteAbilities: [
      "Multi-Laser – The Guardian now makes 2 free Ranged Attacks every turn with its Burning Laser, each at a different target.",
      "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of the Guardian immediately takes D6 Corruption Hits.",
      "Self Repair (2) – Heals 2 Wounds at the start of each turn (or D6 Wounds if 5 or 6 Heroes).",
      "Blue Lasers – Guardian Burning Laser Shots are now Damage 2 Peril Dice",
      "Crushing Fists – Quake Smash is now triggered on To Hit rolls of 5 or 6.",
      "Ornate Metalwork – +20 Health and the Control Systems ability only reduces the Guardian's Combat by -1 for every full 15 Wounds now."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: 40,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: "Peril"
        }
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 4,
        health: 60,
        xp: "25+5",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: "2 Peril"
        },
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Blue Laser – Ranged Attack: At the start of its Activation, makes a free Ranged Attack at a Random Hero. Range 12, Shots 2, Damage 2 Peril Dice",
          "Quake Smash – Guardian To Hit rolls of 6 ignore the target's Defense and do one Combat Hit on every other Hero within 2 spaces of the target.",
          "Hardened Shell – Critical Hits only reduce the Guardian's Defense to 2 (instead of 0).",
          "Ornate Control Systems – This Enemy changes targets each turn, but is -1 Combat for every full 15 Wounds it has on it."
        ],
        eliteAbilities: [
          "Multi-Laser – The Guardian now makes 2 free Ranged Attacks every turn with its Burning Laser, each at a different target.",
          "Dark Stone Explosion – When destroyed, any Hero within 3 spaces of the Guardian immediately takes D6 Corruption Hits.",
          "Self Repair (2) – Heals 2 Wounds at the start of each turn (or D6 Wounds if 5 or 6 Heroes).",
          "Plasma Gauntlets – Guardian Combat Hits are now Damage Peril Die",
          "Crushing Fists – Quake Smash is now triggered on To Hit rolls of 5 or 6.",
          "Technological Terror – +2 Combat"
        ]
      }
    }
  },
  {
    name: "Harbinger",
    keywords: [
      "Demon"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 4,
    move: 12,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 3 Horror Hits.",
      "Bringer of Death – At the end of each Fight Round, makes a Random Special Attack: D6 Result 1-2 Sweeping Strike - Every Adjacent Hero takes D6 Combat Hits. 3-4 Summon HellBats - Immediately add D3 HellBats to the Fight, using Ambush. 5-6 Regenerate - The Harbinger Heals D6 Wounds.",
      "Flight – Moves through other models and changes targets each turn.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Pile of Skulls – The Harbinger is now Unspeakable Terror (4).",
      "Blind Terror – +1 Combat",
      "Harvestor of Souls – Any time the Harbinger KOs a Hero or Ally, it Heals D6 Wounds.",
      "Claws – Harbinger Combat Hits now cause 2 Hits each.",
      "Fleshless Body – +4 Health",
      "Shriek of Command – All other Enemies are +2 Health as long as the Harbinger is alive."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: 18,
        xp: "10+5"
      },
      brutal: {
        combat: 4,
        damage: 5,
        defense: 3,
        health: 28,
        xp: "20+5",
        abilities: [
          "Unspeakable Terror (4) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 4 Horror Hits.",
          "Bringer of Death – At the end of each Fight Round, makes a Random Special Attack: D6 Result 1-2 Sweeping Strike - Every Adjacent Hero takes D6 Combat Hits. 3-4 Summon HellBats - Immediately add D3 HellBats to the Fight, using Ambush. 5-6 Regenerate - Harbinger Heals D6 Wounds.",
          "Flight – Moves through other models and changes targets each turn.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Claws – Harbinger Combat Hits now cause 2 Hits each.",
          "Shriek of Command – All other Enemies are +2 Health as long as the Harbinger is alive.",
          "Harvestor of Souls – Any time the Harbinger KOs a Hero or Ally, it Heals D6 Wounds.",
          "Bottomless Hate – Harbinger Melee To Hit is now 3+.",
          "Emmissary of Evil – Harbinger is now Initiative 5.",
          "Death Touch – Harbinger To Hit rolls of 6 do +3 Damage."
        ]
      }
    }
  },
  {
    name: "Harvester Drill Team",
    keywords: [
      "Alien",
      "Suit"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 3,
    move: 4,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Drilling – At the start of every turn, each Harvester draws and resolves a Scavenge card. Hits/Horror Hits effect all adjacent Heroes. Gold/Dark Stone/Items may be recovered by the Hero that kills this Enemy model.",
      "Mining Suit – Immune to Critical Hits and Immune to Explosives (like Bombs).",
      "Excavation Tools – For each duplicate number rolled on a Harvester's To Hit rolls (a double, a triple, etc), it also triggers the following for that duplicate number: 1-3 Rumble - All Heroes on the Map Tile take 3 basic Hits. 4 Drill - Hits during this Attack are +2 Damage 5 Jackhammer - After resolving Hits, all Heroes on the Map Tile Bounce once (like a Bomb). 6 Claw - The Hero is -1 Defense for Hits during this Attack."
    ],
    eliteAbilities: [
      "Suspensor Pistons – Endurance (2) - May not take more than 2 Wounds from any single Hit (extra Damage is wasted).",
      "Mining Crew – Now draws 2 Scavenge cards each for Drilling.",
      "Visions of Death – Harvesters gain Fear (3)",
      "Dark Stone Core – +2 Health and +2 Damage",
      "Compressed Blast – +1 Combat. Whenever a Harvester rolls a 1 To Hit, all Heroes within 3 spaces take 1 Wound, ignoring Defense.",
      "Explosive Charges – At the start of their Activation, roll a D6 for each Harvester. On the roll of 4+, it throws a Bomb at a Random Hero within 5 spaces. Roll To Hit and for Bounce as normal for a Bomb."
    ],
    stats: {
      normal: {
        combat: 5,
        damage: 3,
        defense: 5,
        health: 8,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 6,
        damage: 3,
        defense: 5,
        health: 10,
        xp: "25+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        },
        initiative: 4,
        move: 5,
        abilities: [
          "Drilling – At the start of every turn, each Harvester draws and resolves a Scavenge card. Hits/Horror Hits effect all adjacent Heroes. Gold/Dark Stone/Items may be recovered by the Hero that kills this Enemy model.",
          "Mining Suit – Immune to Critical Hits and Immune to Explosives (like Bombs).",
          "Excavation Tools – For each duplicate number rolled on a Harvester's To Hit rolls (a double, a triple, etc), it also triggers the following for that duplicate number: 1-3 Rumble - All Heroes on the Map Tile take D6 basic Hits. 4 Drill - Hits during this Attack are +3 Damage 5 Jackhammer - After resolving Hits, all Heroes on the Map Tile Bounce D3 times (like a Bomb). 6 Claw - Hits during this Attack ignore Defense."
        ]
      }
    }
  },
  {
    name: "Harvesters",
    keywords: [
      "Alien",
      "Suit"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 7,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Tough – Immune to Critical Hits.",
      "Heavy Environment Suit – Immune to Damage from Explosives (Dynamite) and Environment or Weather sources.",
      "Grapple – Whenever a Harvester rolls doubles on its Melee To Hit rolls, it also does a free extra attack as listed below for the double rolled. 1 Harvest - The target Hero must discard 1 Dark Stone or 1 Item with a Dark Stone icon. 2 System Repair - Heals 1 Wound 3 Void Shunt - All Heroes adjacent take 2 Wounds, ignoring Defense. 4 Electro-Arc - These Combat Hits are +2 Damage 5 Bash - After resolving Hits, target Hero Bounces D3 times (like Dynamite). 6 Smash - These Combat Hits ignore Defense"
    ],
    eliteAbilities: [
      "Magma Boots – +2 Health",
      "Dimensional Recall – When killed, a portal opens and pulls the Harvester back through, spilling Void energy out. Every Hero on the Map Tile takes D3 Corruption Hits.",
      "Visions of Death – Fear (3)",
      "Stride – +1 Initiative",
      "Thunder Smash – Harvester To Hit rolls of 6 ignore the target's Defense and do D6 Hits to every other Hero within 2 spaces of the target.",
      "Void Gauntlets – +1 Combat. If any of the Hits roll doubles, it triggers Grapple (or triggers it twice if triples are rolled)."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: 5,
        health: 4,
        xp: "25+5"
      },
      brutal: {
        combat: 2,
        damage: 6,
        defense: 5,
        health: 6,
        xp: "35+5",
        initiative: 5,
        abilities: [
          "Tough – Immune to Critical Hits.",
          "Heavy Environment Suit – Immune to Damage from Explosives (Dynamite) and Environment or Weather sources.",
          "Grapple – Whenever a Harvester rolls doubles on its Melee To Hit rolls, it also does a free extra attack as listed below for the double rolled. 1 Harvest - The target Hero must discard 2 Dark Stone or 1 Item with a Dark Stone icon. 2 System Repair - Heals D3 Wounds 3 Void Shunt - All Heroes adjacent take 3 Wounds, ignoring Defense. 4 Electro-Arc - These Combat Hits are +3 Damage 5 Bash - After resolving Hits, target Hero Bounces D3 times (like Dynamite). 6 Smash - These Combat Hits ignore Defense"
        ],
        eliteAbilities: [
          "Reinforced Plating – +3 Health",
          "Dimensional Recall – When killed, a portal opens and pulls the Harvester back through, spilling Void energy out. Every Hero on the Map Tile takes D3 Corruption Hits.",
          "Visions of Death – Fear (3)",
          "Not of this World – Any time a Harvester is killed, roll a D6. On the roll of 1 or 2, add a Growing Dread card to the stack.",
          "Thunder Smash – Harvester To Hit rolls of 6 ignore the target's Defense and do D6 Hits to every other Hero within 2 spaces of the target.",
          "Void Gauntlets – +1 Combat. If any of the Hits roll doubles, it triggers Grapple (or triggers it twice if triples are rolled)."
        ]
      }
    }
  },
  {
    name: "Hell Bear",
    keywords: [
      "Mutant",
      "Beast",
      "Hellborn"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
      "Ferocious Attack – Moves through other models and Re-targets each turn, moving to end next to as many Heroes as possible. Uses its full Combat to attack every adjacent Hero.",
      "Terrifying Claws – Hell Bear Melee To Hit rolls of 6+ ignore Defense. In addition, a natural Hero Defense roll of 1 against any Hell Bear Hit adds an extra +2 Damage to that Hit (even if the 1 is Re-rolled).",
      "Monstrous Rage – A Hell Bear Heals 1 Wound for every Hit assigned to it (before that Hit is resolved).",
      "Tough – Immune to Critical Hits"
    ],
    eliteAbilities: [
      "Chilling Roar – Hell Bear Horror Hits now do 2 Sanity Damage each.",
      "Jagged Claws – Hell Bear Combat Hits are +2 Damage and ignore Armor.",
      "Thick Fur – Gains an extra +4 Health per Hero.",
      "Hellborn Wrath – +2 Combat and +1 Damage",
      "Corrupted – For every 4 Wounds a Hero takes from a Hell Bear's Attack they also takes 1 Corruption Hit.",
      "Dark Stone Rage – At the start of each turn of the Fight, place 1 Dark Stone marker next to each Hell Bear. For each Dark Stone marker on a Hell Bear, gains +1 Move and +1 Combat. When defeated, the Hero that did the last Wound may gain this Dark Stone."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: "8 +2 per Hero",
        xp: "10+5"
      },
      brutal: {
        combat: 5,
        damage: 5,
        defense: 3,
        health: "12 +3 per Hero",
        xp: "15+5",
        escape: "4+",
        eliteAbilities: [
          "Chilling Roar – Hell Bear Horror Hits now do 2 Sanity Damage each.",
          "Jagged Claws – Hell Bear Combat Hits are +2 Damage and ignore Armor.",
          "Thick Fur – Gains an extra +4 Health per Hero.",
          "Fury Unleashed – Anytime a Hero fails an Escape test for a Hell Bear, that Hell Bear makes an immediate free Melee Attack against that Hero.",
          "Corrupted – For every 4 Wounds a Hero takes from a Hell Bear's Attack they also takes 1 Corruption Hit.",
          "Dark Stone Rage – At the start of each turn of the Fight, place 1 Dark Stone marker next to each Hell Bear. For each Dark Stone marker on a Hell Bear, gains +1 Move and +1 Combat. When defeated, the Hero that did the last Wound may gain this Dark Stone."
        ]
      }
    }
  },
  {
    name: "Hell Cannon",
    keywords: [
      "Undead",
      "Artillery",
      "Lost Army"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 1,
    move: 2,
    escape: "2+",
    toHit: {
      melee: null,
      ranged: "5+"
    },
    abilities: [
      "Fear (4) – A Hero starting their Activation adjacent takes 4 Horror Hits.",
      "Artillery – The Hell Cannon follows the rules for Ranged Enemies.",
      "Hell Cannon – Ranged Attack: Range Any, Shots *, Damage Peril Die *If there are adjacent Heroes, fires Grape Shot, doing D6 Wounds, ignoring Defense, to each of them. Otherwise, fires a Cannon Ball, as detailed on the Cannon reference card.",
      "Siege Weapon – If the Hell Cannon has no Targets in Line of Sight for its Attack, draw a Growing Dread card and add it to the stack instead.",
      "Tough Crew – Immune to Critical Hits unless the attacker is adjacent."
    ],
    eliteAbilities: [
      "Crack Team – +2 Initiative",
      "Veteran Crew – Range To Hit is now 4+.",
      "Reinforced Carriage – +5 Health",
      "Spectral Skull Shot – Any time a Hero takes Damage from the Hell Cannon, they also take D6 Horror Hits.",
      "Bone Shards – The Hell Cannon's Grape Shot at adjacent Heroes now does Peril Die Damage instead.",
      "Back From Hell – The Hell Cannon's Cannon Balls now do Peril Die+3 Damage, ignoring Defense and Armor instead."
    ],
    stats: {
      normal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 15,
        xp: "15+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: "Peril"
        }
      },
      brutal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 25,
        xp: "20+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: "Peril+3"
        },
        abilities: [
          "Fear (4) – A Hero starting their Activation adjacent takes 4 Horror Hits.",
          "Artillery – The Hell Cannon follows the rules for Ranged Enemies.",
          "Hell Cannon – Ranged Attack: Range Any, Shots *, Damage Peril Die+3 *If there are adjacent Heroes, fires Grape Shot, doing D6 Wounds, ignoring Defense, to each of them. Otherwise, fires a Cannon Ball, as detailed on the Cannon reference card.",
          "Siege Weapon – If the Hell Cannon has no Targets in Line of Sight for its Attack, draw a Growing Dread card and add it to the stack instead.",
          "Tough Crew – Immune to Critical Hits unless the attacker is adjacent."
        ],
        eliteAbilities: [
          "Crack Team – +2 Initiative",
          "Veteran Crew – Range To Hit is now 4+.",
          "Reinforced Carriage – +5 Health",
          "Ghost Shot – Any time a Hero takes Damage from the Hell Cannon, they also take Peril Die Horror Hits.",
          "Bone Shards – The Hell Cannon's Grape Shot at adjacent Heroes now does Peril Die Damage instead.",
          "Fury From Hell – The Hell Cannon's Cannon Balls now do 2 Peril Dice Damage, ignoring Defense and Armor instead."
        ]
      }
    }
  },
  {
    name: "Hell Vermin",
    keywords: [
      "Mutant",
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Corruption Bite – Hell Vermin Combat To Hit rolls of 6 also do 1 Corruption Hit to the Hero.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Hissing Heads – Hell Vermin Melee To Hit is now 3+.",
      "Shadow Scurry – Hell Vermin are now +2 Defense against Ranged Attacks (not including Explosives).",
      "Fleshy Boiils – +5 Health",
      "Void Fleas – Heroes on the same Map Tile cannot Recover Grit.",
      "Rancid Breath – Hell Vermin are now Fear (3).",
      "Vile Corruption – The Corruption Bite ability now causes D3 Corruption Hits."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 4,
        defense: 2,
        health: 13,
        xp: "10+5"
      },
      brutal: {
        combat: 3,
        damage: 6,
        defense: 2,
        health: 18,
        xp: "20+5",
        initiative: 7,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Third Head – +2 Combat",
          "Shadow Scurry – Hell Vermin are now +2 Defense against Ranged Attacks (not including Explosives).",
          "Spiked Tail – Any time an adjacent Hero rolls a 1 on a Defense roll, that Hero immediately takes 3 Wounds, ignoring Defense.",
          "Void Fleas – Heroes on the same Map Tile cannot Recover Grit.",
          "Rancid Breath – Hell Vermin are now Fear (3).",
          "Vile Corruption – The Corruption Bite ability now causes D3 Corruption Hits."
        ]
      }
    }
  },
  {
    name: "HellBats",
    keywords: [
      "Demon",
      "Void"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: 12,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Flight – HellBats move through other models and change targets each turn.",
      "Nightmarish – For every Hit done by a HellBat, the Hero also takes 1 Horror Hit."
    ],
    eliteAbilities: [
      "Tenacious – HellBats are now Escape 5+.",
      "Shrieking – HellBat Nightmarish Horror Hits now do 2 Damage each.",
      "Shadow Wings – +2 Defense",
      "Barbed Tail – +1 Combat.",
      "Armored Scales – +2 Health",
      "Razor Wings – HellBat Combat Hits now do 3 Damage each."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 1,
        defense: 2,
        health: 1,
        xp: "10"
      },
      brutal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 2,
        xp: "20",
        initiative: 7,
        abilities: [
          "Flight – HellBats move through other models and change targets each turn.",
          "Nightmarish – For every Hit done by a HellBat, the Hero also takes 1 Horror Hit.",
          "Shrieking – HellBat Horror Hits do 2 Sanity Damage each."
        ],
        eliteAbilities: [
          "Tenacious – HellBats are now Escape 5+.",
          "Barbed Tail – +1 Combat.",
          "Shadow Wings – +1 Defense",
          "Void Infection – Any Hero that takes 1 or more wounds from a HellBat also takes 1 Corruption Hit.",
          "Dark Stone Theft – Any Hero that takes 1 or more wounds from a HellBat must also discard a Dark Stone on the D6 roll of 1 or 2.",
          "Fluttering Swarm (Tough) – HellBats are immune to Critical Hits."
        ]
      }
    }
  },
  {
    name: "Hellborn Marauders",
    keywords: [
      "Viking",
      "Hellborn",
      "Ruthless"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Undying Hate – Hellborn Marauders gain +1 Combat for every adjacent Hero.",
      "Aggressive Assault – Hellborn Marauder Melee To Hit rolls of 6+ count as 3 Hits each.",
      "Marauder Shields – Immune to Critical Hits from adjacent Heroes.",
      "Retribution (2) – Whenever an adjacent Hero assigns a Hit to this Enemy, it deals 2 basic Hits back to that Hero (1 Damage each)."
    ],
    eliteAbilities: [
      "Blazing Eyes – Hellborn Marauder Combat Hits are +1 Damage",
      "Ruthless Raiders – +2 Move and Melee To Hit is now 3+.",
      "Burning Axes – +2 Combat",
      "The Black Mark – +3 Health",
      "Frenzy – Hellborn Marauders now make their full Melee Attack against every adjacent Hero.",
      "Hell Rune Shields – +1 Defense and Retribution Hits do +1 Damage each."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 2,
        defense: 3,
        health: 5,
        xp: "25"
      },
      brutal: {
        combat: 6,
        damage: 2,
        defense: 3,
        health: 8,
        xp: "35",
        initiative: 6,
        abilities: [
          "Undying Hate – Hellborn Marauders gain +1 Combat for every adjacent Hero.",
          "Aggressive Assault – Hellborn Marauder Melee To Hit rolls of 6+ count as 3 Hits each.",
          "Marauder Shields – Immune to Critical Hits from adjacent Heroes.",
          "Retribution (3) – Whenever an adjacent Hero assigns a Hit to this Enemy, it deals 3 basic Hits back to that Hero (1 Damage each)."
        ],
        eliteAbilities: [
          "Blazing Eyes – Hellborn Marauder Combat Hits are +1 Damage",
          "Ruthless Raiders – +2 Move and Melee To Hit is now 3+.",
          "Hellborn Blades – +3 Combat",
          "The Burning Mark – +4 Health",
          "Frenzy – Hellborn Marauders now make their full Melee Attack against every adjacent Hero.",
          "Hell Rune Shields – +1 Defense and Retribution Hits do +1 Damage each."
        ]
      }
    }
  },
  {
    name: "Hellfire Succubi",
    keywords: [
      "Demon",
      "Cynder"
    ],
    world: "Caverns of Cynder",
    Size: "Medium",
    initiative: 8,
    move: 7,
    escape: "5+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Vicious Claws – Heroes are -1 to their Defense rolls against Hellfire Succubi Combat Hits (ie - Defense 4+ would need to roll 5 or higher to save).",
      "Hellfire Demons – Hellfire Succubi are immune to Hellfire and Burning Markers.",
      "Femme Fatales – Hellfire Succubi are immune to Critical Hits from Male Heroes and are +1 Combat when targeting Female Heroes."
    ],
    eliteAbilities: [
      "Pure Evil – Hellfire Succubi Combat Hits are now +2 Damage",
      "Barbed Tail – Hellfire Succubi To Hit rolls of 5 or 6 now ignore Defense.",
      "Hypnotic Sway – +1 Defense",
      "Soulless Eyes – +5 Health",
      "Wreathed in Flame – +1 Initiative and any Hero ending their move adjacent to one or more Hellfire Succubi must pass an Agility 5+ test or immediately take D3 Burning Markers.",
      "Unholy Spite – +1 Combat and all Holy Heroes ending their Move on the same Map Tile as one or more Hellfire Succubi take D3 Corruption Hits. Also, any time a Preacher/Nun Hero successfully casts a Sermon, they take D6 Corruption Hits."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 7,
        xp: "35"
      },
      brutal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 12,
        xp: "50",
        initiative: 9,
        eliteAbilities: [
          "Pure Evil – Hellfire Succubi Combat Hits are now +2 Damage",
          "Barbed Tail – Hellfire Succubi To Hit rolls of 5 or 6 now ignore Defense.",
          "Hypnotic Sway – +1 Defense",
          "Soulless Hunger – +8 Health",
          "Wreathed in Flame – +1 Initiative and any Hero ending their move adjacent to one or more Hellfire Succubi must pass an Agility 5+ test or immediately take D3 Burning Markers.",
          "Unholy Spite – +1 Combat and all Holy Heroes ending their Move on the same Map Tile as one or more Hellfire Succubi take D3 Corruption Hits. Also, any time a Preacher/Nun Hero successfully casts a Sermon, they take D6 Corruption Hits."
        ]
      }
    }
  },
  {
    name: "Hungry Dead",
    keywords: [
      "Undead"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 1,
    move: 2,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (1) – A Hero starting their Activation adjacent automatically takes 1 Horror Hit."
    ],
    eliteAbilities: [
      "Bloated – +2 Health",
      "Ravenous – +2 Combat",
      "Recently Dead – Hungry Dead are now Move 3 and Initiative 3.",
      "Resiliant – +1 Defense",
      "Stench of Death – All Heroes on the same Map Tile as one or more Hungry Dead or Corpse Piles are now -1 on all of their To Hit rolls (natural rolls of 6 still count as Critical Hits).",
      "Rotten Evil – All Hungry Dead are now Fear (2)."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 3,
        defense: 4,
        health: 1,
        xp: "20"
      },
      brutal: null
    }
  },
  {
    name: "Lava Men",
    keywords: [
      "Construct",
      "Cynder"
    ],
    world: "Caverns of Cynder",
    Size: "Large",
    initiative: 3,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Burning Touch – Lava Men To Hit rolls of 6 also immediately add a Burning Marker to the Hero.",
      "Molten Body – Immune to Critical Hits from Ranged Attacks.",
      "Made From Lava – At the start of their Activation, Lava Men heal 1 Wound for every Lava Space adjacent to them (as well as the space they are in). Lava Men are immune to Burning Markers."
    ],
    eliteAbilities: [
      "Flaming Fists – Lava Men Melee Hits are now +3 Damage.",
      "Ambassadors of Hell – Lava Men gain +1 Combat if their target has one or more Corruption Points, and +1 Combat for each Mutation their target has.",
      "Heat Shimmer – Armor 5+",
      "Lava Explosion – When a Lava Man is killed, every adjacent Hero takes D6 Wounds, ignoring Defense.",
      "Lava Eruption – At the start of their Activation, roll a D6 for each Lava Man. On the roll of 1 or 2, it will immediately make an extra Ranged Attack against a Random Hero within Range, before activating as normal. Range 8, Shots 1, Damage - D6+2",
      "Lava Eruption – At the start of their Activation, roll a D6 for each Lava Man. On the roll of 1 or 2, it will immediately make an extra Ranged Attack against a Random Hero within Range, before activating as normal. Range 8, Shots 1, Damage - D6+2"
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 10,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 4,
        damage: 6,
        defense: 3,
        health: 18,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        },
        initiative: 5,
        abilities: [
          "Burning Fists – Lava Men To Hit rolls of 6 also immediately add D3 Burning Markers to the Hero.",
          "Molten Body – Immune to Critical Hits from Ranged Attacks.",
          "Made From Lava – At the start of their Activation, Lava Men heal 1 Wound for every Lava Space adjacent to them (as well as the space they are in). Lava Men are immune to Burning Markers.",
          "Ambassadors of Hell – Lava Men gain +1 Combat if their target has one or more Corruption Points, and +1 Combat for each Mutation their target has."
        ],
        eliteAbilities: [
          "Vengeance of Beli'al – Lava Men Melee To Hit is now 3+",
          "Hardened Lava Rock – +6 Health",
          "Heat Shimmer – Armor 5+",
          "Lava Explosion – When a Lava Man is killed, every adjacent Hero takes D6 Wounds, ignoring Defense.",
          "Lava Eruption – At the start of their Activation, roll a D6 for each Lava Man. On the roll of 1 or 2, it will immediately make an extra Ranged Attack against a Random Hero within Range, before activating as normal. Range 12, Shots 2, Damage - 2D6",
          "Lava Eruption – At the start of their Activation, roll a D6 for each Lava Man. On the roll of 1 or 2, it will immediately make an extra Ranged Attack against a Random Hero within Range, before activating as normal. Range 12, Shots 2, Damage - 2D6"
        ]
      }
    }
  },
  {
    name: "The Lost Army",
    keywords: [
      "Undead",
      "Soldier",
      "Lost Army"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 2,
    move: 2,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: "5+"
    },
    abilities: [
      "Shootout, Formation",
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Battle Line – While In Formation, a Lost Army model is Armor 5+ and only makes a Retreat move on the roll of 6 (instead of the normal 4, 5, or 6)",
      "Hell Musket Volley – Ranged Attack: Range 10, Shots *, Damage 1 *Shots equal to the number of Lost Army Soldiers in Line of Sight to the target."
    ],
    eliteAbilities: [
      "Bayonet Line – Lost Army Combat Hits are +2 Damage for each other Lost Army Enemy adjacent to them.",
      "First Company – Lost Army are now Range To Hit 4+ and +1 Health",
      "Veterans of the Alamo – +3 Health",
      "Cold Efficiency – +1 Combat, and +1 Damage with the Hell Musket Volley",
      "Siege Gear – Lost Army are now Armor 4+ while In Formation.",
      "Burning Skulls – Lost Army are now Fear (3) and, due to their terrifying cackle, any time a Hero on the same Map Tile as one or more Lost Army models would Recover a Grit, roll a D6. That Grit is not Recovered on the roll of 1, 2, or 3."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 6,
        defense: 4,
        health: 3,
        xp: "30",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: 1
        }
      },
      brutal: {
        combat: 2,
        damage: 8,
        defense: 4,
        health: 5,
        xp: "50",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: 2
        },
        abilities: [
          "Shootout, Formation",
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "Battle Line – While In Formation, a Lost Army model is Armor 5+ and only makes a Retreat move on the roll of 6 (instead of the normal 4, 5, or 6)",
          "Hell Musket Volley – Ranged Attack: Range 10, Shots *, Damage 2 *Shots equal to the number of Lost Army Soldiers in Line of Sight to the target."
        ]
      }
    }
  },
  {
    name: "The Lost Marshals",
    keywords: [
      "Undead",
      "Outlaw"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 2,
    move: 4,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Gritty – Critical Hits only reduce a Lost Marshal to Defense 2 (rather than 0).",
      "Rusty Shotguns – Ranged Attack: Range 5, Shots 1, Damage 5 Uses the D8 To Hit",
      "Tarnished Tin – A Lost Marshal is +1 Shot for each Wound it currently has.",
      "XP – +5 if Law"
    ],
    eliteAbilities: [
      "Dead Eye Shots – Lost Marshal Ranged To Hit rolls of 6+ add +3 Damage to the Hit.",
      "Ruthless Outlaws – Gains Terror (1) - Any Hero starting on the same Map Tile automatically takes 1 Horror Hit. This is in addition to their normal Fear (2) - so if adjacent, take 3 Horror Hits.",
      "Quickdraw – In their first Fight Round, Lost Marshals are Initiative 6 and +2 Shots with their Ranged Attacks.",
      "Rotten Bodies – +4 Health and Heals 1 wound at the start of each turn.",
      "Undead Justice – Lost Marshal Attacks are +1 Damage for each Corruption Point the target currently has.",
      "Wanted! – At the start of the Fight, mark 1 Random Hero as Wanted by the Lost Marshals. That Hero is -1 Defense against their Attacks."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 3,
        defense: 4,
        health: 5,
        xp: "55",
        ranged: {
          toHit: "4+",
          shots: 1,
          damage: 5
        }
      },
      brutal: {
        combat: 2,
        damage: 5,
        defense: 4,
        health: 9,
        xp: "65",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 6
        },
        initiative: 3,
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Shootout",
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "Gritty – Critical Hits only reduce a Lost Marshal to Defense 2 (rather than 0).",
          "Dead Eye Shots – Undead Outlaw Ranged To Hit rolls of 6+ add +3 Damage to the Hit.",
          "Rusty Shotguns – Ranged Attack: Range 5, Shots 2, Damage 6 Uses the D8 To Hit",
          "Tarnished Tin – A Lost Marshal is +1 Shot for each Wound it currently has.",
          "XP – +5 if Law"
        ],
        eliteAbilities: [
          "Grave Dead – +1 Combat and Shootout is replaced with Assault.",
          "Ruthless Outlaws – Gains Terror (1) - Any Hero starting on the same Map Tile automatically takes 1 Horror Hit. This is in addition to their normal Fear (2) - so if adjacent, take 3 Horror Hits.",
          "Quickdraw – In their first Fight Round, Lost Marshals are Initiative 6 and +2 Shots with their Ranged Attacks.",
          "Rotten Bodies – Regeneration (2) Heals 2 wounds at the start of each turn.",
          "Undead Justice – Lost Marshal Attacks are +1 Damage for each Corruption Point the target currently has.",
          "Wanted! – At the start of the Fight, mark 1 Random Hero as Wanted by the Lost Marshals. That Hero is -1 Defense against their Attacks."
        ]
      }
    }
  },
  {
    name: "Lumia Vampires",
    keywords: [
      "Undead",
      "Vampire",
      "Old World"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 7,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Flight – Moves through other models and changes targets each turn.",
      "Hex Hits – Lumia Vampire Combat Hits are Hex Hits, using Willpower to save against instead of Defense.",
      "Vampiric Bite – Lumia Vampire To Hit rolls of 6+ ignore Defense/Willpower, and roll a further D6. If this roll is also 6+, the Hero gains a Bitten marker.",
      "Won't Stay Dead (Regeneration) – When killed, place a black Cursed Body marker in the space. At the start of each turn during a Fight, roll a D6 for each Lumia Vampire and Cursed Body marker. On the roll of 1 or 2, it heals that many Wounds (A black Cursed Body will flip to its red side. A red Cursed Body will convert back to a Lumia Vampire with 1 or 2 Health)."
    ],
    eliteAbilities: [
      "Cursed Amulets – Lumia Vampires now have Armor 5+.",
      "Wicked Determination – Melee To Hit is now 3+.",
      "Wretchedly Corrupt – +2 Health and +2 Damage",
      "Vampire Hunger – +1 Combat and now uses the D8 for the Vampiric Bite roll.",
      "Tainted Touch – Whenever a Hero takes 1 or more Wounds from Lumia Vampire Combat Hits, that Hero also takes 1 Corruption Hit with -1 to the Willpower save.",
      "Fast Healing – Won't Stay Dead now heals twice the amount rolled. (2 or 4)."
    ],
    stats: {
      normal: {
        combat: 5,
        damage: 2,
        defense: 4,
        health: 4,
        xp: "10+5"
      },
      brutal: {
        combat: 5,
        damage: 4,
        defense: 4,
        health: 7,
        xp: "15+5",
        initiative: 6,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Cursed Amulets – Lumia Vampires now have Armor 5+.",
          "Wicked Ways – A Hero with a Bitten marker (or a Vampire Hero), is -1 on their To Hit rolls assigned to a Lumia Vampire (rolls of 6+ may still count as a Critical Hit).",
          "Silver Nails – +1 Combat. Lumia Vampire Combat Hits are -1 to any Armor and Cover rolls the Hero has.",
          "Vampire Hunger – +1 Combat and now uses the D8 for the Vampiric Bite roll.",
          "Tainted Touch – Whenever a Hero takes 1 or more Wounds from Lumia Vampire Combat Hits, that Hero also takes 1 Corruption Hit with -1 to the Willpower save.",
          "Fast Healing – Won't Stay Dead now heals twice the amount rolled. (2 or 4)."
        ]
      }
    }
  },
  {
    name: "Magma Giant",
    keywords: [
      "Construct",
      "Cynder"
    ],
    world: "Caverns of Cynder",
    Size: "Extra Large",
    initiative: 3,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "6+"
    },
    abilities: [
      "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile takes 2 Horror Hits.",
      "Hardening Surface – During each Hero's Activation, this Enemy's Defense is +1 for each successive Hit assigned to it after the first (until end of that Activation). Immune to Burning Markers.",
      "Massive Fists – This Enemy uses the D8 for its To Hit rolls.",
      "Burning Smash – This Enemy's Melee To Hit rolls of 7+ ignore Defense and also add a Burning marker to the target, as well as any other Heroes adjacent to it.",
      "Towering – Moves through other models.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Spews Lava – At the start of this Enemy's Activation, roll a D6. On the roll of 4+, it makes a free Ranged Attack at a Random Hero within Range 10 and Line of Sight. Roll once To Hit and for Bounce (like Dynamite). Wherever the shot lands, place a Lava Space marker in that space and D3 Random adjacent spaces. Then, every Hero in a Lava Space must pass an Agility 6+ test or take D8 Wounds, ignoring Defense. This Elite ability may be taken multiple times. If so, roll for each.",
      "Spews Lava – At the start of this Enemy's Activation, roll a D6. On the roll of 4+, it makes a free Ranged Attack at a Random Hero within Range 10 and Line of Sight. Roll once To Hit and for Bounce (like Dynamite). Wherever the shot lands, place a Lava Space marker in that space and D3 Random adjacent spaces. Then, every Hero in a Lava Space must pass an Agility 6+ test or take D8 Wounds, ignoring Defense. This Elite ability may be taken multiple times. If so, roll for each.",
      "Churning Core – +20 Health",
      "Burning Rage – +1 Combat and +1 Damage on Combat Hits.",
      "Swift Flow – +1 Initiative and +2 Move",
      "Sizzling Touch – The Burning Smash ability now deals D3 Burning markers to each Hero affected, instead of only 1."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 3,
        health: "25 +5 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "6+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: "40 +5 per Hero",
        xp: "20+5",
        ranged: {
          toHit: "6+",
          shots: null,
          damage: null
        },
        initiative: 4,
        move: 8,
        abilities: [
          "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile takes 2 Horror Hits.",
          "Hardening Surface – During each Hero's Activation, this Enemy's Defense is +1 for each successive Hit assigned to it after the first (until end of that Activation). Immune to Burning Markers.",
          "Massive Fists – This Enemy uses the D8 for its To Hit rolls.",
          "Burning Smash – This Enemy's Melee To Hit rolls of 7+ ignore Defense and also add D3 Burning markers to the target, as well as any other Heroes adjacent to it.",
          "Towering – Moves through other models.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Spews Lava – At the start of this Enemy's Activation, roll a D6. On the roll of 4+, it makes a free Ranged Attack at a Random Hero within Range 10 and Line of Sight. Roll once To Hit and for Bounce (like Dynamite). Wherever the shot lands, place a Lava Space marker in that space and D3 Random adjacent spaces. Then, every Hero in a Lava Space must pass an Agility 6+ test or take D8 Wounds, ignoring Defense. This Elite ability may be taken multiple times. If so, roll for each.",
          "Spews Lava – At the start of this Enemy's Activation, roll a D6. On the roll of 4+, it makes a free Ranged Attack at a Random Hero within Range 10 and Line of Sight. Roll once To Hit and for Bounce (like Dynamite). Wherever the shot lands, place a Lava Space marker in that space and D3 Random adjacent spaces. Then, every Hero in a Lava Space must pass an Agility 6+ test or take D8 Wounds, ignoring Defense. This Elite ability may be taken multiple times. If so, roll for each.",
          "Churning Core – +20 Health",
          "Incendiary Rage – +1 Combat and +1 Damage on Combat Hits.",
          "Unstoppable Flow – +1 Initiative and +2 Move",
          "Melting Touch – The Burning Smash ability now deals 3 Burning markers to each Hero affected, instead of D3."
        ]
      }
    }
  },
  {
    name: "Necronauts",
    keywords: [
      "Undead",
      "Derelict Ship"
    ],
    world: "Derelict Ship",
    Size: "Medium",
    initiative: 2,
    move: 3,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Terror (1) – A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit.",
      "Endurance (2) – This Enemy cannot take more than 2 Wounds from any single Hit (extra Damage is wasted).",
      "Nightmarish – For every Hit done by a Necronaut, the Hero also takes 1 Horror Hit."
    ],
    eliteAbilities: [
      "Cold Hunger – Necronaut Combat Hits are +1 Damage for every full 2 Sanity Damage the target had at the start of the attack.",
      "Tangling Hoses – Adjacent Heroes cannot get Critical Hits.",
      "Heavy Enviro-suits – +3 Health and immune to damage from Explosives.",
      "Death Grip – Necronauts are now Escape 6+ and +1 Combat.",
      "Jagged Helmets – Necronaut Melee To Hit rolls of 6 now cause a Bleeding Marker in addition to the normal Damage.",
      "Forgotten Mission – Necronauts prioritize targets based on highest Hero Level followed by whoever currently has the most XP at that Hero Level. They also get +X Combat, where X is the target's Hero Level."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: 4,
        health: 5,
        xp: "15+5"
      },
      brutal: {
        combat: 3,
        damage: 5,
        defense: 4,
        health: 8,
        xp: "20+5",
        escape: "6+",
        abilities: [
          "Terror (1) – A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit.",
          "Endurance (2) – This Enemy cannot take more than 2 Wounds from any single Hit (extra Damage is wasted).",
          "Very Nightmarish – For every Hit done by a Necronaut, the Hero also takes 2 Horror Hits.",
          "Heavy Enviro-suits – Necronauts are immune to damage from Explosives."
        ],
        eliteAbilities: [
          "Cold Hunger – Necronaut Combat Hits are +1 Damage for every full 2 Sanity Damage the target had at the start of the attack.",
          "Tangling Hoses – Adjacent Heroes cannot get Critical Hits.",
          "Paralyzing Fear – Heroes that take 1 or more Sanity Damage from the Necronauts' Terror during their Activation, also gain 1 Stunned marker.",
          "Ravenous – Necronauts are now Melee To Hit 3+.",
          "Jagged Helmets – Necronaut Melee To Hit rolls of 6 now cause a Bleeding Marker in addition to the normal Damage.",
          "Forgotten Mission – Necronauts prioritize targets based on highest Hero Level followed by whoever currently has the most XP at that Hero Level. They also get +X Combat, where X is the target's Hero Level."
        ]
      }
    }
  },
  {
    name: "Night Terrors",
    keywords: [
      "Demon"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "5+",
      ranged: null
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits."
    ],
    eliteAbilities: [
      "Transfixing Stare – Escape 6+.",
      "Gibbering Nightmare – Terror (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
      "Brutes – +6 Health.",
      "Soul Drain – All Night Terror Hits and Horror Hits are now Damage +2.",
      "Regeneration (2) – Heals 2 wounds at the start of each turn.",
      "Hunters – Night Terror Melee To Hit is now 4+."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 3,
        health: 12,
        xp: "10+5"
      },
      brutal: {
        combat: 4,
        damage: 4,
        defense: 3,
        health: 20,
        xp: "20+5",
        initiative: 4,
        escape: "5+",
        abilities: [
          "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Soul Drain – Night Terror Horror Hits do 3 Sanity Damage each.",
          "Claws – Night Terror Combat Hits count as 2 Hits each."
        ],
        eliteAbilities: [
          "Hunters – Night Terror Melee To Hit is now 4+.",
          "Gibbering Nightmare – Terror (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
          "Regeneration (2) – Heals 2 wounds at the start of each turn.",
          "Hulking – +1 Defense.",
          "Bash – Any Hero wounded by a Night Terror is moved 2 spaces in a Random direction (use Dynamite Bounce chart).",
          "Hunters – Night Terrors are now Initiative 5."
        ]
      }
    }
  },
  {
    name: "Nightshade Spiders",
    keywords: [
      "Beast",
      "Void",
      "Forest of the Dead"
    ],
    world: "OtherWorld: Forest of the Dead",
    Size: "Small",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).",
      "Nightshade Toxin – Whenever a Hero rolls a 1 To Hit while adjacent to 1 or more Nightshade Spiders, they take D3 Wounds, ignoring Defense and Armor."
    ],
    eliteAbilities: [
      "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
      "Void Venom – Any Hero that takes one or more Wounds from Spider Combat Hits during the Turn gains a Void Venom marker.",
      "Bright Colors – Once per Attack, a Hero must Re-roll their highest successful To Hit roll assigned to a Spider.",
      "Hardened Shells – +2 Defense.",
      "Forest Webbing – Spider To Hit rolls of 6+ also give the target a Webbed marker if they take any Wounds from the Hit.",
      "Deadly Venom – Spider Combat Hits are +2 Damage."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 0,
        health: 3,
        xp: "15"
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 0,
        health: 5,
        xp: "20",
        initiative: 7
      }
    }
  },
  {
    name: "Ol 'One Eye' Jackson",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistol – Ranged Attack: Range 8, Shots 2, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
      "Void Eye – At the start of each turn, one Random Hero in Ol 'One Eye' Jackson's Line of Sight takes D6 Corruption Hits.",
      "Band of Misfits – All other Scafford models in this Fight are +2 Health and +2 Combat. This effect persists even if Ol 'One Eye' Jackson is killed."
    ],
    eliteAbilities: [
      "Rejected Son – +5 Health and Melee To Hit rolls of 6+ do +3 Damage.",
      "Writhing Tentacle Mass – +1 Defense and +3 Health",
      "Need for Approval – Ol One Eye loses Shootout but gains Assault. He now prioritizes his targets based on the Hero with the lowest current Health.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Unstable Mutant – At the start of each turn, draw a Hideous Mutation card to play on Ol One Eye. The effects of that card only last until the end of the turn.",
      "\"Look into my EYE!!!\" – Void Eye now does 2D6 Horror Hits in addition to the Corruption Hits."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 2,
        defense: 4,
        health: 10,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 5,
        health: 23,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: 4,
          damage: 3
        },
        abilities: [
          "Shootout",
          "Scafford Pistol – Ranged Attack: Range 8, Shots 4, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
          "Void Eye – At the start of each turn, one Random Hero in Ol 'One Eye' Jackson's Line of Sight takes Peril Die Corruption Hits.",
          "Band of Misfits – All other Scafford models in this Fight are +4 Health and +2 Combat. This effect persists even if Ol 'One Eye' Jackson is killed."
        ],
        eliteAbilities: [
          "Rejected Son – +10 Health and Melee To Hit rolls of 6+ do +6 Damage.",
          "Regeneration (D8) – Heals D8 Wounds at the start of each turn.",
          "\"I've got ma' Eye on you\" – Heroes within 3 spaces of Ol One Eye cannot get Critical Hits.",
          "Need for Approval – Ol One Eye loses Shootout but gains Assault. He now prioritizes his targets based on the Hero with the lowest current Health.",
          "Unstable Mutant – At the start of each turn, draw a Hideous Mutation card to play on Ol One Eye. The effects of that card only last until the end of the turn.",
          "\"Look into my EYE!!!\" – Void Eye now does 2D6 Horror Hits in addition to the Corruption Hits."
        ]
      }
    }
  },
  {
    name: "Order of the Crimson Hand",
    keywords: [
      "Cult",
      "Fanatic",
      "Crimson Hand"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "5+",
      ranged: "4+"
    },
    abilities: [
      "Assault",
      "Cult Rifle – Ranged Attack: Range 10, Shots 1, Damage 5",
      "Zealots – This Enemy does +1 Damage on all of its Combat Hits for each Wound marker it currently has.",
      "Endurance (3) – This Enemy cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).",
      "Sacred Artifact – At the start of the Fight, draw one Artifact card for this Enemy group. Each Crimson Hand gains +1 Health for every full $100 of value that Artifact is worth. When the Crimson Hand are defeated, roll a D6. On the roll of 5+, the Hero who killed the last model may take this Artifact."
    ],
    eliteAbilities: [
      "\"Long Live the Order! Shi Hai!\" – Order of the Crimson Hand now have Endurance (2) instead (no more than 2 Wounds per Hit).",
      "Cult Veterans – Melee To Hit is now 4+.",
      "Blessing of So'bat Kur – Tough (Immune to Critical Hits).",
      "Repeating Rifles – Crimson Hand are now +2 Shots with Ranged Attacks.",
      "Poisoned Weapons – Any Hero that takes one or more Wounds from Crimson Hand Combat Hits during the turn also gains a Poison marker.",
      "Ro'kal's Revenge – Draw 2 Artifacts for the Enemy Group, gaining extra Health for each. When the Enemy Group is defeated, the Hero that killed the second to last Enemy may roll for the lower value Artifact, keeping it on the roll of 5+."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 3,
        defense: 2,
        health: 3,
        xp: "30",
        ranged: {
          toHit: "4+",
          shots: 1,
          damage: 5
        }
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 2,
        health: 6,
        xp: "45",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: 6
        },
        initiative: 4,
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Assault",
          "Cult Rifle – Ranged Attack: Range 10, Shots 2, Damage 6",
          "Zealots – This Enemy does +1 Damage on all of its Combat Hits for each Wound marker it currently has.",
          "Endurance (3) – This Enemy cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).",
          "Sacred Artifact – At the start of the Fight, draw one Artifact card for this Enemy group. Each Crimson Hand gains +1 Health for every full $100 of value that Artifact is worth. When the Crimson Hand are defeated, roll a D6. On the roll of 5+, the Hero who killed the last model may take this Artifact."
        ],
        eliteAbilities: [
          "\"Long Live the Order! Shi Hai!\" – Order of the Crimson Hand now have Endurance (2) instead (no more than 2 Wounds per Hit).",
          "Fanatical Calling – +2 Combat",
          "Blessing of So'bat Kur – Tough (Immune to Critical Hits).",
          "Repeating Rifles – Crimson Hand are now +2 Shots with Ranged Attacks.",
          "Ritual Poison – Any time a Hero takes one or more Wounds from a Crimson Hand model's Combat Hits, they also gain a Poison marker.",
          "Ro'kal's Revenge – Draw 2 Artifacts for the Enemy Group, gaining extra Health for each. When the Enemy Group is defeated, the Hero that killed the second to last Enemy may roll for the lower value Artifact, keeping it on the roll of 5+."
        ]
      }
    }
  },
  {
    name: "Rats Nest",
    keywords: [
      "Mutant",
      "Beast"
    ],
    world: "Mines",
    Size: "Extra Large",
    initiative: 0,
    move: 0,
    escape: "1+",
    toHit: {
      melee: null,
      ranged: null
    },
    abilities: [
      "Immobile – Rats Nest cannot be moved in any way.",
      "Dark Stone Radiation (1) – A Hero ending their Move adjacent to this Enemy takes 1 Corruption Hit.",
      "Spawner – At the end of each Fight Round, roll 3 dice for the Rats Nest. For each roll of 4+, place 1 new Scourge Rat adjacent to it. If there is no empty space to place the Scourge Rat, instead every Hero adjacent to the Rats Nest takes 1 Hit (Damage 3)."
    ],
    eliteAbilities: [
      "Thick Bedding – +8 Health",
      "Dark Stone Horde – Rats Nest is now Dark Stone Radiation (2) and at the end of the Fight, each Hero may collect D3-1 Dark Stone.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Fortified Bulk – +3 Defense against Ranged Attacks",
      "Squirming Mass – Rats Nest now spawns new Scourge Rats on rolls of 3+.",
      "Endless Stream – Rats Nest now rolls 4 dice each turn to spawn Scourge Rats."
    ],
    stats: {
      normal: {
        combat: 0,
        damage: 0,
        defense: 1,
        health: 12,
        xp: "10+5"
      },
      brutal: {
        combat: 0,
        damage: 0,
        defense: 2,
        health: 24,
        xp: "20+5",
        abilities: [
          "Immobile – Rats Nest cannot be moved in any way.",
          "Dark Stone Radiation (2) – A Hero ending their Move adjacent to this Enemy takes 2 Corruption Hits.",
          "Spawner – At the end of each Fight Round, roll 3 dice for the Rats Nest. For each roll of 4+, place 1 new Scourge Rat adjacent to it. If there is no empty space to place the Scourge Rat, instead every Hero adjacent to the Rats Nest takes 1 Hit (Damage 3)."
        ],
        eliteAbilities: [
          "Made of Gore – Terror (2) - Every Hero starting their Activation on the same Map Tile as Rats Nest takes 2 Horror Hits.",
          "Dark Stone Horde – Rats Nest is now Dark Stone Radiation (3) and at the end of the Fight, each Hero may collect D3 Dark Stone.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Fortified Bulk – +3 Defense against Ranged Attacks",
          "Squirming Mass – Rats Nest now spawns new Scourge Rats on rolls of 3+.",
          "Endless Stream – Rats Nest now rolls 4 dice each turn to spawn Scourge Rats."
        ]
      }
    }
  },
  {
    name: "Rifle Bandits",
    keywords: [
      "Outlaw"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Shootout",
      "Bandit Rifles – Ranged Attack: Range 12, Shots 2, Damage 4",
      "Hail of Bullets – Bandit Ranged To Hit rolls of 6 cause 3 Hits each."
    ],
    eliteAbilities: [
      "Rustlers – +5 Health",
      "Heavy Dusters – +1 Defense and +2 Health",
      "Thieves – +2 Initiative. Also, any Hero that takes one or more wounds from an adjacent Bandit must lose 1 Dark Stone or $100.",
      "Dark Stone Sights – Bandits are +2 Shots with their Ranged Attack",
      "Cutthroats – All Bandit Attacks are now Damage +1",
      "Gunfighters – Range To Hit is now 4+"
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 3,
        health: 3,
        xp: "15",
        ranged: {
          toHit: "5+",
          shots: 2,
          damage: 4
        }
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 3,
        health: 8,
        xp: "30",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 4
        },
        initiative: 6,
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Shootout",
          "Bandit Rifles – Ranged Attack: Range 12, Shots 3, Damage 4",
          "Hail of Bullets – Bandit Ranged To Hit rolls of 6 cause 3 Hits each."
        ],
        eliteAbilities: [
          "Trigger Happy – Bandit Ranged To Hit rolls of 6 now cause 5 Hits each (instead of only 3).",
          "Heavy Dusters – +1 Defense and +2 Health",
          "Thieves – +2 Initiative. Also, any Hero that takes one or more wounds from an adjacent Bandit must lose 1 Dark Stone or $100.",
          "\"You'll Never Take me Alive!\" – While Wounded, a Bandit gains +2 Shots.",
          "Cutthroats – All Bandit Attacks are now Damage +1",
          "Ruthless Gunfighters – Range To Hit is now 3+"
        ]
      }
    }
  },
  {
    name: "Samurai War Party",
    keywords: [
      "Rival",
      "Japanese",
      "Samurai"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Rival Specialties",
      "Battlefield Gear – Armor 5+",
      "Swordfighting – This Enemy's Melee To Hit rolls of 6+ ignore Defense.",
      "Feudal Grit – Once per Attack, this Enemy Re-rolls one of its missed To Hit rolls, and its Damage rolls of 1 or 2."
    ],
    eliteAbilities: [
      "Warrior's Discipline – Now Melee To Hit 3+",
      "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
      "Dark Stone Armor – +3 Health and Rival Enemy Armor may not be ignored.",
      "Daisho – +1 Combat and +1 Initiative",
      "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
      "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "D6",
        defense: 3,
        health: 12,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 3,
        damage: "Peril",
        defense: 3,
        health: 16,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        },
        initiative: 5,
        toHit: {
          melee: "3+",
          ranged: "4+"
        },
        abilities: [
          "Rival Specialties",
          "Battlefield Gear – Armor 4+ This Armor may not be ignored.",
          "Swordfighting – This Enemy's Melee To Hit rolls of 6+ ignore Defense.",
          "Feudal Grit – Once per Attack, this Enemy Re-rolls all of its missed To Hit rolls."
        ],
        eliteAbilities: [
          "Blade Masters – Anytime an adjacent Hero would roll a D8, they must use a normal D6 instead.",
          "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
          "Unflinching Assault – +4 Health",
          "Way of the Warrior – +2 Combat and +1 Initiative",
          "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
          "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
        ]
      }
    }
  },
  {
    name: "Sand Crabs",
    keywords: [
      "Beast",
      "Blasted Wastes"
    ],
    world: "Blasted Wastes",
    Size: "Large",
    initiative: 5,
    move: 6,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Fear (3) – A Hero starting their Activation adjacent automatically takes 3 Horror Hits.",
      "Sand Tunnels – Always Attacks from Ambush and moves through other models.",
      "Heavy Chiton Plating – Critical Hits only reduce this Enemy's Defense to 3 (rather than 0).",
      "Pinching Claws – This Enemy's Melee To Hit rolls of 6 ignore Defense and Armor."
    ],
    eliteAbilities: [
      "Tunnel Traps – In the first turn of an Attack, Sand Crabs are +5 Combat and erupt directly under the Heroes! Place Sand Crabs in the Heroes' space, instead of adjacent, pushing the Hero to an adjacent empty space (if none, Hero is not a valid target).",
      "Razor Sharp Claws – Sand Crab Combat Hits are now +2 Damage.",
      "Crusty Shells – +3 Health (may be increased multiple times)",
      "Crusty Shells – +3 Health (may be increased multiple times)",
      "Regeneration (2) – Heals 2 wounds at the start of each turn.",
      "Spitting Sulfur – Any time a Sand Crab needs to select a Target, roll a D6. On the roll of 4+, first spits boiling Sulfur at a Random Hero within Range: Range 4 Shots 2 Damage 5"
    ],
    stats: {
      normal: {
        combat: 5,
        damage: 2,
        defense: 5,
        health: 7,
        xp: "20+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 6,
        damage: 3,
        defense: 5,
        health: 10,
        xp: "25+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: null
        },
        initiative: 6,
        escape: "5+"
      }
    }
  },
  {
    name: "Scafford Gang",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistols – Ranged Attack: Range 8, Shots 2, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout)."
    ],
    eliteAbilities: [
      "Veterans of the War – +2 Health and +1 Initiative",
      "Rocky Skin – +1 Defense",
      "Dark Stone Greed – All Scafford Gang Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Ruthless Mutants – All Scafford Gang Attacks are now Damage +1",
      "Gunfighters – Range To Hit is now 3+"
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 5,
        xp: "25",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 10,
        xp: "40",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 3
        },
        initiative: 5,
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Shootout",
          "Scafford Pistols – Ranged Attack: Range 8, Shots 3, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout)."
        ],
        eliteAbilities: [
          "Repeating Pistols – Scafford Pistols are +2 Shots",
          "Rocky Skin – +1 Defense",
          "Dark Stone Greed – All Scafford Gang Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
          "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
          "Hideously Mutated – Add D3 Hideous Mutation cards to the Scafford Gang.",
          "Crazed! – +5 Health"
        ]
      }
    }
  },
  {
    name: "Scafford Highwaymen",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Assault, Scafford Gang",
      "Highwaymen Shotgun – Ranged Attack: Range 4, Shots 1, Damage Peril Die Uses the D8 To Hit",
      "Run 'n' Gun – When making a Ranged Attack, this Enemy rolls its full Shots against the target and every other Hero adjacent to the target.",
      "Robbers – A Hero loses $5 for every Wound they take from this Enemy's Combat Hits.",
      "Heavy Dusters – Armor 5+",
      "Slithering Tentacles (1) – Unless killed, this model heals 1 Wound at the end of every Attack that damaged it (or had at least 1 Hit assigned to it)."
    ],
    eliteAbilities: [
      "Stagecoach Hunters – +3 Health and +1 Shot with their Ranged Attack.",
      "Outlaw Armor – Now Armor 4+",
      "Stretchy Tentacle Limbs – Now Slithering Tentacles (2) which Heals 2 Wounds at the end of each Attack against them instead.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Ruthless Mutants – All Scafford Highwaymen Attacks are +1 Damage.",
      "Deadly Accurate – Range To Hit is now 3+ and their Ranged To Hit rolls of 6+ do 2 Peril Dice Damage instead."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 2,
        defense: 3,
        health: 5,
        xp: "35",
        ranged: {
          toHit: "4+",
          shots: 1,
          damage: "Peril"
        }
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 3,
        health: 10,
        xp: "45",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: "Peril"
        },
        toHit: {
          melee: "3+",
          ranged: "4+"
        },
        abilities: [
          "Assault, Scafford Gang",
          "Highwaymen Shotgun – Ranged Attack: Range 4, Shots 2, Damage Peril Die Uses the D8 To Hit",
          "Run 'n' Gun – When making a Ranged Attack, this Enemy rolls its full Shots against the target and every other Hero adjacent to the target.",
          "Robbers – A Hero loses $5 for every Wound they take from this Enemy's Combat Hits.",
          "Heavy Dusters – Armor 5+",
          "Slithering Tentacles (2) – Unless killed, this model heals 2 Wounds at the end of every Attack that damaged it (or had at least 1 Hit assigned to it)."
        ],
        eliteAbilities: [
          "Stagecoach Hitmen – +5 Health, also Armor 3+ during the first turn of a Fight.",
          "Outlaw Armor – Now Armor 4+",
          "Iron Tentacle Limbs – Now Slithering Tentacles (3) which Heals 3 Wounds at the end of each Attack against them instead.",
          "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
          "Vicious Mutants – All Scafford Highwaymen Attacks are +2 Damage.",
          "Deadly Accurate – Range To Hit is now 3+ and their Ranged To Hit rolls of 6+ do 2 Peril Dice Damage instead."
        ]
      }
    }
  },
  {
    name: "Scourge Rats",
    keywords: [
      "Mutant",
      "Beast"
    ],
    world: "Mines",
    Size: "Small",
    initiative: 8,
    move: 12,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Swarm – May move through other models and gains +1 Combat for each other adjacent Scourge Rat."
    ],
    eliteAbilities: [
      "Lunge – Scourge Rat Melee To Hit is now 2+.",
      "Shadow Scurry – Scourge Rats are now +2 Defense against Ranged Attacks (not including Explosives).",
      "Dark Stone Radiation (1) – A Hero ending their Move adjacent to this Enemy takes 1 Corruption Hit.",
      "Twin Tails – +2 Move and +1 Initiative.",
      "Two Heads – +1 Combat",
      "Plague Bite – A Hero that takes one or more Wounds from a Scourge Rat Combat Hit also gains a Poison Marker."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 3,
        defense: 1,
        health: 3,
        xp: "15"
      },
      brutal: {
        combat: 1,
        damage: 3,
        defense: 2,
        health: 5,
        xp: "25",
        initiative: 9,
        move: 14,
        abilities: [
          "Swarm – May move through other models and gains +1 Combat for each other adjacent Scourge Rat.",
          "Relentless – Adjacent Heroes may not use Grit."
        ],
        eliteAbilities: [
          "Lunge – Scourge Rat Melee To Hit is now 2+.",
          "Shadow Scurry – Scourge Rats are now +2 Defense against Ranged Attacks (not including Explosives).",
          "Dark Stone Radiation (1) – A Hero ending their Move adjacent to this Enemy takes 1 Corruption Hit.",
          "Razor Teeth – Scourge Rat Melee To Hit rolls of 6 ignore Defense.",
          "Two Heads – +1 Combat",
          "Plague Bite – A Hero that takes one or more Wounds from a Scourge Rat Combat Hit also gains a Poison Marker."
        ]
      }
    }
  },
  {
    name: "Seeker Drones",
    keywords: [
      "Robot",
      "Targa"
    ],
    world: "Targa Plateau",
    Size: "Medium",
    initiative: 6,
    move: 8,
    escape: "3+",
    toHit: {
      melee: null,
      ranged: "3+"
    },
    abilities: [
      "Flight – Moves through other models and changes targets each turn.",
      "Laying Down Fire – Instead of making a Melee Attack after moving, this Enemy makes its Ranged Attack at its target.",
      "Fusion Blasters – Ranged Attack: Range 6, Shots 4, Damage 1* *Each Fusion Blaster Hit gains +X Damage where X is the number of Fusion Blaster Hits the target took during this Attack.",
      "Flicker Shielding – This Enemy's Defense may not be ignored by Explosives or Hits from adjacent Heroes."
    ],
    eliteAbilities: [
      "Ornate Craftsmanship – +3 Health",
      "Dark Stone Explosion – When destroyed, any Hero within 2 spaces of the Seeker Drone immediately takes D6 Corruption Hits.",
      "Enhanced Targeting – Seeker Drone Ranged To Hit rolls of 6+ count as 2 Hits each.",
      "Darting Hover – Now has Cover 5+ (ignores each Hit on the D6 roll of 5+).",
      "Thermal Fusion Boost – The Fusion Blasters are +2 Shots. Now Escape 4+.",
      "Seeker Killer Protocol – Seeker Drones now make their Ranged Attack at every Hero within 2 spaces instead of only at their target."
    ],
    stats: {
      normal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 5,
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: 4,
          damage: 1
        }
      },
      brutal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 8,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 6,
          damage: 1
        },
        initiative: 7,
        escape: "4+",
        abilities: [
          "Flight – Moves through other models and changes targets each turn.",
          "Laying Down Fire – Instead of making a Melee Attack after moving, this Enemy makes its Ranged Attack at its target.",
          "Fusion Blasters – Ranged Attack: Range 6, Shots 6, Damage 1* *Each Fusion Blaster Hit gains +X Damage where X is the number of Fusion Blaster Hits the target took during this Attack.",
          "Flicker Shielding – This Enemy's Defense may not be ignored by Explosives or Hits from adjacent Heroes."
        ],
        eliteAbilities: [
          "Ancient Craftsmanship – +4 Health and Keyword Ancient.",
          "Dark Stone Explosion – When destroyed, any Hero within 2 spaces of the Seeker Drone immediately takes D6 Corruption Hits.",
          "Enhanced Targeting – Seeker Drone Ranged To Hit rolls of 6+ count as 2 Hits each.",
          "Darting Hover – Now has Cover 5+ (ignores each Hit on the D6 roll of 5+).",
          "Critical Fusion Boost – The Fusion Blasters are +2 Shots. Now Escape 5+.",
          "Seeker Killer Protocol – Seeker Drones now make their Ranged Attack at every Hero within 2 spaces instead of only at their target."
        ]
      }
    }
  },
  {
    name: "Serpent King on Ki'tarri Beast",
    keywords: [
      "Serpentmen",
      "Jargono",
      "Tribal",
      "Beast"
    ],
    world: "Swamps of Jargono",
    Size: "XXL (3 x 3)",
    initiative: 5,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: "3+"
    },
    abilities: [
      "Serpentmen Tribe",
      "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
      "Flight – Moves through other models and changes targets each turn.",
      "Warrior King – The Serpent King rolls his full Combat against every adjacent Hero. He also comes into play with a Random Serpent God Relic card.",
      "Ki'tarri Attack (3) – Any Hero that starts their Activation adjacent to the Serpent King takes 3 Hits that do D6 Damage each from the Ki'tarri Beast.",
      "Battle Formations – When the Serpent King enters play, draw a Battle Formation card to affect all Enemies, as he issues a command to his forces. Whenever the Hold Back the Darkness roll causes a Depth Event, also discard the current Battle Formation, shuffle the deck, and draw a new Battle Formation card.",
      "Archon of the Serpent Gods – At the end of each turn, roll 2D6 on the following chart: 2D6 Result 2-3 Reinforcements - Discard Jargono OtherWorld Threats until you find one that has Serpentmen Enemies. Add that card as a Low Threat to the Fight, in Ambush. 4-5 For the Serpent Gods! - All Enemies gain +1 Combat/Shot during their next Activation. 6-7 Take Flight - Remove the Serpent King from the board as he soars high over the battlefield. During his next Activation, he swoops down to land next to as many Heroes as possible, and attacks with +2 Combat. 8-11 Ki'tarri Roar - All Heroes on the board take D6 Horror Hits and the Serpent King Heals D6 Wounds. 12 Chosen One - The Serpent King may not take Wounds until the end of next Turn.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Aura of Command – All Enemies are +3 Health or +3 Health per Hero if XL size or larger.",
      "Lord of the Pyramids – +1 Combat. +5 Health per Hero",
      "Skilled Swordsman – The Serpent King's Combat Hits are +2 Damage",
      "Powerful Warbeast – The Serpent King is now Ki'tarri Attack (5) and these Hits use the D8 for Damage (Heroes starting their Activation adjacent take 5 Hits).",
      "Blood-curdling Shriek – The Serpent King is now Unspeakable Horror (3) and when the Ki'tarri Roar chart roll is triggered, it does D8 Horror Hits and heals D8 Wounds from the Serpent King.",
      "Sacred Tribal Reliquary – The Serpent King now comes into play with an extra Serpent God Relic card"
    ],
    stats: {
      normal: {
        combat: 5,
        damage: 3,
        defense: 3,
        health: "15 +20 per Hero",
        xp: "10+5",
        ranged: {
          toHit: "3+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 6,
        damage: 5,
        defense: 3,
        health: "25 +25 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: null,
          damage: null
        },
        initiative: 6,
        abilities: [
          "Serpentmen Tribe",
          "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
          "Flight – Moves through other models and changes targets each turn.",
          "Warrior King – The Serpent King rolls his full Combat against every adjacent Hero. He also comes into play with a Random Serpent God Relic card.",
          "Ki'tarri Attack (5) – Any Hero that starts their Activation adjacent to the Serpent King takes 5 Hits that do D8 Damage each from the Ki'tarri Beast.",
          "Battle Formations – When the Serpent King enters play, draw a Battle Formation card to affect all Enemies, as he issues a command to his forces. Whenever the Hold Back the Darkness roll causes a Depth Event, also discard the current Battle Formation, shuffle the deck, and draw a new Battle Formation card.",
          "Archon of the Serpent Gods – At the end of each turn, roll 2D6 on the following chart: 2D6 Result 2-3 Reinforcements - Discard Jargono OtherWorld Threats until you find one that has Serpentmen Enemies. Add that card as a Low Threat to the Fight, in Ambush. 4-5 For the Serpent Gods! - All Enemies gain +1 Combat/Shot during their next Activation. 6-7 Take Flight - Remove the Serpent King from the board as he soars high over the battlefield. During his next Activation, he swoops down to land next to as many Heroes as possible, and attacks with +2 Combat. 8-11 Ki'tarri Roar - All Heroes on the board take D6 Horror Hits and the Serpent King Heals D6 Wounds. 12 Chosen One - The Serpent King may not take Wounds until the end of next Turn.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Commanding Presence – All Enemies are +5 Health, or +5 Health per Hero if XL size or larger.",
          "Master of the Pyramids – +2 Combat. +10 Health per Hero.",
          "Unmatched Swordsman – The Serpent King is now Melee To Hit 2+",
          "Wicked Tail – Any Hero that takes 1 or more Wounds from the Ki'tarri Attack (5) ability is -1 on all of their To Hit rolls during their next Activation (rolls of 6+ may still count as Critical Hits).",
          "Blood-curdling Shriek – The Serpent King is now Unspeakable Horror (3) and when the Ki'tarri Roar chart roll is triggered, it does D8 Horror Hits and heals D8 Wounds from the Serpent King.",
          "Sacred Tribal Reliquary – The Serpent King now comes into play with an extra Serpent God Relic card"
        ]
      }
    }
  },
  {
    name: "Serpentmen Archers",
    keywords: [
      "Serpentmen",
      "Tribal",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Medium",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout, Serpentmen Tribe",
      "Slow Slither – Moves through other models.",
      "Serpent Bows – Ranged Attack: Range 10, Shots 2, Damage 2",
      "Dark Stone Arrows – Serpentmen Archer Ranged To Hit rolls of 6+ do an extra +2 Damage each."
    ],
    eliteAbilities: [
      "Volley of Arrows – Every Serpentmen Archer Ranged Hit counts as 2 Hits instead (To Hit rolls of 6+ count as 2 Dark Stone Arrow Hits).",
      "Tribal Veterans – Ranged To Hit is now 3+.",
      "Tu'tarri Feather Headdress – +3 Health",
      "Snake Eyes – +1 Shot and +1 Combat",
      "Poisoned Arrows – Each Serpentmen Archer Ranged Hit that does 1 or more Wounds to a Hero also gives that Hero a Poison marker.",
      "Stealth Attack – Serpentmen Archers are placed in Ambush. At the end of each turn, every Serpentmen Archer makes an extra free Ranged Attack at a Random Hero within Range and Line of Sight."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 4,
        defense: 3,
        health: 5,
        xp: "30",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: 2,
        damage: 4,
        defense: 3,
        health: 8,
        xp: "40",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 3
        },
        abilities: [
          "Shootout, Serpentmen Tribe",
          "Slow Slither – Moves through other models.",
          "Serpent Bows – Ranged Attack: Range 10, Shots 3, Damage 3",
          "Dark Stone Arrows – Serpentmen Archer Ranged To Hit rolls of 6+ do an extra +2 Damage each."
        ],
        eliteAbilities: [
          "Volley of Arrows – Every Serpentmen Archer Ranged Hit counts as 2 Hits instead (To Hit rolls of 6+ count as 2 Dark Stone Arrow Hits).",
          "Tribal Veterans – Ranged To Hit is now 3+.",
          "Expert Aim – Serpentmen Archers may always Re-roll their Ranged To Hit rolls of 1 (even if already Re-rolled).",
          "Savage Fighters – +1 Combat and Melee To Hit is now 3+",
          "Poisoned Arrows – Each Serpentmen Archer Ranged Hit that does 1 or more Wounds to a Hero also gives that Hero a Poison marker.",
          "Stealth Attack – Serpentmen Archers are placed in Ambush. At the end of each turn, every Serpentmen Archer makes an extra free Ranged Attack at a Random Hero within Range and Line of Sight."
        ]
      }
    }
  },
  {
    name: "Serpentmen Shaman",
    keywords: [
      "Serpentmen",
      "Tribal",
      "Magik",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Medium",
    initiative: 7,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Retreat – If adjacent to a Hero at the start of its Activation, makes a Free Move along the shortest distance to no longer be adjacent. In the first turn of an Ambush, does not Retreat.",
      "Serpent Magik – At the start of its Activation (after any Retreat), while not adjacent to a Hero, the Shaman rolls a D6. On 1-2 it targets a Random Hero and moves to attack as normal, on 3-6 it does not move and casts a random Spell from the Serpent Magik deck.",
      "Trinkets – Starts with a Random Shaman Juju Trinket card. Instead of doing Damage, a Critical Hit on the Shaman may be used to knock away a Juju Trinket (discard) on the D6 roll of 5 or 6.",
      "Slither – Moves through other models and changes targets each turn.",
      "Dark Stone Weapons – Serpentmen Shaman To Hit rolls of 6 cause double Damage."
    ],
    eliteAbilities: [
      "Shaman Trinkets – Draws an extra Shaman Juju Trinket card (may be upgraded multiple times)",
      "Shaman Trinkets – Draws an extra Shaman Juju Trinket card (may be upgraded multiple times)",
      "Tribal Veteran – Melee and Range To Hit are now both 3+.",
      "Thanu's Chosen – Endurance (2) - Cannot take more than 2 Wounds from a single Hit (extra Damage is wasted). Replaces any other Endurance.",
      "Serpent of the Inner Circle – +6 Health",
      "Savage Warrior Priest – Loses the Retreat ability. No longer rolls for Serpent Magik. Instead, always targets a Random Hero and moves to Attack. At the end of its Move (before Attacking), also casts a Spell, even if adjacent to a Hero."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: 18,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 3,
        damage: 5,
        defense: 3,
        health: 24,
        xp: "20+5",
        ranged: {
          toHit: "3+",
          shots: null,
          damage: null
        },
        initiative: 8,
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        abilities: [
          "Retreat – If adjacent to a Hero at the start of its Activation, makes a Free Move along the shortest distance to no longer be adjacent. In the first turn of an Ambush, does not Retreat.",
          "Serpent Magik – At the start of its Activation (after any Retreat), while not adjacent to a Hero, the Shaman rolls a D6. On 1-2 it targets a Random Hero and moves to attack as normal, on 3-6 it does not move and casts a random Spell from the Serpent Magik deck.",
          "Trinkets – Starts with 2 Random Shaman Juju Trinket cards. Instead of doing Damage, a Critical Hit on the Shaman may be used to knock away a Juju Trinket (discard) on the D6 roll of 5 or 6.",
          "Slither – Moves through other models and changes targets each turn.",
          "Dark Stone Weapons – Serpentmen Shaman To Hit rolls of 6 cause double Damage."
        ],
        eliteAbilities: [
          "Shaman Trinkets – Draws an extra Shaman Juju Trinket card (may be upgraded multiple times)",
          "Shaman Trinkets – Draws an extra Shaman Juju Trinket card (may be upgraded multiple times)",
          "Death Rattle – When the Shaman is killed, all Heroes take D6 Hex Hits that do 2 Wounds each (Hex Hits use Willpower to save).",
          "Thanu's Chosen – Endurance (2) - Cannot take more than 2 Wounds from a single Hit (extra Damage is wasted). Replaces any other Endurance.",
          "Serpent of the Inner Circle – +6 Health",
          "Savage Warrior Priest – Loses the Retreat ability. No longer rolls for Serpent Magik. Instead, always targets a Random Hero and moves to Attack. At the end of its Move (before Attacking), also casts a Spell, even if adjacent to a Hero."
        ]
      }
    }
  },
  {
    name: "Serpentmen Warriors",
    keywords: [
      "Serpentmen",
      "Tribal",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Medium",
    initiative: 5,
    move: 10,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Serpentmen Tribe – If there is not already a Serpentmen Tribe card in play, draw one to determine the tribal territory you are in.",
      "Slither – Moves through other models and changes targets each turn.",
      "Dark Stone Weapons – Serpentmen Warrior To Hit rolls of 6 cause double Damage.",
      "Tribal Shields – Serpentmen Warrior's Defense is doubled while adjacent to the attacker."
    ],
    eliteAbilities: [
      "Pack Hunters – Serpentmen Warriors are +1 Combat for each other Serpentmen Enemy adjacent to them.",
      "Tribal Veterans – Melee To Hit is now 3+.",
      "Tar'gut Gut Training – +4 Health",
      "Savage – +2 Combat",
      "Poisoned Weapons – Any Hero that takes one or more Wounds from Serpentmen Warrior Attacks during the turn also gains a Poison marker.",
      "Whipping Tails – Heroes that are adjacent to one or more Serpentmen Warriors are -1 on all of their To Hit rolls (natural rolls of 6+ still count as Critical Hits)."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 3,
        defense: 2,
        health: 6,
        xp: "35"
      },
      brutal: {
        combat: 4,
        damage: 3,
        defense: 2,
        health: 10,
        xp: "50",
        initiative: 6,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Pack Hunters – Serpentmen Warriors are +1 Combat for each other Serpentmen Enemy adjacent to them.",
          "Heavy Shields – Serpentmen Warriors are +1 Defense.",
          "Death Totems – Serpentmen Warrior Melee attacks are +2 Damage.",
          "Honor Guard – +5 Health",
          "Poisoned Weapons – Any Hero that takes one or more Wounds from Serpentmen Warrior Attacks during the turn also gains a Poison marker.",
          "Whipping Tails – Heroes that are adjacent to one or more Serpentmen Warriors are -1 on all of their To Hit rolls (natural rolls of 6+ still count as Critical Hits)."
        ]
      }
    }
  },
  {
    name: "Setaris Ravagers",
    keywords: [
      "Alien",
      "Setaris",
      "Outlaw",
      "Pirate"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 6,
    move: 9,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "3+"
    },
    abilities: [
      "Snap Fire",
      "Setaris Laser Rifle – Ranged Attack: Range 14, Shots 3, Damage 2",
      "Agile Dodge – If this model's Initiative is higher than the Attacker's, prevent 2 Damage on each Hit it takes (or 3 Damage if its Initiative is double or more).",
      "Flight – Moves through other models and changes targets each turn.",
      "Snap Fire Masters – Only needs to roll a 2+ for the Hit-and-Run Free Move of Snap Fire, and instead of only moving the shortest distance, moves to be at least 4 spaces from its previous position if possible."
    ],
    eliteAbilities: [
      "Screech – +1 Initiative and gains Fear (1) - Any Hero starting their Activation adjacent takes 1 Horror Hit.",
      "Feeding on the Dead – +1 Combat. Whenever any model is killed or KO'd on its Map Tile, this Enemy Heals 2 Wounds.",
      "Swooping – +1 Initiative, +1 Combat, and +2 Health",
      "Razor-sharp Teeth – This Enemy's Combat Hits are +2 Damage.",
      "Death From Above – Setaris Ravagers enter play as an Ambush, and are +2 Shots and +2 Combat on the first turn of the Fight.",
      "Blue Lasers – Setaris Ravager Ranged Hits are now +3 Damage."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: 3,
        health: 4,
        xp: "30",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: 6,
        xp: "40",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 5
        },
        initiative: 8,
        abilities: [
          "Snap Fire",
          "Setaris Blue Lasers – Ranged Attack: Range 14, Shots 3, Damage 5",
          "Agile Dodge – If this model's Initiative is higher than the Attacker's, prevent 2 Damage on each Hit it takes (or 3 Damage if its Initiative is double or more).",
          "Flight – Moves through other models and changes targets each turn.",
          "Snap Fire Masters – Only needs to roll a 2+ for the Hit-and-Run Free Move of Snap Fire, and instead of only moving the shortest distance, moves to be at least 4 spaces from its previous position if possible."
        ],
        eliteAbilities: [
          "Screech – +1 Initiative and gains Fear (1) - Any Hero starting their Activation adjacent takes 1 Horror Hit.",
          "Feeding on the Dead – +1 Combat. Whenever any model is killed or KO'd on its Map Tile, this Enemy Heals 2 Wounds.",
          "Whipping Tail – Every Hero within 2 spaces of one or more Setaris Ravagers is now -1 on their Defense rolls and their To Hit rolls (6+ may still count as a Critical Hit).",
          "Razor-sharp Teeth – This Enemy's Combat Hits are +2 Damage.",
          "Death From Above – Setaris Ravagers enter play as an Ambush, and are +2 Shots and +2 Combat on the first turn of the Fight.",
          "Rapid Fire Lasers – Each Setaris Ravager Ranged Hit now counts as 2 Hits."
        ]
      }
    }
  },
  {
    name: "Sgt. Bunker",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistol – Ranged Attack: Range 8, Shots 3, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout). Ignore if Rebel Yell was triggered.",
      "Rebel Yell – Roll a D6 at the start of the turn. On the roll of 4+, all Scafford models ignore Shootout and their Ranged Attacks this turn, moving and targeting normally for Melee Attacks. They also gain +5 Move and +2 Combat for this Activation."
    ],
    eliteAbilities: [
      "Veteran of the War – +5 Health and +1 Initiative",
      "Iron Will – +1 Defense",
      "Dark Stone Greed – Sgt. Bunker's Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Ruthless Mutant – All of Sgt. Bunker's Attacks are now Damage +1",
      "Southern Fury – Whenever Rebel Yell is triggered, all Heroes on the same Map Tile as one or more Scafford models take D6 Horror Hits."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 2,
        defense: 3,
        health: 15,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: 5,
        damage: 3,
        defense: 3,
        health: 30,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 3
        },
        initiative: 5,
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Shootout",
          "Scafford Pistol – Ranged Attack: Range 8, Shots 3, Damage 3",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout). Ignore if Rebel Yell was triggered.",
          "Rebel Yell – Roll a D6 at the start of the turn. On the roll of 4+, all Scafford models ignore Shootout and their Ranged Attacks this turn, moving and targeting normally for Melee Attacks. They also gain +5 Move and +2 Combat for this Activation."
        ],
        eliteAbilities: [
          "Tentacle Beard – Sgt. Bunker is now Tough (Immune to Critical Hits)",
          "Iron Will – +1 Defense",
          "Dark Stone Greed – Sgt. Bunker's Attacks are +2 Damage against any Hero that is carrying one or more Dark Stone icon Items.",
          "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
          "Ruthless Mutant – All of Sgt. Bunker's Attacks are now Damage +1",
          "Southern Fury – Whenever Rebel Yell is triggered, all Heroes on the same Map Tile as one or more Scafford models take Peril Die Horror Hits."
        ]
      }
    }
  },
  {
    name: "Shikarri Nomad Crusaders",
    keywords: [
      "Shikarri",
      "Soldier",
      "Fanatic"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 5,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: "3+"
    },
    abilities: [
      "Snap Fire",
      "Nomad Armor – Armor 4+",
      "L-23 Pulse Guns – Ranged Attack: Range 10, Shots 2, Damage 3",
      "Hunting Corruption – Prioritizes targets (including for Snap Fire) based on most Mutations, or most Corruption Points if tied for number of Mutations.",
      "Seek and Destroy – Shikarri Nomad Attacks are +1 Damage for each Dark Stone (or Dark Stone Icon on an Item) that the target carries (max +5). If no Hero in the party has any Dark Stone, Mutations, or Corruption Points, they do not Fight the Heroes. Instead, the Shikarri give each Hero a Loot card for keeping it clean, and depart peacefully."
    ],
    eliteAbilities: [
      "Covering Fire – When making a Ranged Attack, each Shikarri Nomad gains +1 Shot for each other Shikarri Nomad model that is currently adjacent to a Hero on the same or adjacent Map Tile.",
      "Veterans of the Void War – Shikarri Nomads are now Defense 4.",
      "Tactical Strike – +1 Combat and +1 Shot. Also, Shikarri Nomads automatically pass their rolls for Hit and Run for Snap Fire.",
      "Fanatical Zeal – +2 Health and +2 Initiative",
      "Vengeance Ammo – L-23 Pulse Guns Damage is now Peril Die.",
      "\"For the Fallen of Shikar!\" – Shikarri Nomads gain +2 Health for each other Shikarri Nomad that has been killed during this Fight."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 3,
        health: 4,
        xp: "35",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 3
        }
      },
      brutal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: 8,
        xp: "50",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: "Peril"
        },
        initiative: 6,
        abilities: [
          "Snap Fire",
          "Nomad Armor – Armor 4+",
          "L-23 Pulse Guns – Ranged Attack: Range 10, Shots 2, Damage Peril Die",
          "Hunting Corruption – Prioritizes targets (including for Snap Fire) based on most Mutations, or most Corruption Points if tied for number of Mutations.",
          "Seek and Destroy – Shikarri Nomad Attacks are +1 Damage for each Dark Stone (or Dark Stone Icon on an Item) that the target carries (max +5). If no Hero in the party has any Dark Stone, Mutations, or Corruption Points, they do not Fight the Heroes. Instead, the Shikarri give each Hero a Loot card for keeping it clean, and depart peacefully."
        ],
        eliteAbilities: [
          "Covering Fire – When making a Ranged Attack, each Shikarri Nomad gains +1 Shot for each other Shikarri Nomad model that is currently adjacent to a Hero on the same or adjacent Map Tile.",
          "Veterans of the Void War – Shikarri Nomads are now Defense 4.",
          "Tactical Strike – +1 Combat and +1 Shot. Also, Shikarri Nomads automatically pass their rolls for Hit and Run for Snap Fire.",
          "Fanatical Crusade – +4 Health and +2 Shots",
          "Void Breaker Ammo – A Hero that takes 1 or more Wounds from L-23 Pulse Gun Hits during a turn must also discard 1 Dark Stone or Item with a Dark Stone Icon.",
          "\"For the Fallen of Shikar!\" – Shikarri Nomads gain +2 Health for each other Shikarri Nomad that has been killed during this Fight."
        ]
      }
    }
  },
  {
    name: "'Silver Back' Pa Scafford",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 2,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Blunderbuss – Ranged Attack: Range 5, Shots *, Damage D8 Uses the D8 To Hit. * Shots are equal to the number of Noise markers on the target.",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
      "Ear Horn – While Pa Scafford is on the board, Heroes collect Noise Markers. Only targets Heroes with 1 or more Noise markers.",
      "'Ol Sum Bit' – Pa Scafford has Tough (Immune to Critical Hits) and Endurance (1) (takes no more than 1 Wound per Hit. Extra Damage is wasted)."
    ],
    eliteAbilities: [
      "\"Git off ma' Land!\" – The Blunderbuss now has 2 Shots for each Noise marker the target has.",
      "Moonshine – Whenever the Hold Back the Darkness roll is failed, Heals D6 Wounds (or D3 if only 1 or 2 Heroes).",
      "Dark Stone Pipe – Comes into play with D6 Dark Stone shards. Whenever Pa Scafford would take a Wound or make an Attack, remove 1 Dark Stone from him to ignore that Wound or add +2 Damage during that Attack.",
      "Straining to Hear – At the start of each turn, every Hero gains 1 Noise marker.",
      "Long Grey Beard – +3 Health and +1 Combat.",
      "\"In My Day...\" – All Heroes within 2 spaces of Pa Scafford need to roll 1 higher than normal To Hit and for Defense and Willpower (6+ still succeeds)."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: "D8",
        defense: 3,
        health: 7,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: "D8"
        }
      },
      brutal: {
        combat: 2,
        damage: "2D6",
        defense: 3,
        health: 12,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: "2D6"
        },
        toHit: {
          melee: "2+",
          ranged: "4+"
        },
        abilities: [
          "Shootout",
          "Blunderbuss – Ranged Attack: Range 5, Shots *, Damage 2D6 Uses the D8 To Hit. * Shots are equal to the number of Noise markers on the target.",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving - target using Shootout).",
          "Ear Horn – While Pa Scafford is on the board, Heroes collect Noise Markers. Only targets Heroes with 1 or more Noise markers.",
          "'Ol Sum Bit' – Pa Scafford has Tough (Immune to Critical Hits) and Endurance (1) (takes no more than 1 Wound per Hit. Extra Damage is wasted)."
        ],
        eliteAbilities: [
          "\"Git off ma' Land!\" – The Blunderbuss now has 2 Shots for each Noise marker the target has.",
          "Moonshine – Whenever the Hold Back the Darkness roll is failed, Heals D6 Wounds (or D3 if only 1 or 2 Heroes).",
          "Dark Stone Pipe – Comes into play with D6 Dark Stone shards. Whenever Pa Scafford would take a Wound or make an Attack, remove 1 Dark Stone from him to ignore that Wound or add +2 Damage during that Attack.",
          "Straining to Hear – At the start of each turn, every Hero gains 1 Noise marker.",
          "Oldy and Wiley – Pa Scafford is now Defense 5",
          "\"In My Day...\" – All Heroes within 2 spaces of Pa Scafford need to roll 1 higher than normal To Hit and for Defense and Willpower (6+ still succeeds)."
        ]
      }
    }
  },
  {
    name: "Slashers",
    keywords: [
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Chiton Plating – Critical Hits only reduce a Slasher's Defense to 2 (rather than 0)."
    ],
    eliteAbilities: [
      "Beastly Speed – +2 Initiative",
      "Segmented Plating – +2 Health",
      "Spiked Shell – Any failed Escape roll while adjacent to a Slasher does 3 Hits (with 2 Damage each) to that Hero.",
      "Hateful Chitter – The Slasher's Fear (2) is replaced with Terror (2) - A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Lashing Tongue – +1 Combat",
      "Barbed Claws – Slasher Combat Hits are now +2 Damage each."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "D6",
        defense: 4,
        health: 6,
        xp: "15+5"
      },
      brutal: {
        combat: 3,
        damage: "D6",
        defense: 4,
        health: 10,
        xp: "25+5",
        initiative: 6,
        abilities: [
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "Chiton Plating – Critical Hits only reduce a Slasher's Defense to 2 (rather than 0).",
          "Feeds on Dark Stone – When a Hero takes 1 or more wounds from a Slasher, roll a D6. On the roll of 1 or 2, they also lose 1 Dark Stone."
        ],
        eliteAbilities: [
          "Barbed Claws – Slasher Combat Hits are now +2 Damage each.",
          "Hateful Chitter – The Slasher's Fear (2) is replaced with Terror (2) - A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Spiked Shell – Any failed Escape roll while adjacent to a Slasher does 3 Hits (with 2 Damage each) to that Hero.",
          "Dark Stone Mutation – Slashers gain Keyword Void and are now Fear (3).",
          "Void Hunger – Feeds on Dark Stone is now 1, 2, or 3.",
          "Thick Plating (Tough) – Slashers are Immune to Critical Hits."
        ]
      }
    }
  },
  {
    name: "Snow Terrors",
    keywords: [
      "Demon"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "5+",
      ranged: null
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Thick Fur – Defense 4.",
      "Natural Habitat – Initiative 4"
    ],
    eliteAbilities: [
      "Transfixing Stare – Escape 6+.",
      "Gibbering Nightmare – Terror (2) is remplaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
      "Brutes – +6 Health.",
      "Soul Drain – All Snow Terror Hits and Horror Hits are now Damage +2.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Hunters – Snow Terror Melee To Hit is now 4+."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: 12,
        xp: "30+5"
      },
      brutal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: 20,
        xp: "40+5",
        initiative: 5,
        escape: "5+",
        abilities: [
          "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Thick Fur – Defense 4.",
          "Natural Habitat – Initiative 5",
          "Claws – Snow Terror Combat Hits count as 2 Hits each."
        ],
        eliteAbilities: [
          "Hunters – Snow Terror Melee To Hit is now 4+.",
          "Gibbering Nightmare – Terror (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Hulking – +1 Defense.",
          "Bash – Any Hero wounded by a Snow Terror is moved 2 spaces in a Random direction (use Dynamite Bounce chart).",
          "Hunters – Snow Terrors are now Initiative 6."
        ]
      }
    }
  },
  {
    name: "'Stone Face' McCoy",
    keywords: [
      "Mutant",
      "Outlaw",
      "Scafford",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 3,
    move: 4,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Scafford Pistol – Ranged Attack: Range 8, Shots 4, Damage 2",
      "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving, target using Shootout).",
      "Stone Cold Stare – Heroes on the same Map Tile as Stone Face may not Recover Grit.",
      "Ruthless Ways – All Scafford model To Hit rolls of 6+ ignore the target's Defense.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Rocky Skin – +5 Health and Endurance (3) - (may not take more than 3 Wounds per Hit. Extra Damage is wasted).",
      "Massive Stone Fist – +1 Combat and +3 Damage on Combat Hits.",
      "Chunky Cigar – +3 Health and Regeneration (2) - (Heals 2 Wounds at the start of each turn).",
      "Bitter Feud – All Scafford models are both +1 Health and +1 Shot/Combat for each Hero that is Keyword Law or Outlaw in the Hero Posse.",
      "Poker Face – When using Firefight, Stone Face now makes an extra free Ranged Attack.",
      "Rockslide Rage – Whenever a Hero does 3 or more Wounds to Stone Face from a single Hit, Stone Face immediately makes a free move toward that Hero, and makes a free Melee Attack against them, outside of the normal turn sequence."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 2,
        defense: 4,
        health: 15,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 4,
          damage: 2
        }
      },
      brutal: {
        combat: 4,
        damage: 5,
        defense: 4,
        health: 25,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 6,
          damage: 2
        },
        abilities: [
          "Shootout",
          "Scafford Pistol – Ranged Attack: Range 8, Shots 6, Damage 2",
          "Firefight – At Initiative 1, if this Enemy is not adjacent to a Hero, it will make an additional Ranged Attack (without moving, target using Shootout).",
          "Stone Cold Stare – Heroes on the same Map Tile as Stone Face may not Recover Grit.",
          "Ruthless Ways – All Scafford model To Hit rolls of 6+ ignore the target's Defense.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Rocky Skin – +5 Health and Endurance (3) - (may not take more than 3 Wounds per Hit. Extra Damage is wasted).",
          "Stone Beatdown – Stone Face loses Shootout but gains Assault. +1 Combat and any Hero that takes 1 or more Wounds from Stone Face's Melee Attack also gains a Bleeding marker.",
          "Chunky Cigar – +3 Health and Regeneration (2) - (Heals 2 Wounds at the start of each turn).",
          "Poker Face – When using Firefight, Stone Face now makes an extra free Ranged Attack.",
          "Rockslide Rage – Whenever a Hero does 3 or more Wounds to Stone Face from a single Hit, Stone Face immediately makes a free move toward that Hero, and makes a free Melee Attack against them, outside of the normal turn sequence (if this ability is rolled twice, makes 2 free Melee Attacks against them instead).",
          "Rockslide Rage – Whenever a Hero does 3 or more Wounds to Stone Face from a single Hit, Stone Face immediately makes a free move toward that Hero, and makes a free Melee Attack against them, outside of the normal turn sequence (if this ability is rolled twice, makes 2 free Melee Attacks against them instead)."
        ]
      }
    }
  },
  {
    name: "Stranglers",
    keywords: [
      "Demon"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 4,
    move: 6,
    escape: "6+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Ensnare – Strangler To Hit rolls of 6 count as 3 Hits each."
    ],
    eliteAbilities: [
      "Dark Stone Hunger – +2 Combat while attacking any Hero with 1 or more Dark Stone on them.",
      "Snapping Jaws – Any Hero that starts their Activation adjacent to one or more Stranglers must pass an Agility 5+ test or take D6 Hits.",
      "Scramble – +1 Initiative",
      "Lashing Arms – +2 Combat.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
      "Writhing Form – +3 Health."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 1,
        defense: 2,
        health: 3,
        xp: "25"
      },
      brutal: {
        combat: 5,
        damage: 2,
        defense: 2,
        health: 6,
        xp: "40",
        initiative: 5,
        move: 8,
        eliteAbilities: [
          "Dark Stone Hunger – +2 Combat while attacking any Hero with 1 or more Dark Stone on them.",
          "Snapping Jaws – Any Hero that starts their Activation adjacent to one or more Stranglers must pass an Agility 5+ test or take D6 Hits.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn.",
          "Vicious Attack – Strangler Combat Hits now do 3 Damage each.",
          "Void Venom – Gains Keyword Void. Any Hero that takes one or more Wounds from a Strangler is -1 To Hit on all of their attacks during their next Activation.",
          "Moving Shadows – Stranglers are now Tough (Immune to Critical Hits)."
        ]
      }
    }
  },
  {
    name: "Swamp Raptor",
    keywords: [
      "Beast",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Extra Large",
    initiative: 5,
    move: 10,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Chomp – After making a Melee Attack, roll one extra Combat against a Random adjacent Hero as a Chomp Attack, doing 2D6 Damage. If a 6 is rolled To Hit, this Chomp ignores Defense.",
      "Enraged – Gains +2 Combat on the first turn of an Ambush. Also, when a Hero does 6 or more Wounds to the Swamp Raptor in a single Attack, immediately targets, moves through other models, and Attacks that Hero, out of turn sequence.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Primal Roar – Swamp Raptor changes targets each turn and moves through other models. It also gains Regeneration (2) - Heals 2 Wounds at the start of each turn.",
      "Chomp Chomp – After each Melee Attack, makes an extra Chomp Atttack.",
      "Scars of the Hunt – +5 Health per Hero and +1 Combat.",
      "Savage Jaws – All of the Swamp Raptor's Attacks are +3 Damage.",
      "Hardened Scales – Swamp Raptor is +5 Health and is now Defense 4.",
      "Whipping Tail – Heroes that are adjacent to the Swamp Raptor are -1 on all of their To Hit rolls (natural rolls of 6+ still count as Critical Hits)."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 5,
        defense: 3,
        health: "40 +5 per Hero",
        xp: "10+5"
      },
      brutal: {
        combat: 5,
        damage: 8,
        defense: 3,
        health: "60 +5 per Hero",
        xp: "20+5",
        initiative: 7,
        abilities: [
          "Terror (3) – A Hero starting their Activation on the same Map Tile automatically takes 3 Horror Hits.",
          "Chomp – After making a Melee Attack, roll one extra Combat against a Random adjacent Hero as a Chomp Attack, doing 3D6 Damage. If a 6 is rolled To Hit, this Chomp ignores Defense.",
          "Enraged – Gains +2 Combat on the first turn of an Ambush. Also, when a Hero does 6 or more Wounds to the Swamp Raptor in a single Attack, immediately targets, moves through other models, and Attacks that Hero, out of turn sequence.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Primal Roar – Swamp Raptor changes targets each turn and moves through other models. It also gains Regeneration (2) - Heals 2 Wounds at the start of each turn.",
          "Chomp Chomp – After each Melee Attack, makes an extra Chomp Atttack.",
          "Scars of the Hunt – +5 Health per Hero and +1 Combat.",
          "Ultimate Predator – Swamp Raptor Attacks now ignore Armor.",
          "Iron Scales – Swamp Raptor is +10 Health and is now Defense 4.",
          "Whipping Tail – Heroes that are adjacent to the Swamp Raptor are -1 on all of their To Hit rolls (natural rolls of 6+ still count as Critical Hits)."
        ]
      }
    }
  },
  {
    name: "Swamp Slashers",
    keywords: [
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 8,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Chiton Plating – Critical Hits only reduce a Swamp Slasher's Defense to 2 (rather than 0).",
      "Flitting Tongues – Swamp Slashers choose their targets based on who has the most Dark Stone on them first.",
      "Lunge – Move 8"
    ],
    eliteAbilities: [
      "Beastly Speed – +2 Initiative.",
      "Segmented Plating – +2 Health.",
      "Spiked Shell – Any failed Escape roll while adjacent to a Swamp Slasher does 3 Hits (with 2 Damage each) to that Hero.",
      "Hateful Chitter – The Swamp Slasher's Fear (2) is replaced with Terror (2) - A hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Lashing Tongue – +1 Combat.",
      "Barbed Claws – Swamp Slasher Combat Hits are now +2 Damage each."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "D6",
        defense: 4,
        health: 6,
        xp: "15+5"
      },
      brutal: {
        combat: 3,
        damage: "D6",
        defense: 4,
        health: 10,
        xp: "25+5",
        initiative: 6,
        abilities: [
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "Chiton Plating – Critical Hits only reduce a Swamp Slasher's Defense to 2 (rather than 0).",
          "Feeds on Dark Stone – When a Hero takes 1 or more Wounds from a Swamp Slasher, roll a D6. On the roll of 1 or 2, they also lose 1 Dark Stone.",
          "Lunge – Move 8"
        ],
        eliteAbilities: [
          "Barbed Claws – Swamp Slasher Combat Hits are now +2 Damage each.",
          "Hateful Chitter – The Swamp Slasher's Fear (2) is replaced with Terror (2) - A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Spiked Shell – Any failed Escape roll while adjacent to a Swamp Slasher does 3 Hits (with 2 Damage each) to that Hero.",
          "Dark Stone Mutation – Swamp Slashers gain Keyword Void and are now Fear (3).",
          "Void Hunger – Feeds on Dark Stone is now 1, 2, or 3.",
          "Thick Plating (Tough) – Swamp Slashers are Immune to Critical Hits."
        ]
      }
    }
  },
  {
    name: "Swamp Stingers",
    keywords: [
      "Beast",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Large",
    initiative: 8,
    move: 9,
    escape: "5+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Hovering Flight – Moves through other models and re-targets each turn.",
      "Poison Stinger – Swamp Stinger Melee To Hit rolls of 6+ ignore Armor, and if the target takes 1 or more Wounds from the Hit, they also gain a Potent Poison marker.",
      "Carried Away – At the end of its move, if adjacent to its target, a Swamp Stinger will attempt to grab and carry away the Hero. Make an Escape test. If passed, it Attacks as normal. If failed, the Swamp Stinger continues on in the same direction, up to its full remaining move, carrying the Hero along and dropping them in the last space it moved out of (still adjacent). It will then make its Attack as normal. A Hero may only be moved like this once per turn."
    ],
    eliteAbilities: [
      "Buzzing Wings – +3 Move. For each space a Hero is moved by the Carried Away ability, they also take 1 Horror Hit.",
      "Barbed Claws – Swamp Stinger Combat Hits are +3 Damage.",
      "Fast Flight – +2 Defense and +2 Health",
      "Chirping Mandibles – +2 Combat and +1 Damage",
      "Acidic Poison – The Poison Stinger ability now causes D3+1 Potent Poison markers for each of these Hits, instead of only one.",
      "Flying Feast – A Swamp Stinger's Combat Hits are +2 Damage for each space that it moved the Hero using its Carried Away ability this turn."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 2,
        defense: 4,
        health: 8,
        xp: "15+5"
      },
      brutal: {
        combat: 6,
        damage: 3,
        defense: 4,
        health: 12,
        xp: "20+5",
        initiative: 9,
        move: 12,
        eliteAbilities: [
          "Buzzing Wings – +3 Move. For each space a Hero is moved by the Carried Away ability, they also take 1 Horror Hit.",
          "Barbed Claws – Swamp Stinger Combat Hits are +3 Damage.",
          "Fast Flight – +2 Defense and +2 Health",
          "Menacing Bug Eyes – +2 Combat and +1 Damage",
          "Acidic Poison – The Poison Stinger ability now causes D3+1 Potent Poison markers for each of these Hits, instead of only one.",
          "Flying Feast – A Swamp Stinger's Combat Hits are +2 Damage for each space that it moved the Hero using its Carried Away ability this turn."
        ]
      }
    }
  },
  {
    name: "Targa Librarian",
    keywords: [
      "Robot",
      "Targa",
      "Ancient"
    ],
    world: "Targa Plateau",
    Size: "Large",
    initiative: 5,
    move: 7,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Librarian Codex – When the Librarian enters play, draw a Codex card for it.",
      "Ceraphin Plating – Critical Hits only reduce the Librarian's Defense to 2.",
      "Ancient Forcefield (X) – During each Hero's Activation, prevent the first X Wounds the Librarian would take, where X is equal to the Hero Party Level.",
      "Glide – Moves through other models and changes targets each turn.",
      "Adaptive Strategy – The Librarian's To Hit rolls of 6+ do +1 Damage for each Archive marker on the Depth Track."
    ],
    eliteAbilities: [
      "Voice of the Archive – Librarians now have Terror (2) - Any Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
      "Ancient Servant – +6 Health and +2 Combat",
      "Techno-Evolution – +2 Health. At the start of each turn during the Fight, roll a D6. On the roll of 1 or 2, add an Archive marker to the Depth Track.",
      "Sinister Manipulation – +2 Combat. All Heroes adjacent to another Hero are -1 on their To Hit rolls (rolls of 6+ still count as Critical Hits).",
      "Targeting Omnimatrix – Ranged and Melee To Hit are both now 3+.",
      "Technological Terror – Librarians are +1 Combat/+1 Shot for each Hero adjacent to it."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: "12 +2 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 6,
        damage: 4,
        defense: 4,
        health: "22 +3 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: null,
          damage: null
        },
        initiative: 6,
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        eliteAbilities: [
          "Voice of the Archive – Librarians now have Terror (2) - Any Hero starting their Activation on the same Map Tile takes 2 Horror Hits.",
          "Drone Command – At the start of each Turn, every Hero takes D6 Hits that do 2 Damage each as a swarm of attack drones fire their lasers.",
          "Techno-Evolution – +2 Health. At the start of each turn during the Fight, roll a D6. On the roll of 1 or 2, add an Archive marker to the Depth Track.",
          "Sinister Manipulation – +2 Combat. All Heroes adjacent to another Hero are -1 on their To Hit rolls (rolls of 6+ still count as Critical Hits).",
          "Self-Repair – All Robot Enemies gain Regeneration (2) - Heals 2 Wounds at the start of each Turn.",
          "Technological Terror – Librarians are +1 Combat/+1 Shot for each Hero adjacent to it."
        ]
      }
    }
  },
  {
    name: "Targa Pylons",
    keywords: [
      "Hazard"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 0,
    escape: "1+",
    toHit: {
      melee: null,
      ranged: "3+"
    },
    abilities: [
      "Immobile – Targa Pylons cannot be moved in any way.",
      "Stonework – Critical Hits only reduce a Targa Pylon's Defense to 2 (rather than 0).",
      "Burning Laser – Ranged Attack: Range 12, Shots 1, Damage 2 Each of a Targa Pylon's Ranged Hits counts as D6 Hits."
    ],
    eliteAbilities: [
      "Ornate Craftsmanship – +2 Health",
      "Dark Stone Explosion – When destroyed, any Hero within 2 spaces of the Targa Pylon immediately takes D6 Corruption Hits.",
      "Self Repair (1) – Heals 1 Wound at the start of each turn.",
      "Blue Lasers – Targa Pylon Shots are now Damage 3",
      "Alarm – The alarm set off by the defensive pylons activating has attracted attention. Draw a Threat card to add to the fight as an Ambush.",
      "Multi-Laser – Targa Pylons now make 2 Ranged Attacks every turn, each at a different target."
    ],
    stats: {
      normal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 8,
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 1,
          damage: 2
        }
      },
      brutal: {
        combat: null,
        damage: null,
        defense: 4,
        health: 12,
        xp: "25+5",
        ranged: {
          toHit: "3+",
          shots: 1,
          damage: 3
        },
        initiative: 5,
        abilities: [
          "Immobile – Targa Pylons cannot be moved in any way.",
          "Stonework – Critical Hits only reduce a Targa Pylon's Defense to 2 (rather than 0).",
          "Burning Laser – Ranged Attack: Range 16, Shots 1, Damage 3 Each of a Targa Pylon's Ranged Hits counts as D6 Hits."
        ],
        eliteAbilities: [
          "Targeting Matrix – Targa Pylon Range To Hit is now 2+.",
          "Dark Stone Explosion – When destroyed, any Hero within 2 spaces of the Targa Pylon immediately takes D6 Corruption Hits.",
          "Self Repair (1) – Heals 1 Wound at the start of each turn.",
          "Defensive Aura – A Hero ending their Move adjacent to a Targa Pylon takes 2 automatic Corruption Hits.",
          "Alarm – The alarm set off by the defensive pylons activating has attracted attention. Draw a Threat card to add to the fight as an Ambush.",
          "Multi-Laser – Targa Pylons now make 2 Ranged Attacks every turn, each at a different target."
        ]
      }
    }
  },
  {
    name: "Temple Guard",
    keywords: [
      "Serpentmen",
      "Tribal",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Large",
    initiative: 3,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Serpentmen Tribe",
      "Slither – Moves through other models and changes targets each turn.",
      "Ceremonial Armor – Armor 5+",
      "Crush – This Enemy's Melee To Hit rolls of 6+ ignore Defense (if this Hit already ignores Defense, it is +2 Damage as well).",
      "Gortek'a Training – This Enemy may Re-roll all of its Melee To Hit rolls of 1 (even more than once)."
    ],
    eliteAbilities: [
      "Heavy Temple Armor – Temple Guard are now Armor 4+. In addition, any time their Armor would be ignored, instead it is reduced to Armor 5+.",
      "Tribal Veterans – +1 Initiative and Melee To Hit is now 3+.",
      "Hulking Guardians – +6 Health",
      "Savage Snapping – +2 Combat",
      "Ornate Hammers – Temple Guard Combat Hits are now +2 Damage.",
      "Emissaries of the Feathered Serpent – Temple Guard get +1 Combat for each Corruption or Mutation their target has. Temple Guard Melee To Hit rolls of 6+ now also cause 1 Corruption Hit to the target."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 4,
        defense: 3,
        health: 15,
        xp: "10+5"
      },
      brutal: {
        combat: 4,
        damage: 5,
        defense: 3,
        health: 20,
        xp: "10+5",
        initiative: 4,
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Heavy Temple Armor – Temple Guard are now Armor 4+. In addition, any time their Armor would be ignored, instead it is reduced to Armor 5+.",
          "Chosen by the King – +1 Combat and Tough (Immune to Critical Hits).",
          "Hulking Guardians – +6 Health",
          "Savage Snapping – +2 Combat",
          "Ornate Hammers – Temple Guard Combat Hits are now +2 Damage.",
          "Emissaries of the Feathered Serpent – Temple Guard get +1 Combat for each Corruption or Mutation their target has. Temple Guard Melee To Hit rolls of 6+ now also cause 1 Corruption Hit to the target."
        ]
      }
    }
  },
  {
    name: "Tentacles",
    keywords: [
      "Void"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 2,
    move: 6,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Smash – Tentacle To Hit rolls of 6+ ignore a Hero's Defense."
    ],
    eliteAbilities: [
      "Entangle – Any Hero wounded by a Tentacle may not move during their next Activation.",
      "Eruption – Tentacles move through other models and change targets each turn.",
      "Writhing – +2 Defense",
      "Biting Suckers – Tentacle Combat Hits are +2 Damage.",
      "Lashing Strike – +1 Combat",
      "Swift – +2 Initiative"
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 2,
        health: 4,
        xp: "30"
      },
      brutal: {
        combat: 3,
        damage: 5,
        defense: 3,
        health: 5,
        xp: "40",
        initiative: 3,
        eliteAbilities: [
          "Entangle – Any Hero wounded by a Tentacle may not move during their next Activation.",
          "Eruption – Tentacles move through other models and change targets each turn.",
          "Swift Strike – +1 Combat and +2 Initiative",
          "Void Visions – Any Hero wounded by a Tentacle takes D6 Horror Hits.",
          "Whipping – +1 Defense and +1 Combat",
          "Void Hydra – Anytime a Tentacle is killed, roll a D8. On the roll of 1 or 2, place a new Tentacle back in its space and a second new Tentacle in a Random empty space adjacent to it."
        ]
      }
    }
  },
  {
    name: "Trench Spiders",
    keywords: [
      "Beast",
      "Void",
      "Trederra"
    ],
    world: "Trederra",
    Size: "Small",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).",
      "Tunneling Scavengers – Always has a Cover 5+ save and gets +1 Damage for each Corruption Point the target has."
    ],
    eliteAbilities: [
      "Hidden Amongst the Rubble – Always enters play as an Ambush (except when being placed by a spawner), and now Cover 4+.",
      "Void Venom – Any Hero that takes one or more Wounds from Spider Combat Hits during the Turn gains a Void Venom marker.",
      "Thick Ichor – +2 Health.",
      "Group Dark Stone Radiation (1) – Any Hero ending their move adjacent to 1 or more Spiders takes 1 Corruption Hit.",
      "Vicious Bite – Now Melee To Hit 3+.",
      "Corpse Feeding – +1 Combat. Whenever a Hero is KO'd, all Spiders gain +1 Combat until the end of the Turn."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 0,
        health: 3,
        xp: "20"
      },
      brutal: {
        combat: 3,
        damage: 3,
        defense: 0,
        health: 5,
        xp: "25",
        initiative: 7
      }
    }
  },
  {
    name: "Trolls",
    keywords: [
      "Beast",
      "Myth"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent takes 2 Horror Hits.",
      "Regeneration (3) – Heals 3 Wounds at the start of each turn.",
      "Throws Rocks – Ranged Attack: At the start of its Activation, makes a free Ranged Attack at a Random Hero within Range and Line of Sight. Range 5, Shots 1, Damage D6 Ignores Defense"
    ],
    eliteAbilities: [
      "Horrible Breath – All Heroes adjacent to one or more Trolls may not use or Recover Grit.",
      "Smashing Rocks – Troll Ranged To Hit rolls of 6+ do double the Damage rolled.",
      "Sharpened Claws – Troll Combat Hits ignore Armor and Shield Items may not be used to prevent the Damage.",
      "Mythic Brutes – +3 Health, +1 Defense, and increased to Fear (3)",
      "Rapid Throw – Trolls are now +1 Shot with their Throw Rocks ability.",
      "Savage Leaping – Trolls are +2 Move, Move through other models, and change targets each turn. They are also +2 Combat against any target they were not adjacent to at the start of their Activation."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: 3,
        defense: 2,
        health: 15,
        xp: "5+5",
        ranged: {
          toHit: "5+",
          shots: 1,
          damage: "D6"
        }
      },
      brutal: {
        combat: 4,
        damage: 4,
        defense: 3,
        health: 18,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: "D6"
        },
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Fear (3) – A Hero starting their Activation adjacent takes 3 Horror Hits.",
          "Regeneration (3) – Heals 3 Wounds at the start of each turn.",
          "Throws Rocks – Ranged Attack: At the start of its Activation, makes a free Ranged Attack at a Random Hero within Range and Line of Sight. Range 5, Shots 2, Damage D6 Ignores Defense"
        ],
        eliteAbilities: [
          "Horrible Breath – All Heroes adjacent to one or more Trolls may not use or Recover Grit.",
          "Smashing Rocks – Troll Ranged To Hit rolls of 6+ do double the Damage rolled.",
          "Sharpened Claws – Troll Combat Hits ignore Armor and Shield Items may not be used to prevent the Damage.",
          "Feeding Time – Trolls are now Melee To Hit 3+.",
          "Necklace of Bones – +4 Health and +1 Combat",
          "Savage Leaping – Trolls are +2 Move, Move through other models, and change targets each turn. They are also +2 Combat against any target they were not adjacent to at the start of their Activation."
        ]
      }
    }
  },
  {
    name: "Trun Gladiators",
    keywords: [
      "Alien",
      "Tribal",
      "Trun"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 4,
    move: 5,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Fear (1) – A Hero starting their Activation adjacent automatically takes 1 Horror Hit.",
      "*Fighting Prowess – Trun Gladiators are +X Combat where X is equal to double the Hero Party Level.",
      "Frenzied – Always moves to be adjacent to as many Heroes as possible (including when being placed as an Ambush). When attacking, this Enemy divides its Combat as evenly as possible between all adjacent Heroes (before rolling To Hit).",
      "Trun Gladius – This Enemy's To Hit rolls of 6+ do double Damage and are -1 Defense.",
      "Endurance (3) – May not take more than 3 Wounds from any single Hit."
    ],
    eliteAbilities: [
      "Battle Roar – Trun Gladiators are now Fear (3) instead.",
      "Arena Veteran – Melee To Hit is now 3+.",
      "Hulking Size – +5 Health",
      "Reinforced Shoulder Armor – +1 Defense",
      "Whirling Death – Trun Gladiators no longer divide their Combat evenly, but instead use their full Combat against every adjacent Hero.",
      "Weapon Breakers – +2 Move. A Hero that takes 5 or more Wounds from Trun Gladiator Attacks during this Activation must also discard an Item on the D6 roll of 1 or 2."
    ],
    stats: {
      normal: {
        combat: "2*",
        damage: 3,
        defense: 3,
        health: 12,
        xp: "10+5"
      },
      brutal: {
        combat: "2*",
        damage: 3,
        defense: 3,
        health: 17,
        xp: "20+5",
        initiative: 5,
        escape: "5+",
        toHit: {
          melee: "3+",
          ranged: null
        },
        eliteAbilities: [
          "Battle Roar – Trun Gladiators are now Fear (3) instead.",
          "Blood for the Crowds – Whenever a Hero takes 1 or more Wounds from Trun Gladiator Combat Hits, they must roll a D6. On the roll of 1, they must also roll once on the Injury table.",
          "Arena Champions – Now Endurance (2)",
          "Reinforced Shoulder Armor – +1 Defense",
          "Whirling Death – Trun Gladiators no longer divide their Combat evenly, but instead use their full Combat against every adjacent Hero.",
          "Weapon Breakers – +2 Move. A Hero that takes 5 or more Wounds from Trun Gladiator Attacks during this Activation must also discard an Item on the D6 roll of 1 or 2."
        ]
      }
    }
  },
  {
    name: "Trun Hunters",
    keywords: [
      "Alien",
      "Tribal",
      "Trun"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "3+",
      ranged: "5+"
    },
    abilities: [
      "Assault",
      "Fear (1) – A Hero starting their Activation adjacent automatically takes 1 Horror Hit.",
      "*Hunting Prowess – Defense is equal to the Hero Posse Level.",
      "Knockback – A Hero that fails one or more Defense rolls against this Enemy's Melee Attack is Bounced 2 spaces in a single direction. If this Bounce is stopped because of hitting a wall, the Hero takes an extra 2 Damage, ignoring Defense.",
      "Trun Thud Pistol – Ranged Attack: Range 5, Shots 1, Damage D6"
    ],
    eliteAbilities: [
      "Hearty Roar – Fear (2)",
      "Rapid Shots – The Trun Thud Pistol is now Shots 2.",
      "Rage – Trun Hunter Combat Hits are now Damage +2",
      "Double-Barrel Thud Pistol – Trun Thud Pistol is now Damage Peril Die",
      "Targeting Sights – Range To Hit is now 4+",
      "Savage – +1 Combat"
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 4,
        defense: "*",
        health: 12,
        xp: "10+5",
        ranged: {
          toHit: "5+",
          shots: 1,
          damage: "D6"
        }
      },
      brutal: {
        combat: 2,
        damage: 6,
        defense: "*",
        health: 18,
        xp: "20+5",
        ranged: {
          toHit: "5+",
          shots: 2,
          damage: "D6"
        },
        initiative: 4,
        abilities: [
          "Assault",
          "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
          "*Hunting Prowess – Defense is equal to the Hero Posse Level.",
          "Knockback – A Hero that fails one or more Defense rolls against this Enemy's Melee Attack is Bounced 2 spaces in a single direction. If this Bounce is stopped because of hitting a wall, the Hero takes an extra 2 Damage, ignoring Defense.",
          "Trun Thud Pistol – Ranged Attack: Range 5, Shots 2, Damage D6"
        ],
        eliteAbilities: [
          "Terrifying Roar – Fear (2) is replaced with Terror (2) - Any Hero that starts their Activation on the same Map Tile takes 2 Horror Hits.",
          "Thud, Thud, Thud – The Trun Thud Pistol is now Shots 3.",
          "Supreme Hunters – Trun Hunter Initiative is now equal to the Hero Posse Level.",
          "Double-Barrel Thud Pistol – Trun Thud Pistol is now Damage Peril Die",
          "Targeting Sights – Range To Hit is now 4+",
          "Savage – +1 Combat"
        ]
      }
    }
  },
  {
    name: "The Undead Gunslinger",
    keywords: [
      "Undead",
      "Outlaw",
      "Legendary"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 8,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "5+",
      ranged: "3+"
    },
    abilities: [
      "Shootout",
      "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
      "Deadman's Six-Shooter – Ranged Attack: Range 8, Shots 2, Damage 2* *To Hit rolls of 6 draw a Deadman's Shot card instead of normal Damage.",
      "Fastest Dead in the West – After selecting a target and moving, places Peril Die Shootout markers, split between targets within Range and Line of Sight. Each Shootout marker is a Ranged Attack with the Deadman's Six-Shooter.",
      "Endurance (3) – Cannot take more than 3 Wounds from any single Hit.",
      "Regeneration (2) – Heals 2 Wounds at the start of each turn."
    ],
    eliteAbilities: [
      "Cold Stare – The Hero selected as the initial 'Target' for the Undead Gunslinger's Shootout each turn takes Peril Die Horror Hits.",
      "Ruthless Outlaw – Terror (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.",
      "Quickdraw – The Hero selected as the initial 'Target' for the Undead Gunslinger's Shootout each turn draws an extra Deadman's Shot card, in addition to any Hits they might take.",
      "Regeneration (H) – Now Heals 1 wound at the start of each turn for every non-KO'd Hero in play. (minimum of 2).",
      "Hunger for Revenge – Deadman's Six-Shooter is +2 Shots (may be upgraded multiple times).",
      "Hunger for Revenge – Deadman's Six-Shooter is +2 Shots (may be upgraded multiple times)."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: "10 +3 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: 2,
          damage: 2
        }
      },
      brutal: {
        combat: 6,
        damage: 6,
        defense: 4,
        health: "18 +3 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "2+",
          shots: 3,
          damage: 3
        },
        initiative: 10,
        toHit: {
          melee: "5+",
          ranged: "2+"
        },
        abilities: [
          "Shootout",
          "Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.",
          "Deadman's Six-Shooter – Ranged Attack: Range 8, Shots 3, Damage 3* *To Hit rolls of 6 draw a Deadman's Shot card instead of normal Damage.",
          "Fastest Dead in the West – After selecting a target and moving, places Peril Die Shootout markers, split between targets within Range and Line of Sight. Each Shootout marker is a Ranged Attack with the Deadman's Six-Shooter.",
          "Endurance (3) – Cannot take more than 3 Wounds from any single Hit.",
          "Regeneration (2) – Heals 2 Wounds at the start of each turn."
        ]
      }
    }
  },
  {
    name: "Undead Outlaws",
    keywords: [
      "Undead",
      "Outlaw"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 2,
    move: 4,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "Twin Irons – Ranged Attack: Range 6, Shots 4, Damage 2",
      "[Infamous Undead Outlaws Only] Gritty – Critical Hits only reduce an Infamous Undead Outlaw to Defense 2 (rather than 0)."
    ],
    eliteAbilities: [
      "Dead Eye Shots – Undead Outlaw Ranged To Hit rolls of 6+ add +3 Damage to the Hit.",
      "Ruthless Outlaws – Gains Terror (1) - Any Hero starting on the same Map Tile automatically takes 1 Horror Hit. This is in addition to their normal Fear (2) - so if adjacent, take 3 Horror Hits.",
      "Quickdraw – In their first Fight Round, Undead Outlaws are Initiative 6 and +2 Shots with their Ranged Attacks.",
      "Rotten Bodies – +4 Health and Heals 1 wound at the start of each turn.",
      "Need for Revenge – +2 Shots on all Ranged Attacks.",
      "Expert Gunfighters – Range To Hit is now 3+"
    ],
    stats: {
      normal: {
        combat: 1,
        damage: 3,
        defense: 4,
        health: 5,
        xp: "45",
        ranged: {
          toHit: "4+",
          shots: 4,
          damage: 2
        }
      },
      brutal: {
        combat: 2,
        damage: 5,
        defense: 4,
        health: 9,
        xp: "60",
        ranged: {
          toHit: "3+",
          shots: 6,
          damage: 3
        },
        initiative: 3,
        toHit: {
          melee: "4+",
          ranged: "3+"
        },
        abilities: [
          "Shootout",
          "Terror (1) and Fear (2) – A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit and, if adjacent, takes 2 more Horror Hits.",
          "Twin Irons – Ranged Attack: Range 6, Shots 6, Damage 3",
          "Dead Eye Shots – Undead Outlaw Ranged To Hit rolls of 6+ add +3 Damage to the Hit.",
          "[Infamous Undead Outlaws Only] Gritty – Critical Hits only reduce an Infamous Undead Outlaw to Defense 2 (rather than 0)."
        ],
        eliteAbilities: [
          "Diablo Bullets – Each Hit a Hero takes from an Undead Outlaw Ranged Attack automatically does 1 Wound to the Hero, before Defense rolls are made.",
          "Coughing Bile – At the start of the Undead Outlaw Activation, any Hero adjacent takes D6 Hits.",
          "Quickdraw – In their first Fight Round, Undead Outlaws are Initiative 6 and +2 Shots with their Ranged Attacks.",
          "Rotten Bodies – +4 Health and Heals 1 wound at the start of each turn.",
          "Need for Revenge – +2 Shots on all Ranged Attacks.",
          "Grave Dead – +1 Combat and Shootout is replaced with Assault."
        ]
      }
    }
  },
  {
    name: "Vampire Lord",
    keywords: [
      "Vampire",
      "Undead"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 5,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Terror (2) – Any Hero starting their Activation on the same Map Tile takes 2 Horror Hits, dealing 2 Sanity Damage each.",
      "Blood Drain – Any time this Enemy does 1 or more Wounds to a Hero with its Combat Hits, it Heals 1 Wound from itself.",
      "Vampiric Bite – Vampire Lord To Hit rolls of 6 ignore Defense, and roll a further D6. If this roll is also 6, the Hero gains a Bitten Marker.",
      "Mist Form – Armor 5+.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Hideous – Vampire Lord is now Terror (3) and has +1 Health.",
      "Transfixing Stare – A Hero currently being targeted by the Vampire Lord may not use Grit.",
      "Grave Strength – Vampire Lord Combat Hits are now +2 Damage.",
      "Flight – Vampire Lord now moves through other models and changes targets each turn. It is also +2 Initiative.",
      "Masters of Mist – Mist Form is now Armor 4+.",
      "Ancient – +2 Health, +1 Combat, and gain Keyword Ancient."
    ],
    stats: {
      normal: {
        combat: 6,
        damage: 2,
        defense: 4,
        health: 16,
        xp: "15+5"
      },
      brutal: {"combat": 8, "damage": 4, "defense": 4, "health": 24, "xp": "15+5", "initiative": 6, "abilities": ["Terror (3) – Any Hero starting their Activation on the same Map Tile takes 3 Horror Hits, dealing 2 Sanity Damage each.", "Savage Blood Drain – Any time this Enemy does 1 or more Wounds to a Hero with its Combat Hits, it Heals D3 Wounds from itself.", "Vampiric Bite – Vampire Lord To Hit rolls of 6 ignore Defense, and roll a further D6. If this roll is also 6, the Hero gains a Bitten Marker.", "Mist Form – Armor 5+.", "Tough – Immune to Critical Hits."], "eliteAbilities": ["Dark Control – Vampiric Bite To Hit rolls of 6 now become a Bitten marker on the further roll of 5 or 6.", "Transfixing Stare – A Hero currently being targeted by the Vampire Lord may not use Grit.", "Nosferat – Vampire Lord is now Melee To Hit 3+", "Flight – Vampire Lord now moves through other models and changes targets each turn. It is also +2 Initiative.", "Masters of Mist – Mist Form is now Armor 4+.", "Ancient – +4 Health, +2 Combat, and gain Keyword Ancient."]}
    }
  },
  {
    name: "VenomStrike Ballista",
    keywords: [
      "Serpentmen",
      "Artillery",
      "Jargono"
    ],
    world: "Swamps of Jargono",
    Size: "Extra Large",
    initiative: 2,
    move: 3,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Serpentmen Tribe",
      "Artillery – The Venom Strike Ballista follows the rules for Ranged Enemies.",
      "Serpentmen Ballista – Ranged Attack: Range 16, Shots 1, Damage 2D6 Uses the D8 To Hit. Ignores Defense and Armor. A Hero Hit by the Ballista shot may make an Agility 5+ test to ignore that Hit. If there are adjacent Heroes, Attacks each of them using Combat instead of making a Ranged Attack.",
      "Dark Stone Bolts – Venom Strike Ballista Ranged To Hit rolls of 6+ require a Hero Agility 6+ test to ignore instead.",
      "Tough – Immune to Critical Hits."
    ],
    eliteAbilities: [
      "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
      "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
      "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
      "Rapid Reload – +1 Shot",
      "Kar'borat Vine Bindings – +1 Defense and +3 Health",
      "Gruesome Totem Carvings – The Venom Strike Ballista now has Fear (2) and this Enemy now makes its normal Ranged Attack, even while Heroes are adjacent to it (in addition to its Melee Attacks against adjacent Heroes)."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 4,
        defense: 3,
        health: 15,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 1,
          damage: "2D6"
        }
      },
      brutal: {
        combat: 4,
        damage: 4,
        defense: 4,
        health: 25,
        xp: "20+5",
        ranged: {
          toHit: "4+",
          shots: 2,
          damage: "2D6"
        },
        initiative: 3,
        toHit: {
          melee: "3+",
          ranged: "4+"
        },
        abilities: [
          "Serpentmen Tribe",
          "Artillery – The Venom Strike Ballista follows the rules for Ranged Enemies.",
          "Serpentmen Ballista – Ranged Attack: Range 16, Shots 2, Damage 2D6 Uses the D8 To Hit. Ignores Defense and Armor. A Hero Hit by the Ballista shot may make an Agility 5+ test to ignore that Hit. If there are adjacent Heroes, Attacks each of them using Combat instead of making a Ranged Attack.",
          "Dark Stone Bolts – Venom Strike Ballista Ranged To Hit rolls of 6+ require a Hero Agility 6+ test to ignore instead.",
          "Tough – Immune to Critical Hits."
        ],
        eliteAbilities: [
          "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
          "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
          "Venom-Dipped Bolts – When a Hero is Wounded by a Ballista Ranged Hit, that Hero and every other Hero adjacent to them also gains 1 Poison marker. This Elite Ability may be rolled multiple times, adding an extra Poison marker for each duplicate of the Ability. In addition, Venom Strike Ballista Melee To Hit rolls of 6+ now ignore Defense.",
          "Repeating Shot – Each successful Ranged To Hit roll counts as D3 Hits on the target (for these Hits, make one Agility test, with each 5+ rolled ignoring 1 Hit).",
          "Xu'Xau's Aggression – +2 Combat and +5 Health",
          "Gruesome Totem Carvings – The Venom Strike Ballista now has Fear (2) and this Enemy now makes its normal Ranged Attack, even while Heroes are adjacent to it (in addition to its Melee Attacks against adjacent Heroes)."
        ]
      }
    }
  },
  {
    name: "Viking Raiding Party",
    keywords: [
      "Rival",
      "Norse",
      "Viking"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 6,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Rival Specialties",
      "Norse Grit – Viking Enemies always Re-roll their Melee To Hit rolls of 1, even if already Re-rolled.",
      "Battle Fury – Viking Enemy To Hit rolls of 6+ use the Peril Die for Damage instead of normal D6, and Heal 2 Wounds from the Viking.",
      "Viking Rage – For each wounding Hit a Viking Enemy takes, place a Rage marker on them. That model's next Melee Attack is +1 Damage for each Rage on them. Remove all Rage from them at the end of the Attack."
    ],
    eliteAbilities: [
      "Relentless Attack – Now Melee To Hit 3+",
      "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
      "Hammer of the Gods – Viking Enemy Damage rolls of 6+ add +D6 Damage.",
      "Throwing Axes – At the end of its Move, each Viking Enemy makes a Free Ranged Attack at a Random Hero, as follows: Range - 5 Shots - 1 (uses Melee To Hit) Damage D6+2",
      "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
      "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
    ],
    stats: {
      normal: {
        combat: 3,
        damage: "D6",
        defense: 2,
        health: 16,
        xp: "5+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 5,
        damage: "Peril",
        defense: 2,
        health: 20,
        xp: "10+5",
        ranged: {
          toHit: "5+",
          shots: null,
          damage: null
        },
        initiative: 6,
        abilities: [
          "Rival Specialties",
          "Norse Grit – Viking Enemies always Re-roll their Melee To Hit rolls of 1, even if already Re-rolled.",
          "Battle Fury – Viking Enemy To Hit rolls of 6+ add +D6 Damage, and Heal D6 Wounds from the Viking.",
          "Viking Rage – For each wounding Hit a Viking Enemy takes, place a Rage marker on them. That model's next Melee Attack is +1 Damage for each Rage on them. Remove all Rage from them at the end of the Attack."
        ],
        eliteAbilities: [
          "Relentless Attack – Now Melee To Hit 3+",
          "Dark Stone Upgrades – +1 Combat, +1 Shot (if any), and +1 Defense.",
          "Path to Valhalla – +10 Health.",
          "Throwing Axes – At the end of its Move, each Viking Enemy makes a Free Ranged Attack at a Random Hero, as follows: Range - 5 Shots - 1 (uses Melee To Hit) Damage D6+2",
          "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.",
          "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."
        ]
      }
    }
  },
  {
    name: "Void Hive",
    keywords: [
      "Void"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 0,
    move: 0,
    escape: "2+",
    toHit: {
      melee: null,
      ranged: null
    },
    abilities: [
      "Immobile – A Void Hive cannot be moved in any way.",
      "Spawn – At the end of each turn, roll a D6 for the Void Hive. On the roll of 3+, place 1 new Void Swarm adjacent to it. If a Void Swarm cannot be placed for any reason, instead every Hero adjacent to the Void Hive takes 3 Hits that do 2 Damage each.",
      "Stirring the Hive – Whenever a Hero assigns a Combat Hit to the Void Hive, immediately roll for it to Spawn a Void Swarm as above.",
      "Void Nectar – Every Hero adjacent when destroyed may gain a Tonic Side Bag Token."
    ],
    eliteAbilities: [
      "Terrifying Buzzing – Terror (1) (Heroes starting their Activation on the same Map Tile take 1 Horror Hit).",
      "Void Gases – Any Hero adjacent to the Void Hive is -1 on their Defense rolls.",
      "Sticky Combs – Regeneration (3) (Heals 3 Wounds at the start of each turn).",
      "Mega-Hive – +10 Health and Void Nectar gives 2 Tonic Tokens.",
      "Full Swarm – Void Hives now roll twice for Spawn at the end of each turn or when assigned a Combat Hit.",
      "Scent of the Swarm Queen – All Void Swarms on the same Map Tile as one or more Void Hives are +2 Damage on their Combat Hits."
    ],
    stats: {
      normal: {
        combat: 0,
        damage: 0,
        defense: 2,
        health: 20,
        xp: "5+5"
      },
      brutal: {
        combat: 0,
        damage: 0,
        defense: 3,
        health: 30,
        xp: "10+5",
        abilities: [
          "Immobile – A Void Hive cannot be moved in any way.",
          "Spawn – At the end of each turn, roll a D6 twice for the Void Hive. On each roll of 3+, place 1 new Void Swarm adjacent to it. If a Void Swarm cannot be placed for any reason, instead every Hero adjacent to the Void Hive takes 3 Hits that do 2 Damage each.",
          "Stirring the Hive – Whenever a Hero assigns a Combat Hit to the Void Hive, immediately roll twice for it to Spawn a Void Swarms as above.",
          "Void Nectar – Every Hero adjacent when destroyed may gain a Tonic Side Bag Token."
        ],
        eliteAbilities: [
          "Nightmare Buzzing – Terror (2) (Heroes starting their Activation on the same Map Tile take 2 Horror Hits).",
          "Void Gases – Any Hero adjacent to the Void Hive is -1 on their Defense rolls.",
          "Sticky Combs – Regeneration (3) (Heals 3 Wounds at the start of each turn).",
          "Mega-Hive – +15 Health and Void Nectar gives 2 Tonic Tokens.",
          "Angry Swarm – Void Hives now roll 3 times for Spawn at the end of each turn or when assigned a Combat Hit.",
          "Scent of the Swarm Queen – All Void Swarms on the same Map Tile as one or more Void Hives are +2 Damage on their Combat Hits."
        ]
      }
    }
  },
  {
    name: "Void Hounds",
    keywords: [
      "Void",
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 7,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Laying in Wait – Always starts from Ambush and each Hero takes 3 Horror Hits at the start of the turn in which the Void Hounds appear.",
      "*Void Phasing – A Void Hound's Defense is equal to the current Initiative Level in the turn order. Void Hounds may move through other models.",
      "Pack Attack – At the start of the Void Hound Activation (after initial Ambush), roll a D6. On 1 or 2 all Void Hounds change targets, on 6, all Void Hounds re-target to a single random Hero."
    ],
    eliteAbilities: [
      "Vicious Attack – Void Hound Melee To Hit is now 2+.",
      "On the Scent – The Pack Attack ability now has all Void Hounds re-target to a single Hero on the roll of 5 or 6.",
      "Reality Phasing – +3 Health",
      "Nightmare Howl – At the start of each turn, as long as at least one Void Hound is alive, all Heroes take 2 Horror Hits.",
      "Lashing Tail – +2 Combat",
      "Snapping Jaws – Void Hound Melee attacks are now Damage +2."
    ],
    stats: {
      normal: {
        combat: 6,
        damage: 1,
        defense: "*",
        health: 5,
        xp: "20+5"
      },
      brutal: {
        combat: 8,
        damage: 2,
        defense: "*",
        health: 8,
        xp: "25+5",
        initiative: 8,
        move: 12,
        escape: "5+",
        eliteAbilities: [
          "Vicious Attack – Void Hound Melee To Hit is now 2+.",
          "On the Scent – The Pack Attack ability now has all Void Hounds re-target to a single Hero on the roll of 5 or 6.",
          "Maul – Any time a Hero takes 5 or more Wounds from a Void Hound's Melee attacks, that Hero must also discard a Side Bag Token.",
          "Nightmare Howl – At the start of each turn, as long as at least one Void Hound is alive, all Heroes take 2 Horror Hits.",
          "Lightning Speed – Critical Hits only reduce a Void Hound's Defense by half, rounding down.",
          "Savage Jaws – Void Hound Melee attacks are now Damage +1."
        ]
      }
    }
  },
  {
    name: "Void Sorcerers",
    keywords: [
      "Void",
      "Magik"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 7,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Void Magik – At the start of its Activation, if not adjacent to a Hero (after any Retreat move), a Void Sorcerer rolls a D6. On 1-3 it hurls a Void Bolt, targeting as per Shootout. On 4-6 it casts a random Spell from the Void Magik deck.",
      "Void Bolt – Ranged Attack: Range 16, Shots 3, Damage 2 Ignores Defense",
      "Phase Dagger – Void Sorcerer Combat Hits ignore Defense. When making a Melee Attack, Void Sorcerers attack every adjacent Hero.",
      "Void Shield – Immune to Critical Hits unless adjacent to attacker."
    ],
    eliteAbilities: [
      "Ceremonial Blades – +1 Combat",
      "Ensnaring Face Tentacles – Void Sorcerers are now Melee To Hit 3+ and Escape 5+.",
      "Regeneration (3) – Heals 3 wounds at the start of each turn.",
      "Void Death – When killed, a Void Sorcerer implodes! Every Hero within 2 spaces of the model immediately takes D8 Hits.",
      "Magik Mastery – The Void Sorcerers' Void Magik Spells are cast at 1 higher level than normal. If already at max level, each Sorcerer will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
      "Magik Mastery – The Void Sorcerers' Void Magik Spells are cast at 1 higher level than normal. If already at max level, each Sorcerer will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes)."
    ],
    stats: {
      normal: {
        combat: 1,
        damage: "Peril",
        defense: 2,
        health: 15,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: 2,
        damage: "Peril",
        defense: 2,
        health: 20,
        xp: "20+5",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 2
        },
        initiative: 6,
        escape: "5+",
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        eliteAbilities: [
          "Void Lightning – Void Bolt is now Damage 3.",
          "Regeneration (3) – Heals 3 wounds at the start of each turn.",
          "Void Death – When killed, a Void Sorcerer implodes! Every Hero within 2 spaces of the model immediately takes D8 Hits.",
          "Magik Mastery – The Void Sorcerers' Void Magik Spells are cast at 1 higher level than normal. If already at max level, each Sorcerer will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
          "Magik Mastery – The Void Sorcerers' Void Magik Spells are cast at 1 higher level than normal. If already at max level, each Sorcerer will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
          "Magik Mastery – The Void Sorcerers' Void Magik Spells are cast at 1 higher level than normal. If already at max level, each Sorcerer will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes)."
        ]
      }
    }
  },
  {
    name: "Void Spiders",
    keywords: [
      "Beast",
      "Void"
    ],
    world: "Mines",
    Size: "Small",
    initiative: 6,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal)."
    ],
    eliteAbilities: [
      "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
      "Void Venom – Any Hero that takes one or more Wounds from Spider Combat Hits during the Turn gains a Void Venom marker.",
      "Thick Ichor – +2 Health.",
      "Hardened Shells – +2 Defense.",
      "Vicious Bite – Now Melee To Hit 3+.",
      "Deadly Venom – Spider Combat Hits are +2 Damage."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 0,
        health: 3,
        xp: "10"
      },
      brutal: {
        combat: 2,
        damage: 4,
        defense: 0,
        health: 5,
        xp: "15",
        initiative: 7,
        abilities: [
          "Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).",
          "Void Venom – A Hero that takes 1 or more wounds from Spider Combat Hits gains a Void Venom marker."
        ],
        eliteAbilities: [
          "Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).",
          "Hardened Shells – Void Spiders are now Defense 2 and Tough (Immune to Critical Hits).",
          "Vicious Bite – Now Melee To Hit 3+.",
          "Acidic Ichor – Any Hero adjacent to a Void Spider when it is killed takes D3 Wounds, ignoring Defense.",
          "Rapid Chomping – +2 Combat",
          "Severing Bite – Spider Melee To Hit rolls of 6+ now ignore Defense."
        ]
      }
    }
  },
  {
    name: "Void Swarms",
    keywords: [
      "Void",
      "Beast"
    ],
    world: "Mines",
    Size: "Small",
    initiative: 7,
    move: 12,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Angry Cloud – Line of Sight may not be drawn through a Void Swarm's space.",
      "Buzzing Flight – Moves through other models. Does not change targets, but will follow its target, even if the target moves away.",
      "Hateful Swarm – Only moves the shortest distance to reach its target. If the number of Void Swarms adjacent to a Hero is equal to or higher than that Hero's Cunning, all Void Swarms attacking that Hero this turn are +2 Combat each."
    ],
    eliteAbilities: [
      "Chomping Jaws – Void Swarm Melee To Hit is now 3+.",
      "Void Sting – Void Swarm To Hit rolls of 6+ ignore Defense.",
      "Bloated Bellies – +2 Health",
      "Glitter Wings – Critical Hits now only reduce Void Swarm Defense to 4.",
      "Frantic Bite – +2 Combat",
      "Eating Dark Stone – A Hero that takes one or more Wounds from Void Swarm Combat Hits must also discard 1 Dark Stone shard. If you have no Dark Stone, roll a D6. on the roll of 1 or 2, you must discard an Item with a Dark Stone Icon instead."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: 2,
        defense: 5,
        health: 1,
        xp: "10"
      },
      brutal: {
        combat: 4,
        damage: 2,
        defense: 5,
        health: 3,
        xp: "15",
        initiative: 8,
        eliteAbilities: [
          "Chomping Jaws – Void Swarm Melee To Hit is now 3+.",
          "Void Sting – Void Swarm To Hit rolls of 6+ ignore Defense.",
          "Hardened Shells – +2 Health",
          "Glitter Wings – Critical Hits now only reduce Void Swarm Defense to 4.",
          "Razor Teeth – Void Swarm Combat Hits are +1 Damage",
          "Eating Dark Stone – A Hero that takes one or more Wounds from Void Swarm Combat Hits must also discard 1 Dark Stone shard. If you have no Dark Stone, roll a D6. on the roll of 1 or 2, you must discard an Item with a Dark Stone Icon instead."
        ]
      }
    }
  },
  {
    name: "Wasteland Scavengers",
    keywords: [
      "Alien",
      "Outlaw",
      "Blasted Wastes"
    ],
    world: "Blasted Wastes",
    Size: "Medium",
    initiative: null,
    move: 7,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Snap Fire",
      "Scavenger Warband – If there is not already a Wasteland Warband card in play, draw one for this Enemy group.",
      "Scrap Rifle – Ranged Attack: Range 12, Shots 2, Damage D6",
      "Desert Raider – Wasteland Scavengers are +1 Combat for every 2 Weight icon their Target currently carries (rounding down). A Hero that is KO'd by a Wasteland Scavenger's Melee Attack must discard D3 Side Bag/Tech Tokens or 1 Weight icon worth of Items/Scrap.",
      "Initiative – Peril Die, rolled each turn. The turn order rolls it for you."
    ],
    eliteAbilities: [
      "Sniper Scopes – Wasteland Scavenger Ranged To Hit rolls of 6+ now ignore Defense.",
      "Tribal Hunters – +4 Health",
      "Scavenger's Armor – Wasteland Scavengers now have Armor 5+.",
      "Desert Camouflage – Immune to Critical Hits",
      "Jagged Metal – Any Hero that takes one or more Wounds from Wasteland Scavenger Melee Attacks during the turn also gains a Bleeding marker.",
      "Whirling Blades – Wasteland Scavenger's Desert Raider ability now gives them +1 Combat for every Weight icon (instead of only every 2 Weight icon) the Target carries."
    ],
    stats: {
      normal: {
        combat: "2*",
        damage: 3,
        defense: 3,
        health: 7,
        xp: "40",
        ranged: {
          toHit: "5+",
          shots: 2,
          damage: "D6"
        }
      },
      brutal: {
        combat: "2*",
        damage: 4,
        defense: 3,
        health: 11,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: "D6"
        },
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Snap Fire",
          "Scavenger Warband – If there is not already a Wasteland Warband card in play, draw one for this Enemy group.",
          "Scrap Rifle – Ranged Attack: Range 12, Shots 3, Damage D6",
          "Desert Raider – Wasteland Scavengers are +1 Combat for every 2 Weight icon their Target currently carries (rounding down). A Hero that is KO'd by a Wasteland Scavenger's Melee Attack must discard D3 Side Bag/Tech Tokens or 1 Weight icon worth of Items/Scrap.",
          "Initiative – Peril Die, rolled each turn. The turn order rolls it for you."
        ],
        eliteAbilities: [
          "Sniper Scopes – Wasteland Scavenger Ranged To Hit rolls of 6+ now ignore Defense.",
          "Tribal Killers – +4 Health and +1 Combat",
          "Scavenger's Armor – Wasteland Scavengers now have Armor 5+.",
          "Desert Camouflage – Immune to Critical Hits",
          "Jagged Metal – Any Hero that takes one or more Wounds from Wasteland Scavenger Melee Attacks during the turn also gains a Bleeding marker.",
          "Whirling Blades – Wasteland Scavenger's Desert Raider ability now gives them +1 Combat for every Weight icon (instead of only every 2 Weight icon) the Target carries."
        ]
      }
    }
  },
  {
    name: "Wasteland Terralisk",
    keywords: [
      "Beast",
      "Blasted Wastes"
    ],
    world: "Blasted Wastes",
    Size: "Extra Large",
    initiative: 3,
    move: 10,
    escape: "4+",
    toHit: {
      melee: "4+",
      ranged: null
    },
    abilities: [
      "Terror (3) – A Hero starting their Activation on the same Map Tile takes 3 Horror Hits.",
      "Burrowing Tunnel – Always Attacks from Ambush, moves through other models, and changes target each turn.",
      "Chiton Plating – Critical Hits only reduce this Enemy's Defense to 2 (rather than 0).",
      "Tentacle Maw – At the end of its move, one Random adjacent Hero must pass an Agility 5+ test, or be swallowed whole! Remove the Hero from the board. At the start of the Hero's Activation each turn, they take D6 Wounds, ignoring Defense, and may make a Strength 5+ test to climb out of the Terralisk's maw - place the Hero in an adjacent space to the beast and that Hero is -1 on all To Hit rolls until the end of the turn."
    ],
    eliteAbilities: [
      "Barbed Talons – Wasteland Terralisk Combat Hits are now +1 Damage and ignore Armor.",
      "Desert Hunter – Melee To Hit is now 3+.",
      "Gnarled Carapace – +10 Health",
      "Vicious Hunger – +4 Combat",
      "Serrated Ridges – Any Hero that takes one or more Wounds from the Wasteland Terralisk's Melee Attacks during the turn also gains a Stunned marker.",
      "Soulless Black Eyes – Heroes that are adjacent to the Wasteland Terralisk at the end of the turn must pass a Spirit 5+ test, or take 1 Corruption Hit."
    ],
    stats: {
      normal: {
        combat: 8,
        damage: 2,
        defense: 4,
        health: "10 +5 per Hero",
        xp: "15+5"
      },
      brutal: {
        combat: 12,
        damage: 3,
        defense: 4,
        health: "20 +5 per Hero",
        xp: "20+5",
        initiative: 4,
        abilities: [
          "Terror (3) – A Hero starting their Activation on the same Map Tile takes 3 Horror Hits.",
          "Burrowing Tunnel – Always Attacks from Ambush, moves through other models, and changes target each turn.",
          "Chiton Plating – Critical Hits only reduce this Enemy's Defense to 2 (rather than 0).",
          "Inescapable Maw – At the end of its move, one Random adjacent Hero must pass an Agility 6+ test, or be swallowed whole! Remove the Hero from the board. At the start of the Hero's Activation each turn, they take D6 Wounds, ignoring Defense, and may make a Strength 5+ test to climb out of the Terralisk's maw - place the Hero in an adjacent space to the beast and that Hero is -1 on all To Hit rolls until the end of the turn."
        ],
        eliteAbilities: [
          "Barbed Talons – Wasteland Terralisk Combat Hits are now +1 Damage and ignore Armor.",
          "Desert Hunter – Melee To Hit is now 3+.",
          "Gnarled Carapace – +10 Health",
          "Insatiable Hunger – +4 Combat",
          "Serrated Ridges – Any Hero that takes one or more Wounds from the Wasteland Terralisk's Melee Attacks during the turn also gains a Stunned marker.",
          "Bottomless Black Eyes – Heroes that are adjacent to the Wasteland Terralisk at the end of the turn must pass a Spirit 6+ test, or take 1 Corruption Hit."
        ]
      }
    }
  },
  {
    name: "Wasteland Warlord",
    keywords: [
      "Alien",
      "Outlaw",
      "Blasted Wastes"
    ],
    world: "Blasted Wastes",
    Size: "Medium",
    initiative: 7,
    move: 7,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Battle Cry – At the start of his Activation, all other Alien and Beast Enemies on his Map Tile gain +1 Combat until the end of the turn.",
      "Swirling Attack – When making a Melee Attack, targets every Hero adjacent.",
      "Brutal Blade – Any Hero that takes 1 or more Wounds from the Wasteland Warlord's Combat Hits must pass an Agility 5+ test or also gain 1 Bleeding marker.",
      "Tribal Shield – The Wasteland Warlord's Defense is doubled while adjacent to the attacker."
    ],
    eliteAbilities: [
      "Chain Axe – Wasteland Warlord To Hit rolls of 6+ ignore Defense and Armor.",
      "Veteran of the Wastes – Melee To Hit is now 3+.",
      "Warlord's Armor – Wasteland Warlord now has Armor 5+.",
      "Savage – +2 Combat",
      "Tribal Leader – +8 Health",
      "Prized Artifact – Draw a Mine Artifact for the Wasteland Warlord. If it is a Hand Weapon, add any listed bonuses to his Melee Attacks. If it is a Ranged Weapon, he will make a Ranged Attack with it at the start of his Activation each turn, at a Random Hero in Range and Line of Sight. If anything else, he gains +5 Health. When killed, a Random Hero may collect the Artifact on the D6 roll of 4+."
    ],
    stats: {
      normal: {
        combat: 4,
        damage: 3,
        defense: 3,
        health: "12 +3 per Hero",
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: null,
          damage: null
        }
      },
      brutal: {
        combat: 6,
        damage: 3,
        defense: 3,
        health: "24 +3 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "3+",
          shots: null,
          damage: null
        },
        initiative: 8,
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        eliteAbilities: [
          "Chain Axe – Wasteland Warlord To Hit rolls of 6+ ignore Defense and Armor.",
          "Loyal Followers – +1 Defense for each other Enemy model adjacent to him.",
          "Warlord's Armor – Wasteland Warlord now has Armor 5+.",
          "Bloodlust – Gains +1 Combat for each adjacent Hero with 1 or more Bleeding markers.",
          "Tribal Leader – +8 Health",
          "Prized Artifact – Draw a Mine Artifact for the Wasteland Warlord. If it is a Hand Weapon, add any listed bonuses to his Melee Attacks. If it is a Ranged Weapon, he will make a Ranged Attack with it at the start of his Activation each turn, at a Random Hero in Range and Line of Sight. If anything else, he gains +5 Health. When killed, a Random Hero may collect the Artifact on the D6 roll of 4+."
        ]
      }
    }
  },
  {
    name: "Werewolf Feral Kin",
    keywords: [
      "Werewolf",
      "Beast"
    ],
    world: "Mines",
    Size: "Large",
    initiative: 9,
    move: 8,
    escape: "4+",
    toHit: {
      melee: "3+",
      ranged: null
    },
    abilities: [
      "Fear (2) – A Hero starting their Activation adjacent automatically takes 2 Horror Hits.",
      "*Ferocious Attack – This Enemy's base Combat is equal to the Target's Hero Level.",
      "Slashing Claws – This Enemy's Combat Hits ignore Armor.",
      "Werewolf's Curse – Any Hero KO'd by a Werewolf Feral Kin must roll a D6. On the roll of 1 or 2, the Hero also gains a Curse of the Werewolf card."
    ],
    eliteAbilities: [
      "Howl – In addition to their Fear, Werewolf Feral Kin gain: Terror (1) - A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit.",
      "Lightning Speed – +2 Defense and changes targets each turn.",
      "Thick Fur – +6 Health",
      "Beastly Savage – +2 Damage",
      "Unstoppable – Regeneration (D6) - At the start of each turn, this Enemy Heals D6 Wounds.",
      "Once Human – Each Werewolf Feral Kin starts with a Grit Token. Any time that model would be killed, discard the Grit and prevent all damage just taken from the source that killed it."
    ],
    stats: {
      normal: {
        combat: "*",
        damage: 6,
        defense: 0,
        health: 14,
        xp: "5+5"
      },
      brutal: {
        combat: "*",
        damage: 8,
        defense: 0,
        health: 24,
        xp: "5+5",
        initiative: 11,
        abilities: [
          "Fear (3) – A Hero starting their Activation adjacent automatically takes 3 Horror Hits.",
          "*Ferocious Attack – This Enemy's base Combat is equal to the Target's Hero Level.",
          "Slashing Claws – This Enemy's Combat Hits ignore Armor.",
          "Werewolf's Curse – Any Hero KO'd by a Werewolf Feral Kin must roll a D6. On the roll of 1 or 2, the Hero also gains a Curse of the Werewolf card."
        ],
        eliteAbilities: [
          "Howl – In addition to their Fear, Werewolf Feral Kin gain: Terror (1) - A Hero starting their Activation on the same Map Tile automatically takes 1 Horror Hit.",
          "Lightning Speed – +2 Defense and changes targets each turn.",
          "Unflinching Rage – +12 Health",
          "Snapping Bite – Werewolf Feral Kin To Hit rolls of 6+ do +4 damage.",
          "Unstoppable – Regeneration (D6) - At the start of each turn, this Enemy Heals D6 Wounds.",
          "Once Human – Each Werewolf Feral Kin starts with a Grit Token. Any time that model would be killed, discard the Grit and prevent all damage just taken from the source that killed it."
        ]
      }
    }
  },
  {
    name: "Heretic Preacher",
    keywords: [
      "Unholy",
      "Demon",
      "Fanatic"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 3,
    move: 5,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Blasphemy Sermons – Unholy Faith: 3. At the start of its Activation, casts Dark Sermons with a total Unholy Faith Cost up to 3 (drawn one at a time).",
      "Endurance (3) – This Enemy cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).",
      "Demon Host – This Enemy is +1 Damage on all Hits from and against Heroes with Spirit 3 or higher. Immune to the Damage and effects of all Hero Spells.",
      "Hellfire Shotgun – Ranged Attack: Range 5, Shots 1, Damage 2D6. Before making a Combat Attack, makes a free Ranged Attack at a Random Hero within Range. Uses the D8 To Hit. Target is -1 on Defense roll."
    ],
    eliteAbilities: [
      "Necrotic Flesh – The Heretic Preacher is now Endurance (2).",
      "Dark Prophet – The Heretic Preacher now has an Unholy Faith value of 4.",
      "Demonic Concubines – +8 Health. At the start of each turn, place a new Hellfire Succubi Enemy in play in an empty space adjacent to the Heretic Preacher (if possible).",
      "Hell Fury – +2 Combat, +2 Move, and +2 Initiative",
      "Hell Rune Shotgun – The Hellfire Shotgun is +2 Shots, with each shot targeting a Random Hero.",
      "Master of Darkness – +10 Health. The Heretic Preacher is +1 Defense for each other Enemy model currently on its Map Tile."
    ],
    stats: {
      normal: {
        combat: 6,
        damage: 2,
        defense: 4,
        health: "18 +3 per Hero",
        xp: "15+5",
        ranged: {
          toHit: "5+",
          shots: 1,
          damage: "2D6"
        }
      },
      brutal: null
    }
  },
  {
    name: "Wasteland Scavenger Heavy",
    keywords: [
      "Alien",
      "Outlaw",
      "Blasted Wastes"
    ],
    world: "Blasted Wastes",
    Size: "Medium",
    initiative: null,
    move: 7,
    escape: "5+",
    toHit: {
      melee: "4+",
      ranged: "5+"
    },
    abilities: [
      "Snap Fire",
      "Scavenger Heavy – Scavenger Heavies are always placed first, as well as moving and attacking first in their Enemy Group.",
      "Scavenger Warband – If there is not already a Wasteland Warband card in play, draw one for this Enemy group.",
      "Scrap Fire Cannon – Ranged Attack: Range 14, Shots 5, Damage 3. Targets every Hero within Range and Line of Sight.",
      "Tough – Immune to Critical Hits.",
      "Desert Raider – Wasteland Scavengers are +1 Combat for every 2 Weight icon their Target currently carries (rounding down). A Hero that is KO'd by a Wasteland Scavenger's Melee Attack must discard D3 Side Bag/Tech Tokens or 1 Weight icon worth of Items/Scrap.",
      "Initiative – Peril Die, rolled each turn. The turn order rolls it for you."
    ],
    eliteAbilities: [
      "Sniper Scopes – Wasteland Scavenger Ranged To Hit rolls of 6+ now ignore Defense.",
      "Tribal Hunters – +2 Health.",
      "Scavenger's Armor – Wasteland Scavengers now have Armor 5+.",
      "Survival of the Fittest – Endurance (4) - This Enemy cannot take more than 4 Wounds from any single Hit (extra Damage is wasted).",
      "Jagged Metal – Any Hero that takes one or more Wounds from Wasteland Scavenger Melee Attacks during the turn also gains a Bleeding marker.",
      "Whirling Blades – Wasteland Scavenger's Desert Raider ability now gives them +1 Combat for every Weight icon the Target carries."
    ],
    stats: {
      normal: {
        combat: "2*",
        damage: 6,
        defense: 3,
        health: 14,
        xp: "10+5",
        ranged: {
          toHit: "5+",
          shots: 5,
          damage: 3
        }
      },
      brutal: {
        combat: "2*",
        damage: 8,
        defense: 3,
        health: 22,
        xp: "15+5",
        ranged: {
          toHit: "4+",
          shots: 6,
          damage: 3
        },
        toHit: {
          melee: "4+",
          ranged: "4+"
        },
        abilities: [
          "Snap Fire",
          "Scavenger Heavy – Scavenger Heavies are always placed first, as well as moving and attacking first in their Enemy Group.",
          "Scavenger Warband – If there is not already a Wasteland Warband card in play, draw one for this Enemy group.",
          "Scrap Fire Cannon – Ranged Attack: Range 14, Shots 6, Damage 3. Targets every Hero within Range and Line of Sight.",
          "Tough – Immune to Critical Hits.",
          "Desert Raider – Wasteland Scavengers are +1 Combat for every 2 Weight icon their Target currently carries (rounding down). A Hero that is KO'd by a Wasteland Scavenger's Melee Attack must discard D3 Side Bag/Tech Tokens or 1 Weight icon worth of Items/Scrap.",
          "Initiative – Peril Die, rolled each turn. The turn order rolls it for you."
        ],
        eliteAbilities: [
          "Sniper Scopes – Wasteland Scavenger Ranged To Hit rolls of 6+ now ignore Defense.",
          "Tribal Killers – +4 Health and +1 Combat",
          "Scavenger's Armor – Wasteland Scavengers now have Armor 5+.",
          "Survival of the Fittest – Endurance (4) - This Enemy cannot take more than 4 Wounds from any single Hit (extra Damage is wasted).",
          "Jagged Metal – Any Hero that takes one or more Wounds from Wasteland Scavenger Melee Attacks during the turn also gains a Bleeding marker.",
          "Whirling Blades – Wasteland Scavenger's Desert Raider ability now gives them +1 Combat for every Weight icon the Target carries."
        ]
      }
    }
  },
  {"name": "Thunderforged Titan", "keywords": ["Thunderforged", "Massive", "Myth", "Construct"], "world": "Caverns of Cynder", "Size": "XXL (3x3)", "initiative": 2, "move": 4, "escape": "2+", "toHit": {"melee": "4+", "ranged": "5+"}, "abilities": ["Thunderforged – Armor 4+", "Bound Lightning – Tough: Immune to Critical Hits. For each Critical Hit an adjacent Hero assigns to this Enemy, that Hero also takes D3 Wounds, ignoring Defense.", "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 2 Horror Hits.", "Titanic Stride – Moves through other models and changes targets each turn.", "Hammer of the Underworld – May make Melee Attacks at targets up to 6 spaces away. On a basic Melee Attack, every Combat Hit done to the target also causes 1 Combat Hit to every other Hero adjacent to the target. This Enemy's Melee To Hit rolls of 6+ are -1 Defense.", "Titanic Devastation – At the start of its Activation, as well as any time this Enemy takes 5 or more Wounds from an Attack (after Armor), draw and resolve a Titanic Devastation card. Shuffle them each time 1 or more are drawn.", "Fiery Eruption – Whenever the Hold Back the Darkness roll is failed, select D3-1 Random Heroes and place an Eruption marker in their space. Each Bounces 3 times (like a Bomb). Every Hero in the same and adjacent spaces to its final position takes D6 Wounds, ignoring Defense.", "*The Thunderforged Titan gains +10 Health for each Elite ability it has."], "eliteAbilities": ["Steel Grip – Now Melee To Hit 3+", "Underworld Runes – +2 Combat and +2 Damage", "Forged for the End Times – Whenever a Hero is KO'd, move the Darkness marker forward 1 space on the Depth Track.", "Fires of Muspelheim – Fiery Eruption now selects D6-2 Random Heroes instead.", "World Breaker – This Enemy now uses the D8 for all of its Melee To Hit rolls.", "The World's End – Whenever 1 or more Titanic Devastation cards are drawn, roll a D6. On the roll of 4+, draw 1 extra."], "stats": {"normal": {"combat": 4, "damage": 6, "defense": 3, "health": "40 +15 per Hero", "xp": "10+5"}, "brutal": {"initiative": 3, "escape": "3+", "toHit": {"melee": "4+", "ranged": "4+"}, "combat": 6, "damage": 8, "defense": 3, "health": "70 +15 per Hero", "xp": "15+5", "abilities": ["Thunderforged – Armor 4+", "Bound Lightning – Tough: Immune to Critical Hits. For each Critical Hit an adjacent Hero assigns to this Enemy, that Hero also takes D3 Wounds, ignoring Defense.", "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 3 Horror Hits.", "Titanic Stride – Moves through other models and changes targets each turn.", "Hammer of the Underworld – May make Melee Attacks at targets up to 6 spaces away. On a basic Melee Attack, every Combat Hit done to the target also causes 1 Combat Hit to every other Hero on the same Map Tile. This Enemy's Melee To Hit rolls of 6+ are -1 Defense.", "Titanic Devastation – At the start of its Activation, as well as any time this Enemy takes 5 or more Wounds from an Attack (after Armor), draw and resolve a Titanic Devastation card. Shuffle them each time 1 or more are drawn.", "Fiery Eruption – Whenever the Hold Back the Darkness roll is failed, select D3-1 Random Heroes and place an Eruption marker in their space. Each Bounces 3 times (like a Bomb). Every Hero in the same and adjacent spaces to its final position takes D6 Wounds, ignoring Defense.", "*The Thunderforged Titan gains +15 Health for each Elite ability it has."], "eliteAbilities": ["Hateful Eyes – Now Melee To Hit 3+ and Ranged To Hit 3+", "Underworld Lightning – At the start of its Activation each Turn, makes a free Ranged Attack at every Hero within D6 spaces: Shots 4, Damage D6 (ignores Armor).", "Forged for the End Times – Whenever a Hero is KO'd, move the Darkness marker forward 1 space on the Depth Track.", "Fires of Muspelheim – Fiery Eruption now selects D6-2 Random Heroes instead.", "World Breaker – This Enemy now uses the D8 for all of its Melee To Hit rolls.", "The World's End – Whenever 1 or more Titanic Devastation cards are drawn, roll a D6. On the roll of 4+, draw 1 extra."]}}},
  {"name": "MkIIs Scout Tank", "keywords": ["Trederran", "Massive", "Construct"], "world": "Trederra", "Size": "XXL (2x4)", "initiative": 2, "move": 4, "escape": "Automatic", "toHit": {"melee": "—", "ranged": "4+"}, "abilities": ["Tank Movement, Overrun and Heavy Rumble – See the Tank's own rules.", "Unspeakable Terror (2) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 2 Horror Hits.", "Thick Armor Plating – Armor 3+ (only Armor 5+ if Attacked from the Rear Arc or by an Explosive).", "Weak Points – Critical Hits do not ignore this Enemy's Defense. Instead, once per Attack, a Critical Hit assigned to this Enemy may be directed at one of its Weak Points. Each Weak Point may only be targeted once per Turn, by all Heroes.", "Dark Stone Engine – This Hit ignores Armor, but every Hero within 2 spaces of the Tank also takes D3 Corruption Hits.", "Treads – This Hit ignores Defense, and during its next Activation the Tank is -2 Move.", "Crew Shaken – In addition to the normal Damage, the Tank is -1 on all of its To Hit rolls during its next Activation.", "Exhaust Hose – This Hit does no Damage, but instead place an Overheat marker on the Tank. At the start of every turn, if the Tank has 3 or more, it takes 2D6 Wounds, ignoring Defense and Armor, and removes every Overheat marker on the D6 roll of 4+ each.", "Array of Weapons – The Tank is armed with 1 Main Gun, 1 Support Weapon type, and 1 Sponson Weapon type, drawn from the Tank Weapons of War cards. The Main Gun targets a Random Hero within the Front Arc, the Sponson on each side a Random Hero within its Side Arc, and the Support Weapon on each side every Hero within its Side Arc. Sponson and Support Weapons count Range and Line of Sight from the Center Point.", "Armor note – The app rolls Armor 3+. Use 5+ yourself for the Rear Arc and Explosives."], "eliteAbilities": ["Cooling Vents – +10 Health. During its Activation, if the Main Gun has no target, remove 1 Overheat marker from the Tank. The Main Gun no longer has Cooldown.", "Hardened Crew – +10 Health. Heroes may no longer select the Crew Shaken Weak Point for their Critical Hits.", "Razormark Treads – +10 Health. +2 Damage on Overrun Hits.", "Electrified Hull – Every Hero adjacent to the Tank at the end of its Move takes D6 basic Hits. +1 Damage on Overrun Hits.", "Veteran Tank Commander – Ranged To Hit is now 3+. When rolling for Move Orders, add +1 to the roll.", "Refined Dark Stone – The Tank is +2 Move and does +2 Damage on all of its Attacks."], "stats": {"normal": {"combat": null, "damage": null, "defense": 3, "health": "25 +10 per Hero", "xp": "10+5"}, "brutal": {"toHit": {"melee": "—", "ranged": "3+"}, "combat": null, "damage": null, "defense": 4, "health": "45 +10 per Hero", "xp": "15+5", "abilities": ["Tank Movement, Overrun and Heavy Rumble – See the Tank's own rules.", "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile automatically takes 3 Horror Hits.", "Thick Armor Plating – Armor 3+ (only Armor 5+ if Attacked from the Rear Arc or by an Explosive).", "Weak Points – Critical Hits do not ignore this Enemy's Defense. Instead, once per Attack, a Critical Hit assigned to this Enemy may be directed at one of its Weak Points. Roll a D6. If the roll is equal to or higher than the number in brackets, it has the listed effect. Otherwise the Hit bounces away with no effect. Each Weak Point may only be successfully targeted once per Turn, by all Heroes.", "(5+) Dark Stone Engine – This Hit ignores Armor, but every Hero within 2 spaces of the Tank also takes D3 Corruption Hits.", "(4+) Treads – This Hit ignores Defense, and during its next Activation the Tank is -2 Move.", "(3+) Crew Shaken – In addition to the normal Damage, the Tank is -1 on all of its To Hit rolls during its next Activation.", "(5+) Exhaust Hose – This Hit does no Damage, but instead place an Overheat marker on the Tank. At the start of every turn, if the Tank has 3 or more, it takes 2D6 Wounds, ignoring Defense and Armor, and removes every Overheat marker on the D6 roll of 4+ each.", "Array of Weapons – The Tank is armed with 1 Main Gun, 1 Support Weapon type, and 1 Sponson Weapon type, drawn from the Tank Weapons of War cards. The Main Gun targets a Random Hero within the Front Arc, the Sponson on each side a Random Hero within its Side Arc, and the Support Weapon on each side every Hero within its Side Arc. Sponson and Support Weapons count Range and Line of Sight from the Center Point.", "Armor note – The app rolls Armor 3+. Use 5+ yourself for the Rear Arc and Explosives."], "eliteAbilities": ["Cooling Vents – +10 Health. During its Activation, if the Main Gun has no target, remove 1 Overheat marker from the Tank. The Main Gun no longer has Cooldown.", "Veteran Crew – Heroes may no longer select the Crew Shaken Weak Point for their Critical Hits. The Tank does +2 Damage on all of its Attacks.", "Razormark Treads – +15 Health. +2 Damage on Overrun Hits.", "Electrified Hull – Every Hero adjacent to the Tank at the end of its Move takes D6 basic Hits. +1 Damage on Overrun Hits.", "Scout Tank Ace – The Tank's Armor may not be ignored. When rolling for Move Orders, add +1 to the roll.", "Deadly Refined Dark Stone – The Tank is +2 Move and does +2 Damage on all of its Attacks. All of the Tank's Attacks now ignore Armor."]}}},
  {"name": "Trederran Strike Team", "keywords": ["Alien", "Soldier", "Trederran"], "world": "Trederra", "Size": "Medium", "initiative": 6, "move": 6, "escape": "4+", "toHit": {"melee": "4+", "ranged": "3+"}, "abilities": ["Black-Ops – Immune to Status Effect markers.", "Dark Stone Guns – Free Ranged Attack: At end of move, each model fires at a Random Hero. Range 8, Shots 2, Damage D6.", "Strike Tactics – At the start of this Enemy Group's Activation, roll a D6 for the bonus they get this turn. 1: Strike Accuracy, To Hit rolls of 5+ ignore Defense. 2-3: Shatter Grenades, each model throws one at a Random Hero within 4 spaces (same as the Hero Side Bag Token). 4: Deadly Weapons, all of their Attacks are +2 Damage this turn. 5: Jammers, Heroes cannot use Grit until the start of this Enemy's next Activation. 6: Shield Generator, they have Cover 3+ until the start of their next Activation."], "eliteAbilities": ["Veteran Special Forces – +1 Initiative and Tough (Immune to Critical Hits).", "Explosive Shots – Every Ranged Hit with the Dark Stone Guns now also does 1 Dark Stone Guns Hit to each Hero adjacent to the original target.", "Trench Gear – +2 Health and +2 Combat", "Dark Stone Radiation (1) – Any Hero ending their move adjacent to a Strike Team model takes 1 Corruption Hit.", "Highly Trained – Now rolls twice on the Strike Tactics chart at the start of their Activation each turn (Re-roll duplicate result).", "Veterans of the Varden Push – +3 Health and Melee To Hit is now 3+"], "stats": {"normal": {"combat": 4, "damage": 3, "defense": 5, "health": 7, "xp": "20+5", "ranged": {"toHit": "3+", "shots": 2, "damage": "D6"}}, "brutal": {"initiative": 7, "toHit": {"melee": "3+", "ranged": "3+"}, "combat": 6, "damage": 3, "defense": 5, "health": 11, "xp": "30+5", "ranged": {"toHit": "3+", "shots": 3, "damage": "D6"}, "abilities": ["Black-Ops – Immune to Status Effect markers.", "Dark Stone Guns – Free Ranged Attack: At end of move, each model fires at a Random Hero. Range 8, Shots 3, Damage D6.", "Strike Tactics – At the start of this Enemy Group's Activation, roll a D6 for the bonus they get this turn. 1: Strike Accuracy, To Hit rolls of 5+ ignore Defense. 2-3: Shatter Grenades, each model throws one at a Random Hero within 4 spaces (same as the Hero Side Bag Token). 4: Deadly Weapons, all of their Attacks are +2 Damage this turn. 5: Jammers, Heroes cannot use Grit until the start of this Enemy's next Activation. 6: Shield Generator, they have Cover 3+ until the start of their next Activation."], "eliteAbilities": ["Veteran Special Forces – +1 Initiative and Tough (Immune to Critical Hits).", "Explosive Shots – Every Ranged Hit with the Dark Stone Guns now also does 1 Dark Stone Guns Hit to each Hero adjacent to the original target.", "Wet Works – +3 Health and +2 Damage on all Attacks", "Dark Stone Radiation (2) – Any Hero ending their move adjacent to a Strike Team model takes 2 Corruption Hits.", "Highly Trained – Now rolls twice on the Strike Tactics chart at the start of their Activation each turn (Re-roll duplicate result).", "Butchers of Mora-Teb – A Hero that takes 1 or more Wounds from Trederran Strike Team Combat Hits during a Turn, also gains a Bleeding marker."]}}},
  {"name": "Cobarri Headhunters", "keywords": ["Serpentmen", "Tribal", "Jargono"], "world": "Swamps of Jargono", "Size": "Medium", "initiative": 8, "move": 8, "escape": "4+", "toHit": {"melee": "3+", "ranged": "4+"}, "abilities": ["Slither – Moves through other models.", "Shield Block – This Enemy prevents the first 2 Wounds it would take during each Hero's Activation.", "Cobarri Macua Blades – This Enemy's Melee To Hit rolls of 5+ do an extra D6 Damage. If 6+ To Hit, also ignores Armor."], "eliteAbilities": ["Mercenaries – Heroes must discard $5 Gold for every Wound they take from Cobarri Headhunter Melee Attacks.", "Cobarri Strike – +2 Initiative and always enters play as an Ambush.", "Stone Scale Scarring – +4 Health", "Trained Swordplay – +2 Combat", "Death Swing – Cobarri Headhunters now use a D8 for one of their Fight dice during each Melee Attack.", "De'Ka Masters – Cobarri Headhunters now Activate once at their normal Initiative and again at Initiative 3. In addition, Heroes may never Activate before them at their Initiative level."], "stats": {"normal": {"combat": 2, "damage": 2, "defense": 3, "health": 6, "xp": 35}, "brutal": {"combat": 4, "damage": 3, "defense": 3, "health": 10, "xp": 45, "eliteAbilities": ["Mercenaries – Heroes must discard $5 Gold for every Wound they take from Cobarri Headhunter Melee Attacks.", "Cobarri Strike – +2 Initiative and always enters play as an Ambush.", "Trained to Ignore Pain – +5 Health", "Spitting Venom – A Hero starting their Activation adjacent to 1 or more Cobarri must pass an Agility 5+ test or gain D3 Poison markers.", "Death Swing – Cobarri Headhunters now use a D8 for one of their Fight dice during each Melee Attack.", "De'Ka Masters – Cobarri Headhunters now Activate once at their normal Initiative and again at Initiative 3. In addition, Heroes may never Activate before them at their Initiative level."]}}},
  {"name": "Prometheon Defenders", "keywords": ["Robot", "Targa"], "world": "Targa Plateau", "Size": "Large", "initiative": 4, "move": 5, "escape": "3+", "toHit": {"melee": "3+", "ranged": "4+"}, "abilities": ["Prometheus Staff – Free Ranged Attack: At the start of its Activation, fires at a Random Hero. Range 10, Shots 1, Damage Peril Die. Uses the D8 To Hit. Ranged To Hit rolls of 7+ Hit the target Hero as well as every other Hero adjacent to the Target, and are -1 Defense.", "Hardened Shell – Critical Hits only reduce this model's Defense to 2 (instead of 0).", "Control Systems – While at half or less Health remaining, this model needs to roll 1 higher than normal on its To Hit rolls."], "eliteAbilities": ["Ornate Craftsmanship – +2 Health and Tough (Immune to Critical Hits).", "Dark Stone Explosion – When destroyed, every Hero within 2 spaces takes D3 Corruption Hits, as well as 2 Hits that do 2 Damage each.", "Energized Staff Weapons – Now +2 Shots with the Prometheus Staff", "Targeting Matrix – Adds +1 on all of its To Hit rolls targeting a Hero that was not adjacent to it at the start of the Prometheon's Move.", "Independent Arm Actuators – +4 Combat", "Multi-Fist Smash – Prometheon Melee To Hit rolls of 6+ do double damage"], "stats": {"normal": {"combat": 4, "damage": 3, "defense": 4, "health": 12, "xp": "15+5", "ranged": {"toHit": "4+", "range": 10, "shots": 1, "damage": "Peril"}}, "brutal": {"combat": 8, "damage": 3, "defense": 4, "health": 15, "xp": "20+5", "ranged": {"toHit": "4+", "range": 10, "shots": 3, "damage": "Peril"}, "abilities": ["Prometheus Staff – Free Ranged Attack: At the start of its Activation, fires at a Random Hero. Range 10, Shots 3, Damage Peril Die. Uses the D8 To Hit. Ranged To Hit rolls of 7+ Hit the target Hero as well as every other Hero adjacent to the Target, and are -1 Defense.", "Hardened Shell – Critical Hits only reduce this model's Defense to 2 (instead of 0).", "Control Systems – While at half or less Health remaining, this model needs to roll 1 higher than normal on its To Hit rolls."], "eliteAbilities": ["Ornate Craftsmanship – +2 Health and Tough (Immune to Critical Hits).", "Dark Stone Explosion – When destroyed, every Hero within 2 spaces takes D3 Corruption Hits, as well as 2 Hits that do 2 Damage each.", "Ancient Power Core – All Prometheon Attacks are +2 Damage.", "Targeting Matrix – Adds +1 on all of its To Hit rolls targeting a Hero that was not adjacent to it at the start of the Prometheon's Move.", "Built to Last – +5 Health", "Multi-Fist Smash – Prometheon Melee To Hit rolls of 6+ do double damage"]}}},
  {"name": "Monarchy Iron Swords", "keywords": ["Alien", "Soldier", "Monarchy", "Trederran"], "world": "Trederra", "Size": "Medium", "initiative": 5, "move": 5, "escape": "4+", "toHit": {"melee": "3+", "ranged": "4+"}, "abilities": ["Royal Armor – Armor 5+", "Ironmark Blades – Monarchy Iron Swords Melee To Hit rolls of 5+ count as 2 Combat Hits each, while Melee To Hit rolls of 6+ also do +1 Damage and ignore Armor."], "eliteAbilities": ["Ornate Armor – Now Armor 4+. Tough (Immune to Critical Hits).", "Biding Their Time – -2 Initiative and gains +2 Damage against Heroes that have already Activated this Turn. Tough (Immune to Critical Hits).", "Tre'kar Tactics – Now Defense 4 and Range To Hit 3+. Tough (Immune to Critical Hits).", "Cold Warriors – +2 Combat and +2 Health. Tough (Immune to Critical Hits).", "Kharkadon Pistols – At the start of their Activation, each Monarchy Iron Sword makes a Free Ranged Attack against a Random Hero: Range 8, Shots 2, Damage D8 (4 Shots if they also have the Kharkadon Pistols Trait card). Tough (Immune to Critical Hits).", "The Queen's Chosen – Iron Swords now use the D8 for all of their To Hit rolls. Tough (Immune to Critical Hits)."], "stats": {"normal": {"combat": 3, "damage": 2, "defense": 3, "health": 5, "xp": 35}, "brutal": {"initiative": 6, "combat": 5, "damage": 3, "defense": 3, "health": 7, "xp": 50, "abilities": ["Ornate Armor – Armor 4+.", "Tough – Immune to Critical Hits.", "Ironmark Blades – Monarchy Iron Swords Melee To Hit rolls of 5+ count as 2 Combat Hits each, while Melee To Hit rolls of 6+ also do +1 Damage and ignore Armor."], "eliteAbilities": ["Gilded Armor – If a Monarchy Iron Sword's Armor would be ignored, instead it is only reduced to Armor 5+.", "Biding Their Time – -2 Initiative and gains +2 Damage against Heroes that have already Activated this Turn.", "Tre'kar Tactics – Now Defense 4 and Range To Hit 3+", "Finely-Honed Edge – Monarchy Iron Sword Combat Hits are +1 Damage.", "Kharkadon Pistols – At the start of their Activation, each Monarchy Iron Sword makes a Free Ranged Attack against a Random Hero: Range 8, Shots 2, Damage D8 (4 Shots if they also have the Kharkadon Pistols Trait card).", "The Queen's Chosen – Iron Swords now use the D8 for all of their To Hit rolls."]}}},
  {"name": "Shadow Lurkers", "keywords": ["Demon", "Void", "Ancient"], "world": "Mines", "Size": "Large", "initiative": 5, "move": 6, "escape": "3+", "toHit": {"melee": "4+", "ranged": null}, "abilities": ["One with the Shadows – Always counts as having Cover 5+. Also, prioritizes targets by the highest Hero Level (if tied, use highest current XP total).", "Feast of Shadows – The base Damage of each Shadow Lurker Combat Hit is multiplied by the target's Hero Level.", "Fueled by Greed – A Shadow Lurker gains +1 Combat for each Artifact card the target carries that matches the World it is currently in."], "eliteAbilities": ["Quivering Cheeks – Shadow Lurkers now have a base Damage of 3.", "Hate Beyond Time – Melee To Hit is now 3+.", "Hard and Wrinkled Skin – +4 Health and Tough (Immune to Critical Hits).", "The Hunger – +2 Combat for each Hero that has no Artifacts from the World the Shadow Lurker is currently in.", "Absorbs Light – Shadow Lurkers now always count as having Cover 4+.", "“Iiiit’sssss Miiiine” – Shadow Lurker To Hit rolls of 6+ now count as Consume Hits. A Hero that takes one or more Wounds from Consume Hits during a turn must also discard one Artifact card they currently have Equipped."], "stats": {"normal": {"combat": 3, "damage": 2, "defense": 3, "health": 14, "xp": "10+5"}, "brutal": {"combat": 4, "damage": 2, "defense": 3, "health": 18, "xp": "15+5", "initiative": 6, "abilities": ["One with the Darkness – Always counts as having Cover 4+. Also, prioritizes targets by the highest Hero Level (if tied, use highest current XP total).", "Feast of Shadows – The base Damage of each Shadow Lurker Combat Hit is multiplied by the target's Hero Level.", "Fueled by Greed – A Shadow Lurker gains +1 Combat for each Artifact card the target carries that matches the World it is currently in."], "eliteAbilities": ["Quivering Cheeks – Shadow Lurkers now have a base Damage of 3.", "Hate Beyond Time – Melee To Hit is now 3+.", "Hard and Wrinkled Skin – +4 Health and Tough (Immune to Critical Hits).", "The Hunger – +2 Combat for each Hero that has no Artifacts from the World the Shadow Lurker is currently in.", "Light Vacuum – Shadow Lurkers now always count as having Cover 3+.", "“Iiiit’sssss Miiiine” – Shadow Lurker To Hit rolls of 6+ now count as Consume Hits. A Hero that takes one or more Wounds from Consume Hits during a turn must also discard one Artifact card they currently have Equipped."]}}},
  {"name": "Frontier Posse", "keywords": ["Rival", "Frontier"], "world": "Mines", "Size": "Medium", "initiative": 4, "move": 6, "escape": "3+", "toHit": {"melee": "4+", "ranged": "4+"}, "abilities": ["Rival Specialties", "Shootout", "Wild West Pistols – Ranged Attack: Range 6, Shots 2, Damage D6", "Gunfighting – This Enemy's Ranged To Hit rolls of 6+ ignore Defense.", "Frontier Grit – Once per Attack, this Enemy Re-rolls one of its missed To Hit rolls. This Enemy also prevents D3 Wounds from each Critical Hit a Hero assigns to it."], "eliteAbilities": ["Dirty Fighting – +1 Combat and +2 Damage on Combat Hits.", "Dark Stone Upgrades – +1 Combat, +1 Shot, and +1 Defense.", "Heavy Dusters – +6 Health", "Gun Belts – +2 Shots with all Ranged Attacks", "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.", "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."], "stats": {"normal": {"combat": 2, "damage": "D6", "defense": 3, "health": 12, "xp": "10+5", "ranged": {"toHit": "4+", "range": 6, "shots": 2, "damage": "D6"}}, "brutal": {"combat": 3, "damage": "Peril", "defense": 4, "health": 18, "xp": "20+5", "initiative": 5, "ranged": {"toHit": "4+", "range": 6, "shots": 3, "damage": "Peril"}, "abilities": ["Rival Specialties", "Shootout", "Wild West Pistols – Ranged Attack: Range 6, Shots 3, Damage Peril Die", "Gunfighting – This Enemy's Ranged To Hit rolls of 6+ ignore Defense.", "Frontier Grit – Once per Attack, this Enemy Re-rolls one of its missed To Hit rolls. This Enemy also prevents D3 Wounds from each Critical Hit a Hero assigns to it."], "eliteAbilities": ["Dirty Fighting – +1 Combat and +2 Damage on Combat Hits.", "Dark Stone Upgrades – +1 Combat, +1 Shot, and +4 Health.", "Itchy Trigger Fingers – +2 Damage on all Ranged Attacks.", "Gun Belts – +2 Shots with all Ranged Attacks", "Reputation – Each Rival Enemy gains Terror (1) - A Hero starting their Activation on the same Map Tile takes 1 Horror Hit.", "OtherWorld Gear – Draw a Random World card. Each Rival Enemy gains D3 Artifacts from that World. See rules on Veteran Rivals for further details."]}}},
  {"name": "Warden Mk VI Sentries", "keywords": ["Robot", "Vento", "Law", "Blasted Wastes"], "world": "Blasted Wastes", "Size": "Large", "initiative": 3, "move": 4, "escape": "4+", "toHit": {"melee": "3+", "ranged": "3+"}, "abilities": ["Stun Blaster – At the start of this Enemy's Activation, it makes a free Ranged Attack at a Random Hero. Ranged Attack: Range 6, Shots 1, Damage D6. A Hero Wounded by this gains a Stunned marker.", "Shock Baton – This Enemy's Melee To Hit rolls of 6+ are +2 Damage and -1 Defense.", "Energy Shields (2) – This Enemy has 2 Energy Shield Tokens.", "Endurance (3) – May not take more than 3 Wounds from any single Hit."], "eliteAbilities": ["Dead or Alive, You're Coming With Me! – Stun Blasters are now +1 Shot", "From Under the Desert Sands – +1 Combat and always enters play in Ambush", "No Escape – +4 Health and now Escape 6+", "Reinforced Shielding – Now Energy Shields (3)", "Immortus Protocol – Regeneration (2) - Heals 2 Wounds at the start of each Turn", "Velarri Cohort Guards – +2 Combat. A Hero that is KO'd by this Enemy must also discard D6 Items, Dark Stone, Tech tokens, and Side Bag Tokens (any mix)."], "stats": {"normal": {"combat": 3, "damage": 3, "defense": 3, "health": 11, "xp": "10+5", "ranged": {"toHit": "3+", "range": 6, "shots": 1, "damage": "D6"}}, "brutal": {"combat": 4, "damage": 3, "defense": 3, "health": 15, "xp": "15+5", "initiative": 4, "escape": "6+", "ranged": {"toHit": "3+", "range": 6, "shots": 2, "damage": "D6"}, "abilities": ["Stun Blaster – At the start of this Enemy's Activation, it makes a free Ranged Attack at a Random Hero. Ranged Attack: Range 6, Shots 2, Damage D6. A Hero Wounded by this gains a Stunned marker.", "Shock Baton – This Enemy's Melee To Hit rolls of 6+ are +2 Damage and -1 Defense.", "Energy Shields (2) – This Enemy has 2 Energy Shield Tokens.", "Endurance (3) – May not take more than 3 Wounds from any single Hit."], "eliteAbilities": ["Set Blasters to Kill! – Stun Blasters are now 2D6 Damage", "From Under the Desert Sands – +1 Combat and always enters play in Ambush", "Your Sentence Is for Life – +2 Damage on all Attacks", "Reinforced Shielding – Now Energy Shields (3)", "Immortus Protocol – Regeneration (2) - Heals 2 Wounds at the start of each Turn", "Velarri Cohort Guards – +2 Combat. A Hero that is KO'd by this Enemy must also discard D6 Items, Dark Stone, Tech tokens, and Side Bag Tokens (any mix)."]}}},
  {"name": "Drowned Dead", "keywords": ["Undead", "Soldier"], "world": "Mines", "Size": "Medium", "initiative": 2, "move": 2, "escape": "4+", "toHit": {"melee": "5+", "ranged": "5+"}, "abilities": ["Fear (1) – A Hero starting their Activation adjacent takes 1 Horror Hit.", "Corroded Armor – Armor 5+", "Cursed Blades – Any Hero that takes 1 or more Wounds from Drowned Dead Combat Hits during a turn also takes 1 Corruption Hit.", "Endless Hordes – At the end of each Fight Round, while there are 1 or more Drowned Dead on the board, roll a D6. If the roll is higher than the number of Drowned Dead in play, add D6-3 to the Fight, placed adjacent to Random Heroes.", "*While they have any Elite ability, Drowned Dead also gain Melee To Hit 4+."], "eliteAbilities": ["Nightmarish – Each Combat Hit caused by the Drowned Dead also causes 1 Horror Hit to the target.", "“Give Back Our Gold” – Drowned Dead prioritize targets with the most Gold. Discard $10 for each Wound taken from Drowned Dead Attacks.", "Relentless – +2 Health and Drowned Dead Armor cannot be ignored.", "Piercing – +2 Combat and Drowned Dead To Hit rolls of 6+ ignore Armor.", "Flintlock Pistols – At the end of its move, each Drowned Dead makes a free Ranged Attack at a Random Hero using: Range 5, Shots 2, Damage D6", "Burning Eyes – Once per Turn, Drowned Dead may Re-roll their To Hit rolls of 1. Also, Horror Hits caused by Drowned Dead now do +1 Sanity Damage each."], "stats": {"normal": {"combat": 3, "damage": 3, "defense": 4, "health": 2, "xp": "15"}, "brutal": {"combat": 3, "damage": 4, "defense": 4, "health": 4, "xp": "25", "move": 3, "escape": "5+", "toHit": {"melee": "4+", "ranged": "5+"}, "abilities": ["Fear (1) – A Hero starting their Activation adjacent takes 1 Horror Hit.", "Corroded Armor – Armor 5+. This Armor cannot be ignored.", "Cursed Blades – Any Hero that takes 1 or more Wounds from Drowned Dead Combat Hits during a turn also takes 1 Corruption Hit.", "Endless Hordes – At the end of each Fight Round, while there are 1 or more Drowned Dead on the board, roll a D6. If the roll is higher than the number of Drowned Dead in play, add D6-3 to the Fight, placed adjacent to Random Heroes."], "eliteAbilities": ["Nightmarish – Each Combat Hit caused by the Drowned Dead also causes 1 Horror Hit to the target.", "“Give Back Our Gold” – Drowned Dead prioritize targets with the most Gold. Discard $10 for each Wound taken from Drowned Dead Attacks.", "Corrupted Souls – The first Combat Hit a Hero takes from Drowned Dead each Turn (before Defense roll) does double Damage.", "Piercing – +2 Combat and Drowned Dead To Hit rolls of 6+ ignore Armor.", "Flintlock Pistols – At the end of its move, each Drowned Dead makes a free Ranged Attack at a Random Hero using: Range 5, Shots 2, Damage D6", "Burning Eyes – Once per Turn, Drowned Dead may Re-roll their To Hit rolls of 1. Also, Horror Hits caused by Drowned Dead now do +1 Sanity Damage each."]}}},
  {"name": "Draugar", "keywords": ["Undead", "Viking", "Soulless"], "world": "Mines", "Size": "Medium", "initiative": 2, "move": 3, "escape": "4+", "toHit": {"melee": "4+", "ranged": null}, "abilities": ["Fear (2) – A Hero starting its Activation adjacent takes 2 Horror Hits.", "Shields of the Dead – Draugar always count as having a Cover 4+ save.", "Essence Leach – Heroes adjacent to one or more Draugar may not gain or Recover Ability Tokens or Grit.", "Feeds on Darkness – Draugar Melee To Hit rolls of 6+ do +X Damage, where X is equal to the number of Corruption and Mutations the target currently has."], "eliteAbilities": ["Corrupting Aura – Any Hero ending their Move adjacent to one or more Draugar takes 1 Corruption Hit.", "Undead Raiders – Any Hero that takes 1 or more Wounds from Draugar Combat Hits during the turn must also discard a Side Bag Token or Dark Stone (or both if 5 or more Wounds were taken).", "Risen from the Underworld – +2 Health", "Rusty Blades – +1 Combat and +1 Damage", "Ghost Long Ships – +1 Initiative. Always enters play in Ambush and gains +2 Combat during the first turn of the Fight.", "Grave Rage – At the end of each turn, if there are any Draugar on the board, add 1 additional Draugar to the Fight on the D6 roll of 3+, adjacent to a Random Hero."], "stats": {"normal": {"combat": 2, "damage": 4, "defense": 4, "health": 2, "xp": "20"}, "brutal": {"combat": 3, "damage": 5, "defense": 4, "health": 4, "xp": "30", "eliteAbilities": ["Corrupting Aura – Any Hero ending their Move adjacent to one or more Draugar takes 1 Corruption Hit.", "Undead Raiders – Any Hero that takes 1 or more Wounds from Draugar Combat Hits during the turn must also discard a Side Bag Token or Dark Stone (or both if 5 or more Wounds were taken).", "Hel's Army – Tough (Immune to Critical Hits) and +1 Combat", "Raspy Screams – While there are any Draugar on the board, the Hold Back the Darkness roll needs to be 1 higher than normal to succeed.", "Ghost Long Ships – +1 Initiative. Always enters play in Ambush and gains +2 Combat during the first turn of the Fight.", "Grave Rage – At the end of each turn, if there are any Draugar on the board, add 1 additional Draugar to the Fight on the D6 roll of 3+, adjacent to a Random Hero."]}}},
  {"name": "Bile Spiders", "keywords": ["Beast", "Void", "Belly of the Beast"], "world": "Belly of the Beast", "Size": "Small", "initiative": 6, "move": 8, "escape": "4+", "toHit": {"melee": "4+", "ranged": null}, "abilities": ["Countless Swarm – Moves through other models. Up to 3 Spiders may share the same space, though they will not double-up or triple-up unless necessary to reach their target. All spaces that contain 2 or more Spiders allow those Spiders to make their full Combat Attack against all adjacent Heroes. When applying Damage from a Hit, the Hero may divide the Damage between any Spiders in the target's space as they see fit (use Defense for each as normal).", "Spits Void Venom – At the start of its Activation, Spits Venom at a Random Hero within Range 4 using To Hit 4+. If not defended, does no Damage, but target gets a Void Venom marker."], "eliteAbilities": ["Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).", "Venom Spray – Spits Void Venom now targets the Random Hero as well as every Hero adjacent to them (only roll once To Hit for all targets). This Hit is also now -1 Defense.", "Thick Ichor – +2 Health.", "Hardened Shells – +2 Defense.", "Vicious Bite – Now Melee To Hit 3+.", "Burning Venom – Spits Void Venom now also does 3 Damage if the Hit is not defended."], "stats": {"normal": {"combat": 2, "damage": 2, "defense": 0, "health": 3, "xp": "15"}, "brutal": {"combat": 3, "damage": 3, "defense": 0, "health": 5, "xp": "20", "initiative": 7, "eliteAbilities": ["Drop From Above – +1 Combat. Always enters play as an Ambush (except when being placed by a spawner).", "Venom Spray – Spits Void Venom now targets the Random Hero as well as every Hero adjacent to them (only roll once To Hit for all targets). This Hit is also now -1 Defense.", "Rapid Chomping – +2 Combat", "Hardened Shells – +2 Defense.", "Vicious Bite – Now Melee To Hit 3+.", "Burning Venom – Spits Void Venom now also does 3 Damage if the Hit is not defended."]}}},
];

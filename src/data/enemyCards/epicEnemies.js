// Read off the printed Normal and Brutal sheets in Bryan's scans. Rules are condensed.
export const epicEnemies = [
  {
    "name": "The Ancient One",
    "keywords": [
      "Void",
      "Alien",
      "Ancient",
      "Massive"
    ],
    "world": "Mines",
    "Size": "XXL",
    "initiative": 2,
    "move": 5,
    "escape": "4+",
    "toHit": {
      "melee": "3+",
      "ranged": null
    },
    "abilities": [
      "Ancient Doom – At the start of the Fight, draw an Ancient Doom card for The Ancient One.",
      "Unspeakable Terror (4) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 4 Horror Hits.",
      "Endurance (4) – This Enemy cannot take more than 4 Wounds from any single Hit.",
      "Massive Wings – Moves through other models, and changes targets each turn on the D6 roll of 4+.",
      "Sword of Felg'nar – Each successful Melee To Hit roll does a Combat Hit to the target, as well as to every other Hero that is in the same Arc Facing and within 3 spaces. The Ancient One's Combat Hits ignore Armor.",
      "Master of Reality – At the end of each turn, roll 2D6. 2: Enter the Madness, a Random Hero within 3 spaces must pass Agility 5+ or roll once on the Madness table. 3: Temporal Shift, roll 2D6 for how many months pass outside. Next time the Heroes Travel to Town, each Hero adds an extra Travel Hazard. 4: Void Syphon, every Hero must pass Spirit 6+ or discard a Dark Stone or an Item with a Dark Stone icon. 5: Consume, each Hero must discard a Side Bag Token on the D6 roll of 1, 2, or 3. 6: Horrific Roar, each Hero loses 1 Grit. 7: Void Form, The Ancient One gains +1 Initiative until the end of the Fight. 8: Time Shatter, every Hero takes D6 Wounds/Sanity (any mix), ignoring Defense/Willpower. 9: Bolt of Corruption, one Random Hero takes D6 Corruption Hits. 10-11: Summon Minions, draw a World card and a Low Threat from that World to Ambush Attack. 12: Dimensional Sunder, one Random Hero chooses to swap to one of their other Starting Upgrades (including any Item changes), gain D3 Mutations (Re-roll any doubles), or swap Genders. This is permanent."
    ],
    "eliteAbilities": [
      "Feeds on Fear – At the start of The Ancient One's Activation, every Hero within 2 spaces of it must make a Spirit 5+ test. It Heals 2 Wounds for each Hero that fails.",
      "Thick Skin – Now Defense 3 and Tough (Immune to Critical Hits).",
      "Strength in Hate – +1 Combat, and gains an extra +5 Health per Hero.",
      "From Beyond the Stars – Whenever The Ancient One rolls one or more 6s on its Melee To Hit rolls during a turn, immediately draw and play a Growing Dread card.",
      "Ancient Blade – +3 Damage on all of its Combat Hits.",
      "Descent into Darkness – Whenever the Hold Back the Darkness roll is failed, The Ancient One immediately rolls once on its Master of Reality chart."
    ],
    "stats": {
      "normal": {
        "combat": 3,
        "damage": "Peril",
        "defense": 2,
        "health": "40 +20 per Hero",
        "xp": "10+5"
      },
      "brutal": {
        "combat": 5,
        "damage": "Peril",
        "defense": 3,
        "health": "60 +25 per Hero",
        "xp": "15+5",
        "initiative": 4,
        "escape": "5+",
        "abilities": [
          "Ancient Doom – At the start of the Fight, draw an Ancient Doom card for The Ancient One.",
          "Unspeakable Terror (4) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 4 Horror Hits.",
          "Endurance (4) – This Enemy cannot take more than 4 Wounds from any single Hit.",
          "Massive Alien Wings – Moves through other models, and changes targets each turn.",
          "Sword of Felg'nar – Each successful Melee To Hit roll does a Combat Hit to the target, as well as to every other Hero that is in the same Arc Facing and within 3 spaces. The Ancient One's Combat Hits ignore Armor.",
          "Master of Reality – At the end of each turn, roll 2D6. 2: Enter the Madness, a Random Hero within 3 spaces must pass Agility 5+ or roll once on the Madness table. 3: Temporal Shift, roll 2D6 for how many months pass outside. Next time the Heroes Travel to Town, each Hero adds an extra Travel Hazard. 4: Void Syphon, every Hero must pass Spirit 6+ or discard a Dark Stone or an Item with a Dark Stone icon. 5: Consume, each Hero must discard a Side Bag Token on the D6 roll of 1, 2, or 3. 6: Horrific Roar, each Hero loses 1 Grit. 7: Void Form, The Ancient One gains +1 Initiative until the end of the Fight. 8: Time Shatter, every Hero takes D6 Wounds/Sanity (any mix), ignoring Defense/Willpower. 9: Bolt of Corruption, one Random Hero takes D6 Corruption Hits. 10-11: Summon Minions, draw a World card and a Low Threat from that World to Ambush Attack. 12: Dimensional Sunder, one Random Hero chooses to swap to one of their other Starting Upgrades (including any Item changes), gain D3 Mutations (Re-roll any doubles), or swap Genders. This is permanent."
        ],
        "eliteAbilities": [
          "Feeds on Terror – At the start of The Ancient One's Activation, every Hero within 3 spaces of it must make a Spirit 6+ test. It Heals 2 Wounds for each Hero that fails.",
          "Ancient Skin – Tough (Immune to Critical Hits) and Endurance (3).",
          "Reality Unbound – The Ancient One now rolls twice each turn on its Master of Reality chart.",
          "From Beyond the Stars – Whenever The Ancient One rolls one or more 6s on its Melee To Hit rolls during a turn, immediately draw and play a Growing Dread card.",
          "Ancient Blade – +3 Damage on all of its Combat Hits.",
          "Descent into Darkness – Whenever the Hold Back the Darkness roll is failed, The Ancient One immediately rolls once on its Master of Reality chart."
        ]
      }
    }
  },
  {
    "name": "Burrower",
    "keywords": [
      "Beast",
      "Void",
      "Massive"
    ],
    "world": "Mines",
    "Size": "XXL",
    "initiative": 1,
    "move": "*",
    "escape": "3+",
    "toHit": {
      "melee": null,
      "ranged": null
    },
    "abilities": [
      "Writhing Form – When placed, also add Peril Die Tentacles to the Fight (or 6 Tentacles if 5 or 6 Heroes), starting in Ambush. At the start of each turn, if there are fewer Tentacles in play than Heroes, roll a D6. On 4+, add an extra D3+1 Tentacles, in Ambush. While the Burrower is in play, Tentacles do not get Elite abilities. If the Burrower is killed, all Tentacles are removed from play.",
      "Endurance (5) – This Enemy cannot take more than 5 Wounds from any single Hit.",
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 3 Horror Hits.",
      "Flailing Mouth Tentacles – Heroes do not need to make Escape tests to move away from the Burrower. Instead, any time a Hero enters a space or starts their Activation in a space within 2 spaces of it, they must make an Escape test against its Escape value. If failed, the Hero takes D6 Hits.",
      "*World Eater – At the start of its Activation, roll 2D6. 2-3: Devour, a Random Hero within 8 spaces must pass Cunning 5+ or take 2D6 Wounds, ignoring Defense. 4-5 or 10: Burrow, remove the model. At the start of its next Activation, instead of rolling, place it centered in a Random Hero’s space. Models covered are moved adjacent, and Heroes moved take D6 Hits that do 3 Damage each. 6: Regenerate, the Burrower and all Tentacles Heal D6 Wounds each, then roll again. 7: World Shatter, all Heroes take D6+3 Hits and the Darkness moves one space forward on the Depth Track. 8-9: Lash Out, every Hero takes D6 Hits for each Tentacle and Burrower within 2 spaces of them. 11-12: Grinding Jaws, select a Random Hero within 12 spaces. All Heroes in the Burrower’s Arc facing that Hero up to 12 spaces away (even through walls) must pass Agility 5+ or take 12 Hits that do 2 Damage each."
    ],
    "eliteAbilities": [
      "Barbed Tongues – Now Escape 4+, and any Hits a Hero takes from the Flailing Mouth Tentacles do 2 Damage each.",
      "Hardened Skin – Now Defense 3 and Tough (Immune to Critical Hits).",
      "Ancient Creature – The Burrower has an extra +5 Health per Hero and gains Keyword Ancient. All Tentacles are +2 Health and gain Keyword Ancient as well.",
      "Acidic Tentacles – All Tentacles are +1 Damage on their Melee Attacks.",
      "Void Mucus – All Hits done by a result on the World Eater chart are +1 Damage each.",
      "Master of Tentacles – Tentacles may now get Elite abilities based on the Hero Posse Level (but not for other reasons). Roll for these once at the start, lasting for the entire Fight."
    ],
    "stats": {
      "normal": {
        "combat": "*",
        "damage": "*",
        "defense": 2,
        "health": "20 +15 per Hero",
        "xp": "10+5"
      },
      "brutal": {
        "combat": "*",
        "damage": "*",
        "defense": 3,
        "health": "30 +15 per Hero",
        "xp": "25+5",
        "escape": "4+",
        "abilities": [
          "Writhing Form – When placed, also add Peril Die Tentacles to the Fight (or 6 Tentacles if 5 or 6 Heroes), starting in Ambush. At the start of each turn, if there are fewer Tentacles in play than Heroes, roll a D6. On 4+, add an extra D3+1 Tentacles, in Ambush. While the Burrower is in play, Tentacles do not get Elite abilities. If the Burrower is killed, all Tentacles are removed from play.",
          "Endurance (5) – This Enemy cannot take more than 5 Wounds from any single Hit.",
          "Tough – Immune to Critical Hits.",
          "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 3 Horror Hits.",
          "Flailing Mouth Tentacles – Heroes do not need to make Escape tests to move away from the Burrower. Instead, any time a Hero enters a space or starts their Activation in a space within 2 spaces of it, they must make an Escape test against its Escape value. If failed, the Hero takes D6 Hits that do 2 Damage each.",
          "*World Eater – At the start of its Activation, roll 2D6. 2-3: Devour, a Random Hero within 8 spaces must pass Cunning 6+ or take 2 Peril Dice Wounds, ignoring Defense. 4-5 or 10: Burrow, remove the model. At the start of its next Activation, instead of rolling, place it centered in a Random Hero’s space. Models covered are moved adjacent, and Heroes moved take D6 Hits that do 4 Damage each. 6: Regenerate, the Burrower and all Tentacles Heal Peril Die Wounds each, then roll again. 7: World Shatter, all Heroes take 2D6 Hits and the Darkness moves one space forward on the Depth Track. 8-9: Lash Out, every Hero takes Peril Die Hits for each Tentacle and Burrower within 2 spaces of them. 11-12: Grinding Jaws, select a Random Hero within 12 spaces. All Heroes in the Burrower’s Arc facing that Hero up to 12 spaces away (even through walls) must pass Agility 6+ or take 12 Hits that do 3 Damage each."
        ],
        "eliteAbilities": [
          "Tunneling Through Time – Any time the Burrower rolls doubles on its World Eater chart, it gets to roll an additional time on the chart.",
          "Terror from Below – At the start of any turn in which the Burrower is Burrowed (from result 4, 5, or 10 the previous turn), draw a Growing Dread card and play it immediately.",
          "Ancient Creature – The Burrower has an extra +5 Health per Hero and gains Keyword Ancient. All Tentacles are +2 Health and gain Keyword Ancient as well.",
          "Acidic Tentacles – All Tentacles are +1 Damage on their Melee Attacks.",
          "Whipping Appendages – All Tentacles are +2 Initiative and +2 Move.",
          "Master of Tentacles – Tentacles may now get Elite abilities based on the Hero Posse Level (but not for other reasons). Roll for these once at the start, lasting for the entire Fight."
        ]
      }
    }
  },
  {
    "name": "Sand Kraken",
    "keywords": [
      "Beast",
      "Massive"
    ],
    "world": "Mines",
    "Size": "XXL",
    "initiative": null,
    "move": 10,
    "escape": "5+",
    "toHit": {
      "melee": "4+",
      "ranged": null
    },
    "abilities": [
      "Initiative – D6. Roll at the start of each turn.",
      "Unspeakable Terror (3) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 3 Horror Hits.",
      "Endurance (3) – This Enemy cannot take more than 3 Wounds from any single Hit.",
      "Chiton Plating – Critical Hits only reduce this Enemy's Defense to 2 (rather than 0).",
      "Attack Area – When Attacking, targets all Heroes in the Attack Area in front of it, using its full Combat against each target. Heroes there are always considered to be adjacent, and need Escape 5+. Everywhere else, Escape is automatic.",
      "Tunneling – Changes targets each turn on the D6 roll of 4+, and always Moves through other models.",
      "Soulless Eye – Any Hero in either of the 2 Eye spaces may target the Eye with their Attacks (before rolling), ignoring Defense. For each To Hit roll that misses, the Hero takes D6 Sanity Damage, ignoring Willpower.",
      "*Tentacle Mouths – For each Hit done to a Hero, draw a random Kraken Attack marker (the Hero gets Defense to prevent it unless noted). Bite: Peril Die Damage. Smash: D6 Damage, ignores Defense. Spit Acid: D8 Damage, ignoring any Armor, then roll a D6 for every Armor item equipped and discard it on 1. Entangle: ignores Defense, no Damage. Stays on the Hero until they Move away. While Entangled, the Hero is -1 to Defense rolls and further Entangle Hits do 2D6 Damage, ignoring Defense."
    ],
    "eliteAbilities": [
      "Darting Tentacles – Melee To Hit is now 3+.",
      "Ancient – An extra +5 Health per Hero and gains Keyword Ancient.",
      "Shifting Sand – Now uses the D8 for Initiative, and Heroes targeting the Eye require 1 higher on their To Hit rolls than normal (4+ needs a 5+, etc).",
      "Extra Tentacle Mouths – +2 Combat.",
      "Shriek – +1 Combat. Add 3 Shriek markers to the Kraken Attack marker pool. No Defense roll to prevent the Shriek itself. Causes D6 Hits that each do Damage equal to the target’s Hero Level (normal Defense allowed).",
      "Eye of the Abyss – +1 Combat. Add 3 Abyss markers to the Kraken Attack marker pool. No Defense roll to prevent the Abyss itself. The Hero makes a Spirit 6+ test. For every 6+ rolled, gain 15 XP. For each failed roll, take a Horror Hit that does 3 Sanity Damage (Willpower allowed). For every 1, also take 1 Corruption Hit."
    ],
    "stats": {
      "normal": {
        "combat": 4,
        "damage": "*",
        "defense": 4,
        "health": "20 +10 per Hero",
        "xp": "15+5"
      },
      "brutal": {
        "combat": 6,
        "damage": "*",
        "defense": 4,
        "health": "40 +15 per Hero",
        "xp": "25+5",
        "toHit": {
          "melee": "3+",
          "ranged": null
        },
        "abilities": [
          "Initiative – Peril Die. Roll at the start of each turn.",
          "Unspeakable Terror (4) – A Hero starting their Activation on the same or adjacent Map Tile as this Enemy takes 4 Horror Hits.",
          "Endurance (3) – This Enemy cannot take more than 3 Wounds from any single Hit.",
          "Chiton Plating – Critical Hits only reduce this Enemy's Defense to 2 (rather than 0).",
          "Attack Area – When Attacking, targets all Heroes in the Attack Area in front of it, using its full Combat against each target. Heroes there are always considered to be adjacent, and need Escape 5+. Everywhere else, Escape is automatic.",
          "Tunneling – Changes targets each turn on the D6 roll of 4+, and always Moves through other models.",
          "Soulless Eye – Any Hero in either of the 2 Eye spaces may target the Eye with their Attacks (before rolling), ignoring Defense. For each To Hit roll that misses, the Hero takes D6 Sanity Damage, ignoring Willpower.",
          "*Tentacle Mouths – For each Hit done to a Hero, draw a random Kraken Attack marker (the Hero gets Defense to prevent it unless noted). Bite: Peril Die +2 Damage. Smash: D6+2 Damage, ignores Defense. Spit Acid: 2D6 Damage, ignoring any Armor, then roll a D6 for every Armor item equipped and discard it on 1 or 2. Entangle: ignores Defense, no Damage. Stays on the Hero until they Move away. While Entangled, the Hero is -1 to Defense rolls and further Entangle Hits do 2 Peril Dice Damage, ignoring Defense."
        ],
        "eliteAbilities": [
          "Squeeze – Entangled Heroes take D6 Wounds, ignoring Defense, at the start of each turn.",
          "Ancient – An extra +5 Health per Hero and gains Keyword Ancient.",
          "Shifting Sand – Now uses the D8+2 for Initiative, and Heroes targeting the Eye require 1 higher on their To Hit rolls than normal (4+ needs a 5+, etc).",
          "Tentacle Mouths with Human Heads – +2 Combat. Each Hit also causes a Horror Hit.",
          "Shriek – +2 Combat. Add 3 Shriek markers to the Kraken Attack marker pool. No Defense roll to prevent the Shriek itself. Causes D6 Hits that each do Damage equal to the target’s Hero Level (normal Defense allowed).",
          "Eye of the Abyss – +2 Combat. Add 3 Abyss markers to the Kraken Attack marker pool. No Defense roll to prevent the Abyss itself. The Hero makes a Spirit 6+ test. For every 6+ rolled, gain 15 XP. For each failed roll, take a Horror Hit that does 3 Sanity Damage (Willpower allowed). For every 1, also take 1 Corruption Hit."
        ]
      }
    }
  },
  // Void Magus and Alpha Void Hound: from the "Masters of the Void" record sheets, which may be fan-made.
  {
    name: "Void Magus",
    keywords: [
      "Void",
      "Magik"
    ],
    world: "Mines",
    Size: "Medium",
    initiative: 7,
    move: 7,
    escape: "3+",
    toHit: {
      melee: "4+",
      ranged: "4+"
    },
    abilities: [
      "Shootout",
      "Void Magik – At the start of its Activation, if not adjacent to a Hero (after any Retreat move), it rolls a D6. On 1-3 it hurls a Void Bolt, targeting as per Shootout. On 4-6 it casts a random Spell from the Void Magik deck, at Spell Level 3.",
      "Void Bolt – Ranged Attack: Range 16, Shots 3, Damage 2 Ignores Defense",
      "Phase Dagger – Its Combat Hits ignore Defense. When making a Melee Attack, it attacks every adjacent Hero.",
      "Void Shield – Immune to Critical Hits unless adjacent to attacker."
    ],
    eliteAbilities: [
      "Ceremonial Blades – +1 Combat",
      "Ensnaring Face Tentacles – The Void Magus is now Melee To Hit 3+ and Escape 5+.",
      "Regeneration (3) – Heals 3 wounds at the start of each turn.",
      "Void Death – When killed, the Void Magus implodes! Every Hero within 2 spaces of the model immediately takes D8 Hits.",
      "Magik Mastery – The Void Magus's Void Magik Spells are cast at 1 higher level than normal. If already at max level, it will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
      "Magik Mastery – The Void Magus's Void Magik Spells are cast at 1 higher level than normal. If already at max level, it will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes)."
    ],
    stats: {
      normal: {
        combat: 2,
        damage: "Peril",
        defense: 2,
        health: 25,
        xp: "10+5",
        ranged: {
          toHit: "4+",
          shots: 3,
          damage: 2
        }
      },
      brutal: {
        combat: 3,
        damage: "Peril",
        defense: 2,
        health: 30,
        xp: "20+5",
        ranged: {
          toHit: "3+",
          shots: 3,
          damage: 2
        },
        initiative: 8,
        escape: "5+",
        toHit: {
          melee: "3+",
          ranged: "3+"
        },
        eliteAbilities: [
          "Void Lightning – Void Bolt is now Damage 3.",
          "Regeneration (3) – Heals 3 wounds at the start of each turn.",
          "Void Death – When killed, the Void Magus implodes! Every Hero within 2 spaces of the model immediately takes D8 Hits.",
          "Magik Mastery – The Void Magus's Void Magik Spells are cast at 1 higher level than normal. If already at max level, it will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
          "Magik Mastery – The Void Magus's Void Magik Spells are cast at 1 higher level than normal. If already at max level, it will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes).",
          "Magik Mastery – The Void Magus's Void Magik Spells are cast at 1 higher level than normal. If already at max level, it will cast both a Spell and a Void Bolt each turn (or a Spell and Melee Attack if adjacent to one or more Heroes)."
        ]
      }
    }
  },
  {
    name: "Alpha Void Hound",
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
      "Alpha Void Hound – Critical Hits only reduce its Defense by half, rounding down.",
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
        damage: 2,
        defense: "*",
        health: 15,
        xp: "20+5"
      },
      brutal: {
        combat: 8,
        damage: 3,
        defense: "*",
        health: 24,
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
    name: "Dark Acolytes",
    keywords: ["Cult", "Fanatic", "Crimson Hand", "Magik"],
    world: "Mines",
    Size: "Medium",
    initiative: 5,
    move: 5,
    escape: "3+",
    toHit: { melee: "4+", ranged: "4+" },
    abilities: [
      "Zealots – +1 Damage on all its Combat Hits for each Wound marker it has.",
      "Runic Protection – Immune to Critical Hits unless the Attacker is adjacent. Cover 4+ against all Damage and effects from Spells, Explosives and Attacks that include (or are modified by) an Item with a Dark Stone icon. This Cover cannot be ignored.",
      "Arcane Lore – At the start of the Group's Activation, roll a D6 for each model. On 4+ it casts an Arcane Magik Spell as well as its normal Attack."
    ],
    eliteAbilities: [
      "Ceremonial Daggers – Melee To Hit rolls of 6+ ignore Defense.",
      "Ritual Sacrifice – Melee To Hit and Ranged To Hit are now 3+.",
      "Servants of Ro'Kal – +2 Health. Runic Protection is now Cover 3+.",
      "Amulets of So'bat Kur – While any Dark Acolytes are on the board, all Enemies gain +1 Defense.",
      "Dark Arts – +2 Health and +1 Combat for each Darkness card that Remains in Play. If there are none when this Group enters play, discard from the Darkness deck until you find one and put it into play.",
      "Forbidden Lore – Arcane Lore now casts Spells on 3+."
    ],
    stats: {
      normal: { combat: 3, damage: 2, defense: 3, health: 8, xp: 35 },
      brutal: {
        combat: 5, damage: 2, defense: 3, health: 10, xp: 45, initiative: 6,
        toHit: { melee: "3+", ranged: "3+" },
        abilities: [
          "Zealots – +1 Damage on all its Combat Hits for each Wound marker it has.",
          "Runic Protection of Ro'Kal – Immune to Critical Hits unless the Attacker is adjacent. Cover 3+ against all Damage and effects from Spells, Explosives and Attacks that include (or are modified by) an Item with a Dark Stone icon. This Cover cannot be ignored.",
          "Arcane Lore – At the start of the Group's Activation, roll a D6 for each model. On 4+ it casts an Arcane Magik Spell as well as its normal Attack."
        ],
        eliteAbilities: [
          "Ceremonial Daggers – Melee To Hit rolls of 6+ ignore Defense.",
          "Corrupted Offerings – Side Bag Tokens cannot be used on a Map Tile with a Dark Acolyte on it.",
          "Orb of Ro'Kal – Combat Hits are +1 Damage for each Corruption Point the target Hero has.",
          "Amulets of So'bat Kur – While any Dark Acolytes are on the board, all Enemies gain +1 Defense.",
          "Dark Arts – +2 Health and +1 Combat for each Darkness card that Remains in Play. If there are none when this Group enters play, discard from the Darkness deck until you find one and put it into play.",
          "Forbidden Lore – Arcane Lore now casts Spells on 3+."
        ]
      }
    }
  },
];

// Targa Plateau Encounter deck.
// Transcribed from Nox's card scans. One entry per unique card.

export const targaEncounters = [
  {
    id: "targa_cold_intelligence",
    name: "Cold Intelligence",
    tags: [
      "Active",
      "Cold",
      "Insanity"
    ],
    target: "One Hero",
    test: {
      stat: "Cunning",
      target: "6+",
      success: [
        "Gain 25 XP for each 6+",
        "Place a marker here for each 6+."
      ],
      fail: []
    },
    effects: [
      "Every Hero not currently on this Map Tile is immediately teleported to any space of this Map Tile (player's choice).",
      "For every 1 rolled, take Peril Die Horror Hits.",
      "After the test, if there are total markers here equal to or greater than the Hero Posse Level +2, the Intelligence unseals the doors. If not, another Hero must attempt the test. Every Hero must try before a Hero can try again."
    ]
  },
  {
    id: "targa_trail_gone_cold",
    name: "Trail Gone Cold",
    tags: [
      "Active",
      "Lost"
    ],
    target: "Random Hero",
    test: {
      stat: "Luck",
      target: "5+",
      success: [
        "Gain 30 XP",
        "The next Exploration Token you reveal automatically counts as having a Clue Icon."
      ],
      fail: [
        "Roll a D6 for each Clue icon you have already discovered. On the roll of 1 or 2, discard it."
      ]
    },
    effects: [
      "This Map Tile always has at least two exit Doors."
    ]
  },
  {
    id: "targa_still_running",
    name: "Still Running",
    tags: [
      "Environment",
      "Tech"
    ],
    target: "Each Hero",
    test: {
      stat: "Agility",
      target: "4+",
      success: [],
      fail: [
        "The pitch of the throbbing sound changes, along with its frequency! Something is wrong... It's like it knows you're here!",
        "Attack! Draw a Threat card"
      ]
    },
    effects: [
      "All exits on this Map Tile are considered to have a Door, regardless of the number of Door Icons on the Exploration Token."
    ]
  },
  {
    id: "targa_ancient_pylon",
    name: "Ancient Pylon",
    tags: [
      "Active",
      "Puzzle"
    ],
    effects: [
      "One Hero: Lore 5+",
      "or",
      "One Hero: Agility 6+",
      "If successful, you use your knowledge of the ancient systems or your speed to dodge the lasers to get close enough to shut it down. Gain 50XP and the way forward is clear.",
      "If failed, take D6 Hits that do 3 Damage each! A different Hero may now try the test.",
      "All forward exits from this room are blocked and each Hero is allowed to try the test in place of their movement each turn until one of them passes."
    ]
  },
  {
    id: "targa_crumbling_ruins",
    name: "Crumbling Ruins",
    tags: [
      "Environment"
    ],
    target: "Each Hero",
    test: {
      stat: "Agility",
      target: "4+",
      success: [],
      fail: []
    },
    effects: [
      "For every Hero that fails this test, all Heroes take D6 Hits as broken stonework crumbles and falls on them from above!",
      "For every 6 that a Hero rolls while making this test, they may collect a Dark Stone shard, scattered amongst the ruins."
    ]
  },
  {
    id: "targa_ancient_controls",
    name: "Ancient Controls",
    tags: [
      "Environment",
      "Tech"
    ],
    choices: [
      {
        label: "Attempt to use the panel",
        test: {
          stat: "Cunning",
          target: "6+",
          success: [
            "Gain 60 XP",
            "Roll a D6."
          ],
          fail: []
        },
        effects: [
          "One Hero makes the test",
          "1-2 Awakening - You may have pressed the wrong button. Attack! - 2 Targa Pylons",
          "3-5 Powering Up - More lights come on. Next time you reveal an Exploration Token, you may discard it and Re-draw.",
          "6 Tech Cache - A panel opens. Each Hero may draw an Artifact."
        ]
      },
      {
        label: "Ignore it and move on",
        effects: [
          "Nothing happens as you pass it by."
        ]
      }
    ]
  },
  {
    id: "targa_something_under_the_ice",
    name: "Something Under the Ice",
    tags: [
      "Environment",
      "Ice"
    ],
    choices: [
      {
        label: "Dig it out of the ice",
        test: {
          stat: "Luck",
          target: "5+",
          success: [
            "Every Hero may draw a Loot card as the shadow is revealed to be a stash of goods."
          ],
          fail: [
            "As you get close, the thing bursts out of the ice! Shrieking and stretching its form as it scurries past you, the Mimic Beast escapes into the dark! Draw 2 Growing Dread cards."
          ]
        },
        effects: [
          "Random Hero makes the test"
        ]
      },
      {
        label: "Do not disturb the thing in the ice",
        effects: [
          "As you pass it by, you can't shake the feeling it knows you were there. Draw a Growing Dread card."
        ]
      }
    ]
  },
  {
    id: "targa_the_forbidden_passage",
    name: "The Forbidden Passage",
    tags: [
      "Environment",
      "Explore"
    ],
    remainsInPlay: true,
    effects: [
      "This Room has an extra Door, in addition to those listed on the Exploration Token. Reveal Map Cards from the top of the deck until you have found 3 Passages, then attach these Passages in a continuous chain, in order, to the extra Door (shuffle the other revealed Map Cards back into the deck) and move the Hero Posse marker 3 spaces forward on the Depth Track (as normal). For Passages with multiple exits, place End Caps on all but 1 exit.",
      "Any time a Hero ends their Move on one of these Passage Map Tiles, they take 1 Corruption Hit.",
      "While on one of these Passages, or further down that path, any time a Hero draws one or more Loot cards, draw one extra."
    ]
  },
  {
    id: "targa_dead_alien_hunter",
    name: "Dead Alien Hunter",
    tags: [
      "Active",
      "Death",
      "Trun"
    ],
    target: "One Hero",
    test: {
      stat: "Strength",
      target: "6+",
      success: [
        "You pry the object from his death grip! Draw 3 Targa Artifacts and choose one to keep (discard the others)."
      ],
      fail: []
    },
    effects: [
      "The same Hero must then make the following:",
      "Luck 5+",
      "If successful, gain 20 XP. If failed, the alien was not as dead as he appeared! He reaches out and grabs you, threatening to crush the life out of you before gasping and falling limp. Take 2D6 Wounds, ignoring Defense."
    ]
  },
  {
    id: "targa_avalanche",
    name: "Avalanche",
    tags: [
      "Active",
      "Ice"
    ],
    target: "Each Hero",
    test: {
      stat: "Agility",
      target: "5+",
      success: [],
      fail: [
        "Take 2D6 Hits and roll a D6. On the roll of 1 or 2, you must also discard an Item, Token from your Side Bag, or one Dark Stone shard."
      ]
    }
  },
  {
    id: "targa_ice_scarabs",
    name: "Ice Scarabs",
    tags: [
      "Active",
      "Swarm"
    ],
    effects: [
      "Every Hero immediately takes 2D6 - their Strength Wounds with no Defense as they try to fend off the attacking swarm. They also gain D6 x 10XP."
    ]
  },
  {
    id: "targa_steep_ledge",
    name: "Steep Ledge",
    tags: [
      "Environment",
      "Pit"
    ],
    remainsInPlay: true,
    target: "Each Hero",
    test: {
      stat: "Strength",
      target: "4+",
      success: [],
      fail: [
        "The Hero must discard a Token from their Side Bag as they stumble, dropping it over the edge."
      ]
    },
    effects: [
      "Any Hero ending their Move on this Map Tile must make the following:",
      "For every 1 the Hero rolled, they take 2 Sanity Damage with no Willpower save, as the abyssal pull tears at their mind with vertigo."
    ]
  },
  {
    id: "targa_moving_shadows",
    name: "Moving Shadows",
    tags: [
      "Active",
      "Void"
    ],
    target: "Random Hero",
    test: {
      stat: "Spirit",
      target: "5+",
      success: [
        "Gain 20 XP",
        "The shadows recede, revealing something of value. Draw a Loot card."
      ],
      fail: [
        "You are pulled screaming into the shadows! Take 3 Hits and 3 Horror Hits, with each doing 2 Damage as you claw your way back into the light!"
      ]
    }
  },
  {
    id: "targa_freezing_chill",
    name: "Freezing Chill",
    tags: [
      "Environment",
      "Cold"
    ],
    remainsInPlay: true,
    effects: [
      "While in the Targa Plateau:",
      "At the end of a Hero's Move each turn (except during a Fight), add up the number of spaces they moved + the number of Clothing Items they have equipped. If the total is less than 5, that Hero takes D3 Wounds/Sanity Damage (any mix), ignoring Defense/Willpower."
    ]
  },
  {
    id: "targa_dark_stone_experiments",
    name: "Dark Stone Experiments",
    tags: [
      "Environment",
      "Hazard"
    ],
    remainsInPlay: true,
    effects: [
      "Any Hero ending their Move on this Map Tile takes 1 Corruption Hit from the warping energies.",
      "This Map Tile may be Scavenged up to 5 times. For every Scavenge card drawn, also gain 1 Dark Stone."
    ]
  },
  {
    id: "targa_countdown_to_madness",
    name: "Countdown to Madness",
    tags: [
      "Active",
      "Time"
    ],
    remainsInPlay: true,
    effects: [
      "Place a Wound marker (the Countdown) on the Darkness Starts space of the Depth Track. At the start of each turn, move the Countdown 1 space forward on the track.",
      "The first time the Countdown reaches the Darkness marker, add D3 Growing Dread cards to the stack.",
      "When the Countdown reaches the Hero Posse marker, every Hero takes 2D6 Sanity Damage, ignoring Willpower.",
      "When the Countdown reaches the Mine Entrance, the Mission is failed.",
      "If every Hero spends 2 Grit at the same time, cancel this card."
    ]
  },
  {
    id: "targa_failed_experiment",
    name: "Failed Experiment",
    tags: [
      "Active",
      "Tech",
      "Creature"
    ],
    choices: [
      {
        label: "Investigate the Scene",
        test: {
          stat: "Cunning",
          target: "5+",
          success: [
            "Immediately draw D3 Scavenge cards."
          ],
          fail: []
        },
        effects: [
          "Each Hero makes the test",
          "If more than half of the Heroes fail this test, something is lurking in the shadows! Move the Darkness D3 spaces forward on the Depth Track."
        ]
      },
      {
        label: "Get out of here, fast",
        effects: [
          "Move the Hero Posse Marker 2 spaces forward on the Depth Track."
        ]
      }
    ]
  },
  {
    id: "targa_a_scream_beyond_time",
    name: "A Scream Beyond Time",
    tags: [
      "Active",
      "Terror"
    ],
    target: "Each Hero",
    test: {
      stat: "Spirit",
      target: "4+",
      success: [
        "Gain 10 XP for each 4+"
      ],
      fail: [
        "Take D6 Horror Hits."
      ]
    },
    effects: [
      "Then...",
      "Random Hero: Lore 5+",
      "If successful, you have a revelation about the images in your mind! For each 5+ rolled, you may choose a Darkness, Encounter, or Growing Dread card currently in play and discard it."
    ]
  },
  {
    id: "targa_long_abandoned",
    name: "Long Abandoned",
    tags: [
      "Environment",
      "Explore"
    ],
    target: "Each Hero",
    test: {
      stat: "Lore",
      target: "5+",
      success: [
        "Gain 10 XP for each 5+",
        "Draw a Scavenge card for each 5+"
      ],
      fail: []
    }
  },
  {
    id: "targa_gurgling_in_the_dark",
    name: "Gurgling in the Dark",
    tags: [
      "Active",
      "Terror"
    ],
    remainsInPlay: true,
    effects: [
      "Any time a Hero ends their Move on this Map Tile, they must make a Willpower test.",
      "If failed, choose one of the following:",
      "- Draw a Growing Dread card and add it to the stack.",
      "or",
      "- Move the Darkness 1 space forward on the Depth Track",
      "or",
      "- Take D6 Sanity Damage, ignoring Willpower."
    ]
  },
  {
    id: "targa_ancient_writing",
    name: "Ancient Writing",
    tags: [
      "Active",
      "Puzzle"
    ],
    target: "One Hero",
    test: {
      stat: "Lore",
      target: "6+",
      success: [
        "Gain 25 XP",
        "All Heroes may draw a Loot card as a panel in the wall slides open."
      ],
      fail: [
        "Touching the symbols seems to have provoked a response, as nearby pylons begin powering up!",
        "Attack! - 1-3 Heroes: 1 Targa Pylon; 4-6 Heroes: 2 Targa Pylons"
      ]
    }
  },
  {
    id: "targa_cracked_ice",
    name: "Cracked Ice",
    tags: [
      "Environment"
    ],
    remainsInPlay: true,
    effects: [
      "The ground here is unstable!",
      "Any time you enter a space on this Map Tile, you must either spend an extra 2 spaces of Move or roll a D6. On the roll of 1 or 2, your movement ends as the ground beneath you crumbles! Take D6 Wounds with no Defense as you fall through to the frigid water and shards of ice below before pulling yourself back up.",
      "This has no effect on enemy movement."
    ]
  },
  {
    id: "targa_sealed_chamber",
    name: "Sealed Chamber",
    tags: [
      "Environment",
      "Explore"
    ],
    effects: [
      "Select a Random exit from this Room and place an End Cap there and a marker. This represents the Massive Door."
    ],
    choices: [
      {
        label: "Use the Console to open the Door",
        test: {
          stat: "Cunning",
          target: "6+",
          success: [
            "Gain 40 XP",
            "The Massive Door opens! Draw a Map Card (Re-draw Passages) and place that Map Tile, replacing the End Cap. Put 2 Exploration Tokens on this Map Tile, but ignore any Doors on the Tokens when revealed (Gates still work)."
          ],
          fail: []
        },
        effects: [
          "One Hero makes the test"
        ]
      },
      {
        label: "Leave it Sealed",
        effects: [
          "Some things are better left unknown.",
          "No Effect."
        ]
      }
    ]
  },
  {
    id: "targa_ice_storm",
    name: "Ice Storm",
    tags: [
      "Environment",
      "Weather",
      "Cold",
      "Ice"
    ],
    remainsInPlay: true,
    effects: [
      "At the start of each turn, every Hero in the Targa Plateau takes 2 Hits from the blizzard (unless on an Interior Map Tile).",
      "Heroes that are normally 'Immune to Weather effects' are still effected by this Ice Storm (such is the extreme cold), but only take 1 Hit instead.",
      "(If multiple copies of Ice Storm are in play, the effect is cumulative)."
    ]
  },
  {
    id: "targa_heart_of_the_city",
    name: "Heart of the City",
    tags: [
      "Environment",
      "Hazard"
    ],
    remainsInPlay: true,
    effects: [
      "Any Hero ending their Move on this Map Tile takes 2 Hits from the cascading energy surges."
    ]
  },
  {
    id: "targa_the_blinking_light",
    name: "The Blinking Light",
    tags: [
      "Active",
      "Tech",
      "Stranger"
    ],
    target: "Each Hero",
    test: {
      stat: "Lore",
      target: "4+",
      success: [
        "Gain 10 XP for each 4+"
      ],
      fail: []
    },
    effects: [
      "If at least one 6+ was rolled, you also gain a greater understanding of this ancient and powerful, alien civilization - until the end of this Adventure, you roll 1 extra die on all Skill tests while in the Targa Plateau."
    ]
  },
  {
    id: "targa_cryo_tubes",
    name: "Cryo Tubes",
    tags: [
      "Active",
      "Tech"
    ],
    effects: [
      "Each Hero may try to open one of the Cryo Tubes if they want.",
      "One Hero: Lore 5+",
      "or",
      "One Hero: Cunning 6+",
      "If successful, gain 50XP and roll a D6.",
      "1 Ambush Attack! - Draw a LOW Threat card to discover what was trapped inside. These Enemies start targeting your Hero.",
      "2-4 Dead Humanoid - The occupant seems to have been dead for centuries.",
      "5-6 Dreadful Experiment - You take a sample of the contents from the tube. Gain D3 Tonic Tokens."
    ]
  },
  {
    id: "targa_look_out",
    name: "Look Out!",
    tags: [
      "Active",
      "Attack"
    ],
    effects: [
      "Attack! - You are attacked by an Otherworld Threat native to the Targa Plateau."
    ]
  },
  // Spider pack, scanned 29 December 2026.
  { id: 'targa_webbed_egg_sacks', name: 'Webbed Egg Sacks', tags: ['Encounter', 'Environment', 'Attack'], flavor: 'Thick webs hold large, leathery egg sacks to the walls and floor. You lean in, and the nearest one bulges as something moves inside.', effects: ['Each Hero: Cunning 6+. If passed, gain 25 XP. If failed, gain D3-1 Webbed markers.', 'If half or more of the Heroes failed this test, Attack! 2 Peril Dice Ancient Spiders and 2 Egg Sacks'] },
];

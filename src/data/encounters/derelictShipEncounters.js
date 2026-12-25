// Derelict Ship Encounter deck.
// Transcribed from Nox's card scans. One entry per unique card.

export const derelictShipEncounters = [
  {
    id: "ship_crewmans_log",
    name: "Crewman's Log",
    tags: [
      "Active",
      "Recording"
    ],
    target: "Each Hero",
    test: {
      stat: "Cunning",
      target: "5+",
      success: [
        "Gain 10 XP",
        "Heal D6 Sanity Damage"
      ],
      fail: [
        "Take D6 Horror Hits as your mind reels at the horror that consumed the crew of this ship... the horror that now awaits you!"
      ]
    },
    effects: [
      "For every 2 Heroes that failed this test, also add a Growing Dread card to the stack."
    ]
  },
  {
    id: "ship_teleportation_node",
    name: "Teleportation Node",
    tags: [
      "Environment",
      "Tech"
    ],
    effects: [
      "Place a Teleportation Node marker in any empty space of the Map Tile. Any model in a space with a Teleportation Node may spend 1 Move to instantly teleport to the space that contains the corresponding Teleportation Node marker (unless already occupied). If it is the first time that this Teleportation Node is being used, when the 1 Move is spent, draw a Map Card and place that Map Tile, as a new segment of the board, with a corresponding Teleportation Node marker in any space of the tile (move the Hero Posse marker on the Depth Track and place an Exploration Token as normal, if it is a Room. The entry Door of that Tile always counts as an extra open Doorway). If drawn in a Fixed Map Mission, place the corresponding Node in a Random Room already on the board instead."
    ]
  },
  {
    id: "ship_repair_drones",
    name: "Repair Drones",
    tags: [
      "Active",
      "Tech",
      "Robot"
    ],
    target: "One Hero",
    test: {
      stat: "Cunning",
      target: "6+",
      success: [
        "You are able to re-set the drone's pathway to explore ahead and shore up any damaged bulkheads. The next time a Hull Breach Depth Event would be triggered, cancel that event."
      ],
      fail: []
    }
  },
  {
    id: "ship_trust_no_one",
    name: "Trust No One",
    tags: [
      "Active",
      "Recording"
    ],
    effects: [
      "Every Hero immediately takes 3 Horror Hits.",
      "Heroes may not Scavenge until after the next Fight, and...",
      "Any Hero that currently has one or more Wounds/Sanity Damage on them must draw and hold a Scavenge card, without revealing what it is. Any time a Hero with a Scavenge card ends their move adjacent to other Heroes, those other Heroes each take 3 Horror Hits. A Hero may spend 2 Grit to discard their Scavenge card. At the start of the next Fight, every Hero with a Scavenge card reveals and discards it. For each card that is NOT a Nothing Here, draw a Growing Dread card and add it to the stack."
    ]
  },
  {
    id: "ship_damaged_gravity_plating",
    name: "Damaged Gravity Plating",
    tags: [
      "Environment",
      "Gravity"
    ],
    remainsInPlay: true,
    effects: [
      "While on this Map Tile:",
      "Heroes are -1 To Hit with their Attacks.",
      "It costs Heroes 3 Move to enter any space of this Map Tile.",
      "A Hero starting its Activation in a space touching a Wall may make a Free Move D3 Spaces in a straight line, in any direction.",
      "Also, roll a D6. On the roll of 1 or 2, draw another Encounter."
    ]
  },
  {
    id: "ship_broken_gantry",
    name: "Broken Gantry",
    tags: [
      "Environment",
      "Pit"
    ],
    target: "Each Hero",
    test: {
      stat: "Agility",
      target: "5+",
      success: [
        "Gain 15 XP"
      ],
      fail: [
        "You stumble and fall, barely catching yourself on a broken and jagged railing. Pulling yourself up onto the other side, you are left with a nasty gash in your arm. Gain 1 Bleeding marker."
      ]
    }
  },
  {
    id: "ship_distress_call",
    name: "Distress Call",
    tags: [
      "Active",
      "Tech"
    ],
    target: "Random Hero",
    test: {
      stat: "Cunning",
      target: "5+",
      success: [
        "Gain 20 XP",
        "You find and shut off the signal."
      ],
      fail: [
        "Perhaps you weren't the first to be drawn here, or this is all that remains of those that called for help!",
        "Attack! Draw a Threat card"
      ]
    }
  },
  {
    id: "ship_sealed_bulkhead",
    name: "Sealed Bulkhead",
    tags: [
      "Environment",
      "Explore"
    ],
    effects: [
      "Place a Bulkhead End Cap on one Random Exit from the Room (before any other Doors are placed).",
      "Any number of Heroes may attempt to force the Bulkhead open, making a Strength 6+ test and adding all of their results together.",
      "If the Heroes collectively roll a number of successes (6+) equal to or greater than the number of Heroes in the Posse, the test is successful! Each Hero that made the test gains 25 XP. Remove the Bulkhead End Cap (creating a new Door) and roll a D6:",
      "1 Evil Inside - Move the Darkness D3 spaces forward on the Depth Track",
      "2 Trapped Enemies - Ambush Attack! Draw a Threat card",
      "3-6 Untouched Path - The next time an Exploration Token is revealed down this new path, every Hero may also draw a Loot."
    ]
  },
  {
    id: "ship_at_the_end_of_time",
    name: "At the End of Time",
    tags: [
      "Active",
      "Recording",
      "Insanity"
    ],
    target: "Each Hero",
    test: {
      stat: "Lore",
      target: "6+",
      success: [
        "Gain 25 XP"
      ],
      fail: [
        "Take 2 Horror Hits that do 3 Sanity Damage each as these words will haunt your nightmares till the end of time."
      ]
    }
  },
  {
    id: "ship_arcing_cables",
    name: "Arcing Cables",
    tags: [
      "Active",
      "Hazard"
    ],
    target: "One Hero",
    test: {
      stat: "Strength",
      target: "5+",
      success: [
        "Gain 15 XP"
      ],
      fail: [
        "You struggle to pull the lever, before it finally gives way, shutting off the power but giving you an electrical jolt in the process! Gain 3 Stunned markers as you attempt to shake off the effects."
      ]
    }
  },
  {
    id: "ship_teleportation_pad",
    name: "Teleportation Pad",
    tags: [
      "Active",
      "Tech"
    ],
    choices: [
      {
        label: "Try to activate the teleporter",
        test: {
          stat: "Cunning",
          target: "6+",
          success: [
            "Gain 20 XP",
            "Roll a D6."
          ],
          fail: []
        },
        effects: [
          "One Hero makes the test",
          "1 Teleporter Accident - Draw a World card and a Map Card for it. All Heroes are immediately placed on that Map Tile in any spaces (all exits open, and no Exploration Token). If Derelict Ship was drawn, you are also now in a mirror universe.",
          "2 Oops! - There was a group of Enemies in the pattern buffer! Attack! Draw a Threat card",
          "3-6 Cargo Transport - Every Hero may draw a Loot card on the D6 roll of 3+ each."
        ]
      },
      {
        label: "Don't touch what you don't understand",
        effects: [
          "Every Hero may Heal 1 Sanity Damage."
        ]
      }
    ]
  },
  {
    id: "ship_extermination_protocol",
    name: "Extermination Protocol",
    tags: [
      "Environment",
      "Hazard"
    ],
    remainsInPlay: true,
    effects: [
      "While in play, anytime the Hold Back the Darkness roll is failed onboard the Derelict Ship, roll a D6. On the roll of 1 or 2 - Ambush Attack! - D3 Auto Turrets.",
      "Discard this card when the Hero Posse crosses into a new stage of the Depth Track."
    ]
  },
  {
    id: "ship_the_icarus_effect",
    name: "The Icarus Effect",
    tags: [
      "Active",
      "Insanity"
    ],
    target: "Each Hero",
    test: {
      stat: "Cunning",
      target: "5+",
      success: [
        "Gain 15 XP"
      ],
      fail: []
    },
    effects: [
      "If at least one Hero fails this test, immediately trigger the Hull Breach Depth Event as they hit a button to open one of the nearby air locks!"
    ]
  },
  {
    id: "ship_dark_figures",
    name: "Dark Figures",
    tags: [
      "Environment"
    ],
    target: "Random Hero",
    test: {
      stat: "Luck",
      target: "5+",
      success: [
        "You pass through, never the wiser."
      ],
      fail: [
        "Ambush Attack! - D3 Necronauts."
      ]
    }
  },
  {
    id: "ship_intruder_alert",
    name: "Intruder Alert!",
    tags: [
      "Active",
      "Attack"
    ],
    target: "One Hero",
    test: {
      stat: "Cunning",
      target: "6+",
      success: [
        "Gain 25 XP"
      ],
      fail: [
        "You're too late! The automated security systems have been alerted to your presence.",
        "Attack! - 2 Auto Turrets"
      ]
    }
  },
  {
    id: "ship_cold_storage",
    name: "Cold Storage",
    tags: [
      "Environment",
      "Tech",
      "Stranger"
    ],
    effects: [
      "One Hero: Lore & Cunning 6+",
      "If successful, gain 30 XP as you are able to de-activate and open the stasis pod.",
      "If only 1 Success (6+) was rolled:",
      "Ambush Attack! - 1 Necronaut with Double both Health and Combat, targeting the Hero that made the test.",
      "If 2 or more Successes (6+) were rolled, you discover what appears to be a Human crewman! All Heroes gain 20 XP. Terrified, she pushes you away, \"No! They're coming!\" Pulling the lid shut, she re-activates the stasis pod."
    ]
  },
  {
    id: "ship_blinking_console",
    name: "Blinking Console",
    tags: [
      "Environment",
      "Tech"
    ],
    choices: [
      {
        label: "Press the Button",
        effects: [
          "Roll a D6",
          "1-2 'Auto Turret Defense Activated' - For the rest of this Adventure, while on the Derelict Ship, any time a Clue is found (including this room), it adds: Ambush Attack! - D3 Auto Turrets",
          "3-4 'Blast Shields Open' - Several panels on the wall rise, revealing a breathtaking view of the cosmos. Every Hero may Recover a Grit.",
          "5-6 'Security Seal Released' - The next Clue found on the Derelict Ship, this Adventure also gives each Hero 2 Loot cards."
        ]
      },
      {
        label: "Ignore it and move on",
        effects: [
          "No Effect."
        ]
      }
    ]
  },
  {
    id: "ship_space_time_distortions",
    name: "Space-Time Distortions",
    tags: [
      "Environment",
      "Time"
    ],
    remainsInPlay: true,
    effects: [
      "Any time a Hero ends their Move on this Map Tile (except during a Fight), they must make the following test:",
      "Lore 5+",
      "If successful, gain D6 x 5 XP as you watch the visions unfold.",
      "If failed, you are terrified by what you see in the distortions! Take 3 Horror Hits that do 2 Sanity Damage each.",
      "Also, if failed and any 1s were rolled for the test, immediately draw and play a Growing Dread card!"
    ]
  },
  {
    id: "ship_grinding_gears",
    name: "Grinding Gears",
    tags: [
      "Active",
      "Repair"
    ],
    target: "Each Hero",
    test: {
      stat: "Strength",
      target: "5+",
      success: [
        "Gain 15 XP"
      ],
      fail: []
    },
    effects: [
      "If more than half of the Heroes in the Posse failed this test, the door won't budge and continues to grind. For the rest of this Adventure, any time a Depth Event is rolled while Holding Back the Darkness, also move the Darkness 1 space forward on the Depth Track."
    ]
  },
  {
    id: "ship_broken_cannisters",
    name: "Broken Cannisters",
    tags: [
      "Environment",
      "Medical"
    ],
    target: "Each Hero",
    test: {
      stat: "Cunning",
      target: "4+",
      success: [
        "Gain 5 XP for each 4+",
        "If at least one 6 was rolled, you may also draw a Loot card, pulled from the wreckage."
      ],
      fail: []
    },
    effects: [
      "For each 1 rolled, take 1 Horror Hit.",
      "If at least one Hero failed this test, draw a Growing Dread card and add it to the stack."
    ]
  },
  {
    id: "ship_steam_vents",
    name: "Steam Vents",
    tags: [
      "Active",
      "Hazard"
    ],
    remainsInPlay: true,
    effects: [
      "The first time a Hero enters or starts in a space of this Map Tile each turn, they must make a Cunning 5+ test.",
      "If successful, they avoid the steam.",
      "If not, the Hero takes D6 Wounds, ignoring Defense and Armor, as they are caught in a jet of burning steam.",
      "Either way, the Hero may then freely move through the Map Tile this turn."
    ]
  },
  {
    id: "ship_final_entry",
    name: "Final Entry",
    tags: [
      "Active",
      "Recording"
    ],
    target: "Each Hero",
    test: {
      stat: "Spirit",
      target: "5+",
      success: [
        "Gain 20 XP"
      ],
      fail: [
        "Take D3 Corruption Hits as the Darkness attempts to infect you."
      ]
    }
  },
  {
    id: "ship_star_map",
    name: "Star Map",
    tags: [
      "Environment",
      "Tech",
      "Map"
    ],
    target: "Each Hero",
    test: {
      stat: "Lore",
      target: "5+",
      success: [
        "Gain 10 XP",
        "Heal D6 Sanity Damage as you gain hope for humanity's bright future amongst the stars."
      ],
      fail: [
        "Add a Growing Dread card to the stack."
      ]
    }
  },
  {
    id: "ship_slimy_residue",
    name: "Slimy Residue",
    tags: [
      "Environment"
    ],
    target: "One Hero",
    test: {
      stat: "Cunning",
      target: "6+",
      success: [
        "Gain 25 XP",
        "Recover a Grit as your fingers pull gooey strands of the slime back with them, burning slightly to the touch. Yep, it's slime alright."
      ],
      fail: [
        "You got too much on you and it begins to burn your skin! Get it off, get it off!!! Gain 1 Bleeding marker."
      ]
    }
  },
  {
    id: "ship_the_last_escape_pod",
    name: "The Last Escape Pod",
    tags: [
      "Environment",
      "Death"
    ],
    target: "One Hero",
    test: {
      stat: "Luck",
      target: "6+",
      success: [
        "You approach slowly, spinning the chair around to discover the long-dead body of one of the crew; something of value clutched in his dead hands. Draw a Derelict Ship Artifact."
      ],
      fail: [
        "As you touch the shoulder of the suit, it comes to life and lashes out! Take D6 Hits and D6 Horror Hits!",
        "Ambush Attack! - 1 Necronaut (targeting the Hero that made the test)"
      ]
    }
  },
  {
    id: "ship_the_darkness_outside",
    name: "The Darkness Outside",
    tags: [
      "Active",
      "Darkness",
      "Space"
    ],
    target: "Each Hero",
    test: {
      stat: "Agility",
      target: "5+",
      success: [
        "Gain 25 XP"
      ],
      fail: [
        "You hang on for dear life as the vacuum of space tears at you! Roll a D6 for each Item with a Weight icon you are carrying. On the roll of 1, it is pulled from your grip and lost to the icy cold of interstellar space (discarded)."
      ]
    },
    effects: [
      "The bay door then closes, unsealing the bulkheads. For each item devoured by the Darkness (discarded), move the Darkness 1 space forward on the Depth Track."
    ]
  }
];

// Threat decks for all supported worlds, structure: world -> threatLevel -> array of cards

export const THREAT_DECKS = {
  Mines: {
    low: [
      { name: "3x Tentacles", enemies: [{ name: "Tentacles", count: 3 }] },
      { name: "2x Void Swarm", enemies: [{ name: "Void Swarm", count: 2 }] },
      { name: "3x Sand Crabs", enemies: [{ name: "Sand Crabs", count: 3 }] }
    ],
    medium: [
      { name: "4x Ancient Spiders", enemies: [{ name: "Ancient Spiders", count: 4 }] },
      { name: "2x Mutant Brutes", enemies: [{ name: "Mutant Brute", count: 2 }] },
      { name: "Captain Burns + 2x Scafford", enemies: [
          { name: "Captain Burns", count: 1 },
          { name: "Silver Back Pa Scafford", count: 2 }
        ]
      }
    ],
    high: [
      { name: "3x Lava Men + Void Hound", enemies: [
          { name: "Lava Men", count: 3 },
          { name: "Void Hounds", count: 1 }
        ]
      },
      { name: "Coffin Breakers + 2x Tentacles", enemies: [
          { name: "Coffin Breakers", count: 1 },
          { name: "Tentacles", count: 2 }
        ]
      },
      { name: "4x Acidic Tentacles", enemies: [{ name: "Acidic Tentacles", count: 4 }] },
      // From the printed deck (fixed quantities, enemies with stats on file)
      { name: "6x Coffin Breakers", enemies: [{ name: "Coffin Breakers", count: 6 }] },
      { name: "3x Void Hounds", enemies: [{ name: "Void Hounds", count: 3 }] },
      { name: "12x Lost Army", enemies: [{ name: "The Lost Army", count: 12 }] },
      { name: "6x Tentacles + 6x Hellbats", enemies: [{ name: "Tentacles", count: 6 }, { name: "HellBats", count: 6 }] },
      { name: "3x Hell Vermin", enemies: [{ name: "Hell Vermin", count: 3 }] },
      { name: "2x Hell Cannons", enemies: [{ name: "Hell Cannon", count: 2 }] },
      { name: "3x Sand Crabs", enemies: [{ name: "Sand Crabs", count: 3 }] }
    ],
    epic: [
      { name: "Captain Burns + Silver Back Pa + 2x Void Hounds", enemies: [
          { name: "Captain Burns", count: 1 },
          { name: "Silver Back Pa Scafford", count: 1 },
          { name: "Void Hounds", count: 2 }
        ]
      },
      { name: "6x Coffin Breakers", enemies: [{ name: "Coffin Breakers", count: 6 }] },
      { name: "4x Lava Men + Void Swarm", enemies: [
          { name: "Lava Men", count: 4 },
          { name: "Void Swarm", count: 1 }
        ]
      },
      // From the printed deck (fixed quantities, enemies with stats on file)
      { name: "Thunder of Cannons (3x Hell Cannons)", enemies: [{ name: "Hell Cannon", count: 3 }] }
    ]
  }
  // Add additional worlds below as needed!
};

// Hexcrawl (fan expansion) — Human Threat groups built from the Human Threat Tables.
// "Villains" are the named Hexcrawl villains; Lackey/Thug/Henchman are the minions.
THREAT_DECKS["Hexcrawl"] = {
  low: [
    { name: "Bandido + 3x Lackey", enemies: [{ name: "Bandido", count: 1 }, { name: "Lackey", count: 3 }] },
    { name: "Outlaw + 3x Thug", enemies: [{ name: "Outlaw", count: 1 }, { name: "Thug", count: 3 }] },
    { name: "Gunslinger + 2x Henchman", enemies: [{ name: "Gunslinger", count: 1 }, { name: "Henchman", count: 2 }] },
    { name: "Rancher + Saloon Girl", enemies: [{ name: "Rancher", count: 1 }, { name: "Saloon Girl", count: 1 }] },
    { name: "6x Lackey", enemies: [{ name: "Lackey", count: 6 }] },
    { name: "4x Thug", enemies: [{ name: "Thug", count: 4 }] },
    { name: "3x Henchman", enemies: [{ name: "Henchman", count: 3 }] },
  ],
  medium: [
    { name: "Bandido + Corrupt Marshal + Rancher", enemies: [{ name: "Bandido", count: 1 }, { name: "Corrupt Marshal", count: 1 }, { name: "Rancher", count: 1 }] },
    { name: "Saloon Girl + 6x Lackey", enemies: [{ name: "Saloon Girl", count: 1 }, { name: "Lackey", count: 6 }] },
    { name: "Indian Scout + 3x Thug + 2x Henchman", enemies: [{ name: "Indian Scout", count: 1 }, { name: "Thug", count: 3 }, { name: "Henchman", count: 2 }] },
    { name: "Corrupt Lawman + 4x Henchman", enemies: [{ name: "Corrupt Lawman", count: 1 }, { name: "Henchman", count: 4 }] },
    { name: "Preacher + 6x Thug", enemies: [{ name: "Preacher", count: 1 }, { name: "Thug", count: 6 }] },
    { name: "12x Lackey", enemies: [{ name: "Lackey", count: 12 }] },
  ],
  high: [
    { name: "Gunslinger + Corrupt Marshal + 6x Thug", enemies: [{ name: "Gunslinger", count: 1 }, { name: "Corrupt Marshal", count: 1 }, { name: "Thug", count: 6 }] },
    { name: "Bandido + Outlaw + Rancher", enemies: [{ name: "Bandido", count: 1 }, { name: "Outlaw", count: 1 }, { name: "Rancher", count: 1 }] },
    { name: "Corrupt Lawman + 6x Lackey + 3x Henchman", enemies: [{ name: "Corrupt Lawman", count: 1 }, { name: "Lackey", count: 6 }, { name: "Henchman", count: 3 }] },
    { name: "Prospector + Drifter + 4x Thug", enemies: [{ name: "Prospector", count: 1 }, { name: "Drifter", count: 1 }, { name: "Thug", count: 4 }] },
    { name: "6x Jungle Raptor", enemies: [{ name: "Jungle Raptor", count: 6 }] },
  ],
  epic: [
    { name: "Occultist + Corrupt Lawman + Gunslinger + 6x Henchman", enemies: [{ name: "Occultist", count: 1 }, { name: "Corrupt Lawman", count: 1 }, { name: "Gunslinger", count: 1 }, { name: "Henchman", count: 6 }] },
    { name: "6x Jungle Raptor + Prospector + Drifter", enemies: [{ name: "Jungle Raptor", count: 6 }, { name: "Prospector", count: 1 }, { name: "Drifter", count: 1 }] },
    { name: "Bandido + Outlaw + Saloon Girl + 6x Thug", enemies: [{ name: "Bandido", count: 1 }, { name: "Outlaw", count: 1 }, { name: "Saloon Girl", count: 1 }, { name: "Thug", count: 6 }] },
    { name: "Corrupt Marshal + Corrupt Lawman + Indian Scout + 6x Lackey + 6x Thug", enemies: [{ name: "Corrupt Marshal", count: 1 }, { name: "Corrupt Lawman", count: 1 }, { name: "Indian Scout", count: 1 }, { name: "Lackey", count: 6 }, { name: "Thug", count: 6 }] },
  ],
};

// Aliases for other official Mines-based worlds
THREAT_DECKS["City of the Ancients"] = THREAT_DECKS["Mines"];
THREAT_DECKS["Derelict Ship"] = THREAT_DECKS["Mines"]; // Example if you need it

// Utility: Flatten to a single array (for when you want to draw from all levels randomly)
export function getAllThreatsForWorld(world) {
  const worldDeck = THREAT_DECKS[world];
  if (!worldDeck) return [];
  return Object.values(worldDeck).flat();
}

// Utility: Get threats for a given world and level
export function getThreatDeck(world, threatLevel = "low") {
  if (THREAT_DECKS[world] && Array.isArray(THREAT_DECKS[world][threatLevel])) {
    return THREAT_DECKS[world][threatLevel];
  }
  if (THREAT_DECKS[world]) {
    return Object.values(THREAT_DECKS[world]).flat();
  }
  return [];
}


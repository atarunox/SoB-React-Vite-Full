// src/data/townLocations/BlastedWastesTown/DesertMarketplace/desertMarketplaceTransports.js
// Transports — Limit one Transport

export default [
  {
    id: 'dm_desert_karuuto',
    name: "Desert Karn'uto",
    type: 'gear',
    cost: { gold: 650 },
    slot: 'Transport',
    tags: ['Transport', 'Mount', 'Alien'],
    limit: '1 Transport',
    effects: [
      'Gain 10 XP each time you Travel.',
      'Once per Traveling to Town, you may Recover 1 Grit.',
    ],
  },

  {
    id: 'dm_wild_karuuto',
    name: "Wild Karn'uto",
    type: 'gear',
    cost: { gold: 850 },
    slot: 'Transport',
    tags: ['Transport', 'Animal', 'Alien'],
    limit: '1 Transport',
    effects: [
      'Gain 10 XP each time you Travel.',
      'Once per Traveling to Town, you may use 1 Grit to Re-roll a Travel Hazard.', 'Tribal Only.',
    ],
  },

  {
    id: 'dm_rust_cycle',
    name: 'Rust Cycle',
    type: 'gear',
    cost: { gold: 1850 },
    slot: 'Transport',
    tags: ['Transport', 'Vehicle', 'Tech', 'Rust'],
    limit: '1 Transport',
    effects: [
      'When Traveling, your Hero rolls D3 fewer Travel Hazards than normal.', 'Traveler and Showman Only.',
    ],
  },

  {
    id: 'dm_scrap_wagon',
    name: 'Scrap Wagon',
    type: 'gear',
    cost: { gold: 8500 },
    slot: 'Transport',
    tags: ['Transport', 'Vehicle', 'Pack', 'Rust'],
    limit: '1 Transport',
    effects: [
      'Can carry up to 6 Heroes.',
      'When your Posse Travels, each Hero in the Scrap Wagon gains 15 XP and may roll one fewer Travel Hazard than normal.',
      'Also, when setting up a Town, you may discard and re-draw one of the Random Town Locations placed.',
    ],
  },
];

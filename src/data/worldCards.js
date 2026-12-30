// AUTO-GENERATED scaffold for WORLD_CARDS used by WorldDrawer.
// Replace with your real world deck data when ready.

export const WORLD_CARDS = [
  {
    id: 'world_mines',
    name: 'Mines',
    worldType: 'Western',
    weather: null,
    effect: 'Use standard Mine Encounters and Loot.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_blasted_wastes',
    name: 'Blasted Wastes',
    worldType: 'Western (OtherWorld)',
    weather: 'Toxic Gusts',
    effect: 'Use Blasted Wastes Encounters, Threats, and Travel Hazards.',
    lootNote: 'Use Wasteland Loot for Blasted Wastes and Canyon.',
  },
  {
    id: 'world_jargono',
    name: 'Jargono',
    worldType: 'OtherWorld',
    weather: 'Humid',
    effect: 'Use Jargono Depth Events and Threats.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_targa_plateau',
    name: 'Targa Plateau',
    worldType: 'OtherWorld',
    weather: 'Freezing',
    effect: 'Use Targa Plateau Encounters and Threats.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_caverns_of_cynder',
    name: 'Caverns of Cynder',
    worldType: 'OtherWorld',
    weather: 'Intense Heat',
    effect: 'Use Caverns of Cynder Encounters and Threats.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_trederra',
    name: 'Trederra',
    worldType: 'OtherWorld',
    weather: 'Arcane Storms',
    effect: 'Use Trederra Encounters and Threats.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_derelict_ship',
    name: 'Derelict Ship',
    worldType: 'OtherWorld',
    weather: null,
    effect: 'Use Derelict Ship Encounters and Threats.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_the_canyons',
    name: 'The Canyons',
    worldType: 'Western',
    weather: 'Dust Storms',
    effect: 'Use Canyon Encounters and Travel Hazards.',
    lootNote: 'Use Wasteland Loot for Blasted Wastes and Canyon.',
  },
  {
    id: 'world_forbidden_fortress',
    name: 'Forbidden Fortress',
    noDraw: true, // a place to start, not one of the World cards
    worldType: 'Feudal Japan',
    weather: null,
    effect: 'Use Fortress Map cards, Encounters and Travel Hazards.',
    lootNote: 'Standard Loot deck.',
  },
  {
    id: 'world_hexcrawl',
    name: 'Hexcrawl',
    worldType: 'Western (Overland)',
    weather: null,
    effect: 'Use Hexcrawl Overland/Terrain Encounters and Human Threats.',
    lootNote: 'Standard Loot deck.',
  },
];

/** The Worlds a random World card can lead to. */
export const drawableWorlds = (cards = WORLD_CARDS) => cards.filter((c) => !c.noDraw);

export default WORLD_CARDS;


// Optional campaign grouping; expand as needed.
export const WORLD_CARDS_BY_CAMPAIGN = {
  Default: WORLD_CARDS,
};

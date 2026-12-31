// The Forbidden Fortress and Spanish Fort Loot decks (12 and 8 cards), read off Bryan's scans of 29 and 30 December 2026.
const card = (name, copies = 1, xp = 20) => Array.from({ length: copies }, () => ({ name, xp }));
const GEAR = 'This Should Come In Handy: Draw a Gear card (or an Artifact card, if in an Other World).';
export const fortressLootDeck = [
  ...card('Gold Nuggets: Gain D6 x 50 Gold.'), ...card('Blood Money: Gain D6 x 25 Gold.'), ...card('Sack of Gold Dust: Gain 100 Gold.'), ...card('Gold Bars: Gain 250 Gold.'),
  ...card('Coin Cache: Gain 50 Gold.'), ...card('Coins: Gain 25 Gold.'), ...card('Dark Stone Shard: Gain 1 Dark Stone.', 2), ...card('Dark Stone Rock: Gain D3 Dark Stone.'),
  ...card("What's This?!: Draw an Artifact card (or a Gear card, if in an Other World)."), ...card(GEAR, 2),
];
export const spanishLootDeck = [
  ...card('Golden Trinkets: Gain 2D6 x 20 Gold.'), ...card('Jewels: Gain Peril Die x 50 Gold.'), ...card('Loose Coins: Gain 50 Gold.'),
  ...card('Ancient Statue: Gain 200 Gold. You may Recover a Grit.'), ...card('Dark Stone Shard: Gain 1 Dark Stone.', 2, 30),
  ...card('Good Find!: Roll a D8. 1-3 D3 Dark Stone, 4-6 a Gear card (or an Artifact in an Other World), 7-8 an Artifact card (or Gear in an Other World).', 2),
];

// Wasteland Loot deck (16 cards), for the Blasted Wastes and The Canyons.
// Repeated cards match the printed deck. Read off the physical cards, May 2026, and counted again by Bryan in December 2026.
const card = (name, copies = 1) => Array.from({ length: copies }, () => ({ name, xp: 15 }));
export default [
  ...card('Small Scrap: Gain 1 Scrap.', 4),
  ...card('Hunk of Scrap: Gain D3 Scrap.', 2),
  ...card('Load of Scrap: Gain D6 Scrap.'),
  ...card('Piece of Tech: Gain 1 Tech.', 2),
  ...card('Alien Coins: Gain D6 x 25 Gold.', 2),
  ...card('Dark Stone Dust: Gain 1 Dark Stone.'),
  ...card('Supply Stash: Choose 1 Spice, 1 Bandages or 1 Whiskey Token.').map((c) => ({ ...c, chooseToken: true, tokens: ['Spice', 'Bandages', 'Whiskey'] })),
  ...card('Something in the Sand: Draw a Blasted Wastes Artifact card.', 2),
  ...card('Relic From Another Place: Roll a D6. 1-4 a Gear card, 5 a Mine Artifact, 6 an Artifact from a Random World.'),
];

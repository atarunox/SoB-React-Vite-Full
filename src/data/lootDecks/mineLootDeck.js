// Mines Loot deck, named from the printed cards (Loot/Base scan). Each is worth 20 XP.
const card = (name, copies = 1) => Array.from({ length: copies }, () => ({ name, xp: 20 }));
export default [
  ...card('Gold Nuggets: Gain D6 x 50 Gold.'),
  ...card('Blood Money: Gain D6 x 25 Gold.'),
  ...card('Sack of Gold Dust: Gain 100 Gold.'),
  ...card('Gold Bars: Gain 250 Gold.'),
  ...card('Cash: Gain 50 Gold.'),
  ...card('Coins: Gain 25 Gold.'),
  ...card('Dark Stone Shard: Gain 1 Dark Stone.', 2),
  ...card('Dark Stone Rock: Gain D3 Dark Stone.'),
  ...card("What's This?!: Draw an Artifact card (or a Gear card, if in an Other World)."),
  ...card('This Should Come In Handy: Draw a Gear card (or an Artifact card, if in an Other World).', 2),
];

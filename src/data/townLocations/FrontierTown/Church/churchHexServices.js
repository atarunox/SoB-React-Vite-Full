// Hexcrawl Church services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_church_faith_scripture', name: 'Faith in Scripture', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Holy'], limit: 'oncePerTownStay',
    rules: { text: [
      'Holy Heroes with a Holy Book only. Limit once per Town Stay for all Heroes. Cost $500.',
      'Make a series of three Lore 5+ skill tests. If any 1s are rolled, the Book is Destroyed.',
      'If successful, draw a random Exploration Token (do NOT look at it) to place on an Adventure; it counts as two Clue Icons. Otherwise your Hero is -1 Faith for the rest of the Adventure.',
    ] },
  },
];

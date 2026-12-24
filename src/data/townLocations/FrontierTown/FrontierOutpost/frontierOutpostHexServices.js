// Hexcrawl Frontier Outpost services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_fo_prisoner_transport', requiresKeyword: 'Law', name: 'Prisoner Transport', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Law'], limit: 'oncePerTownStay',
    rules: { text: [
      'Law Heroes only. Limit once per Town Stay for all Heroes.',
      'Transport a Prisoner to another Town. Roll D20 on the Town Chart; on delivery gain $25 per hex of distance.',
      'Roll D8 for each day of travel. On a 1, the Prisoner has escaped and you take D6 Corruption Hits.',
    ] },
  },
  {
    id: 'hx_fo_enemy_training', name: 'Enemy Training', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 300 }, tags: ['Hexcrawl'], limit: 'oncePerHeroPerStay',
    rules: { text: [
      'Limit once per Town Stay. Cost $300.',
      'Choose a keyword. For the next Adventure, gain +1 to all To Hit rolls OR +1 Damage against Enemies with that keyword.',
    ] },
  },
];

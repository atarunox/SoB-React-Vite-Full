// Hexcrawl Saloon services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_saloon_rumors', name: 'Rumors', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 500 }, tags: ['Hexcrawl', 'Entertainment'], limit: 'oncePerTownStay',
    rules: { text: [
      'Limit once per Town Stay for all Heroes. Cost $500 + 1 Whiskey Token.',
      'Gossip with the locals: make three Skill tests using any combination of Cunning, Luck, and Lore at target numbers 4+, 5+, and 6+ (each used once).',
      'If all three succeed, draw a random Exploration Token. If it has a Clue Icon, keep it to spend later this Adventure.',
    ] },
  },
  {
    id: 'hx_saloon_betting_pool', name: 'Betting Pool', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Gambling'], limit: 'oncePerHeroPerStay',
    rules: { text: [
      'Gambling. Limit once per Hero per Town Stay.',
      'Pay $X and bet on the exact ending position of the Darkness marker on the Depth Track of your next Adventure.',
      'If you guess exactly, win double what you paid; otherwise you win nothing.',
    ] },
  },
];

// Hexcrawl Sheriff's Office services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_sheriff_hangman', requiresKeyword: 'Law', name: 'Hangman', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Law'], limit: 'oncePerTownStay',
    rules: { text: [
      'Law Heroes only. Limit once per Town Stay for all Heroes.',
      'Administer justice and pull the Hangman\u2019s Lever. Gain 50 XP and make a Luck 4+ test.',
      'If passed, a grateful victim gives you D3\u00d7$25. If any 1s are rolled, the man was innocent \u2014 take D6 Corruption Hits.',
    ] },
  },
  {
    id: 'hx_sheriff_take_bribe', requiresKeyword: 'Law', name: 'Take Bribe', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Law'], limit: 'oncePerHeroPerStay',
    rules: { text: [
      'Law Heroes only. Limit once per Town Stay.',
      'Gain Peril Die\u00d7$100 and take D6 Corruption Hits. Your Hero gains the keyword Corrupt.',
      'Make a Luck 3+ roll: if successful gain +$50. If a 1 is rolled, the bribery is discovered \u2014 convert this Hero to an Outlaw of the same level as the previous class.',
    ] },
  },
];

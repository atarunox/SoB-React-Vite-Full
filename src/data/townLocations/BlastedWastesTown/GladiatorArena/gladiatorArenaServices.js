// Back of the Gladiator Arena card.
export const arenaBattles = [
  {
    id: 'arena_bet', name: 'Bet on a Match', category: 'Service', type: 'Gambling', tags: ['Service', 'Gambling'],
    cost: '$10 - $150', limit: 'Limit Three per Visit',
    description: 'Wager $10 to $150 on the Larger Fighter or the Smaller Scrappy One, then roll 5 dice (no Grit re-rolls).',
    rules: { text: [
      'Every 1 or 2 is a Hit for the Smaller Scrappy One (a 1 counts as 2 Hits).',
      'Every 4, 5 or 6 is a Hit for the Larger Fighter (a 6 counts as 2 Hits).',
      'You may use 1 Grit to Cheer: re-roll a single one of the dice.',
      'More Hits wins. If tied, dice that rolled 3 are added to the Larger Fighter.',
      'If the Larger Fighter wins, gain Double your Bet. If the Smaller Scrappy One wins, gain Triple your Bet.',
    ] },
  },
  {
    id: 'arena_fight', name: 'Fight in the Arena', category: 'Service', type: 'Combat', tags: ['Service'],
    cost: 'Free', limit: 'Limit Once per Town Stay',
    description: 'Choose 3 different Skills and use a different one for each test.',
    rules: { text: [
      'Skill A: 6+ test. Skill B: 5+ test. Skill C: 5+ test with at least 2 successes.',
      'Each test passed: gain 20 XP and $300. Each test failed: roll once on the Injury Table.',
      'All 3 passed: gain an extra 40 XP, draw a World card, then an Artifact from that World.',
      'All 3 failed: you are killed in the arena.',
    ] },
  },
];

export const arenaHealing = [
  {
    id: 'arena_pit_doc', name: 'Pit Doc - Surgery', category: 'Service', type: 'Medical', tags: ['Service', 'Medical', 'Surgery'],
    cost: { gold: 350 }, limit: 'Limit One Surgery attempt per Visit',
    description: 'Choose one Injury you want to remove and roll on the chart below.',
    resultTable: {
      '1-2': 'Failed: The Injury is not Healed.',
      '3': 'Not Quite Good as New: The Injury is Healed, but you are -1 Health permanently.',
      '4-6+': 'Success! The Injury is Healed!',
    },
  },
  {
    id: 'arena_train', name: 'Train with Arena Veteran', category: 'Service', type: 'Training', tags: ['Service', 'Training'],
    cost: { gold: 200 }, limit: 'Limit Once per Visit',
    description: 'Before rolling, you may spend Grit (up to your Max Grit) for +1 each. Then roll 2D6 (no Grit re-rolls).',
    resultTable: {
      '0-3': 'Poor Training: No Effect.',
      '4-5': 'Getting Better: Gain 25 XP and Recover D3 Grit.',
      '6-10': 'Something to Work On: Gain 10 XP and once during the next Adventure, you may ignore all Damage you would take from a single Hit.',
      '11+': 'New Trick: Permanently gain Diving Roll, Dirty Trick or Gladiator\u2019s Reflexes (Limit 1 of each).',
    },
  },
];

export const arenaItems = [['Bandages', 50], ['Tonic', 200]].map(([name, gold]) => ({
  id: `arena_${name.toLowerCase()}`, name, category: 'Gear', type: 'Gear', tags: ['Gear', name, 'Tokens'],
  cost: { gold }, description: `Gain 1 ${name} Token.`, grantsToken: name,
}));

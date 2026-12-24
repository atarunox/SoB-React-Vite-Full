// Hexcrawl General Store services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_gs_hold_up', name: 'Hold Up', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Outlaw'], limit: 'oncePerTownStay',
    rules: { text: [
      'Outlaw Heroes only. Limit once per Town Stay.',
      'Make three Skill tests: Agility 3+, Strength 4+, and Luck 5+ (each used once).',
      'All three pass: gain Purchase Items up to D6\u00d7$100. Otherwise gain D3\u00d7$50 per success.',
      'If any 1s are rolled: arrested and sent to a prison labor camp for 20 years (pay a 2D6\u00d7$100 bribe to bust out for 25 XP, ending your Town Stay).',
    ] },
  },
  {
    id: 'hx_gs_shipment', name: 'Shipment', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl'], limit: 'oncePerTownStay',
    rules: { text: [
      'Limit once per Town Stay for all Heroes.',
      'Roll D20 on the Town Chart and draw a Gear card face-down. You have 1 week (7 days) to deliver it to that Town.',
      'If successful: gain gold equal to the card\u2019s cost, OR buy from any one Location at half price this stay.',
      'If you or anyone looks at the card before delivery: take D6 Corruption Points (no Willpower save) and prices in that Town are doubled until you complete an Adventure.',
    ] },
  },
];

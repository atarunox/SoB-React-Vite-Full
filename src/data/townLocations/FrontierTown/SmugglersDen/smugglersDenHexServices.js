// Hexcrawl Smuggler's Den services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_smuggle_goods', requiresKeyword: 'Outlaw', name: 'Smuggle Goods', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Outlaw'], limit: 'oncePerTownStay',
    rules: { text: [
      'Outlaw Heroes only. Limit once per Town Stay for all Heroes.',
      'Smuggle Illicit Goods to another Town. Roll D20 on the Town Chart, choose a Hero to carry them. On arrival pick a Random Hero: if it is the carrier, they must pass a Luck 6+ test.',
      'If undetected: the Posse gains Peril Die\u00d7$100. If caught: jailed and set to hang \u2014 make a Cunning 3+ test to escape (gain 20 XP, flee Town), otherwise go on a Hanging High Mission to free the Hero or the Hero is killed.',
    ] },
  },
];

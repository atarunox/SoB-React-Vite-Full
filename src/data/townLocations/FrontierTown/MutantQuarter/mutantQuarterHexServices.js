// Hexcrawl Mutant Quarter services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_mutant_amputation', name: 'Amputation', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 40 }, tags: ['Hexcrawl'], limit: 'oncePerVisit',
    rules: { text: [
      'Cost $40. Limit once per Visit.',
      'Choose one Mutation you want to remove \u2014 that Mutation is Healed. Then roll once on the Injury Chart.',
    ] },
  },
];

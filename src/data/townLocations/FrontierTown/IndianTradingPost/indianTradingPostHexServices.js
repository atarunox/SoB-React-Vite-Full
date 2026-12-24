// Indian Trading Post — Hexcrawl services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_itp_klutz_bartering', name: 'Klutz Bartering', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl'], limit: 'oncePerVisit',
    rules: { text: [
      'Limit once per Visit.',
      'Make a Cunning 4+ roll. For each success, add $100 to the value of an item you want to trade; for each failure, subtract $50.',
      'You may trade any one Item directly toward buying any one Purchase Item. No change is given.',
    ] },
  },
];

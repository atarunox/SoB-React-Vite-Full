// Hexcrawl Doc's Office services (gated via 'hexServices' category).
export default [
  {
    id: 'hx_doc_prometheus', name: 'The Prometheus Procedure', type: 'Service', source: 'Hexcrawl',
    cost: { gold: 0 }, tags: ['Hexcrawl', 'Science'], limit: 'oncePerVisit',
    rules: { text: [
      'Cost: $300 \u00d7 Hero Level.',
      'Bring any Hero that is dead (through Death / Madness / Mutation) back to life.',
      'However, that Hero gains the keyword Undead and is now -1 Move and -1 Initiative (minimum 1).',
    ] },
  },
];

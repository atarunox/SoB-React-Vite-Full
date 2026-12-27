// The 12 Scavenge counters from Bryan's sheet (Tokens/ScavCounters.png). Each is worth 10 XP.
const card = (name, effect, text, count = 1) => Array.from({ length: count }, () => ({ name, effect: 'Gain 10 XP. ' + effect, rules: [{ action: 'The Hero that Scavenged', text: 'Gain 10 XP.' + (text ? ' ' + text : '') }] }));
export const SCAVENGE_CARDS = [
  ...card('Horror', 'Take 3 Horror Hits. Lose 2 Sanity for each Horror Hit failed.', 'Take 3 Horror Hits that do 2 Sanity Damage each.', 2),
  ...card('$50', 'Gain $50.', 'Gain $50.'),
  ...card('Darkness', 'Draw a Darkness card.', 'Draw a Darkness card.'),
  ...card('Growing Dread', 'Draw a Growing Dread card and add it to the Stack.', 'Draw a Growing Dread card.'),
  ...card('Gear', 'Draw a Gear card.', 'Draw a Gear card.'),
  ...card('Nothing to find', 'Nothing to find.', '', 4),
  ...card('Roll a D6', 'Roll a D6: 1-4 gain 1 Dark Stone, 5 draw a Gear card, 6 draw an Artifact card.', 'Roll a D6. 1-4 Shard - Gain 1 Dark Stone. 5 Gear - Draw a Gear card. 6 Artifact - Draw an Artifact card.'),
  ...card('$25', 'Gain $25.', 'Gain $25.'),
];

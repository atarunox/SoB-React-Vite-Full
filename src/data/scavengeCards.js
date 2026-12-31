// The 12 printed Scavenge cards (Scavenge/Base scans). Copies follow Bryan's counter sheet. Each is worth 10 XP.
const card = (name, effect, text, flavor, count = 1) => Array.from({ length: count }, () => ({ name, flavor, xp: 10, effect: 'Gain 10 XP. ' + effect, rules: [{ action: 'The Hero that Scavenged', text: 'Gain 10 XP.' + (text ? ' ' + text : '') }] }));
export const SCAVENGE_CARDS = [
  ...card('Hideous Discovery', 'Take 3 Horror Hits. Lose 2 Sanity for each Horror Hit failed.', 'Take 3 Horror Hits that do 2 Sanity Damage each.', 'Poking around in the shadows, you see something that chills you to the bone. You quickly return to the group, refusing to speak of what you found.', 2),
  ...card('Small Find', 'Gain $50.', 'Gain $50.', 'You find a small scattering of coins, stained with blood.'),
  ...card('Small Find', 'Gain $25.', 'Gain $25.', 'You find a small scattering of coins, stained with blood.'),
  ...card('Emerging Darkness', 'Draw a Darkness card.', 'Draw a Darkness card.', 'Sometimes when you look too deeply into the shadows, the shadows start looking back.'),
  ...card('Chilling Dread', 'Draw a Growing Dread card and add it to the Stack.', 'Draw a Growing Dread card.', 'What you find in the shadows only confirms the doom that awaits you all.'),
  ...card('Useful Discovery', 'Draw a Gear card.', 'Draw a Gear card.', 'Pulling it from the gnarled hand of a dead body, you find something of value in this forsaken place.'),
  ...card('Something Shiny', 'Roll a D6: 1-4 gain 1 Dark Stone, 5 draw a Gear card, 6 draw an Artifact card.', 'Roll a D6. 1-4 Shard - Gain 1 Dark Stone. 5 Gear - Draw a Gear card. 6 Artifact - Draw an Artifact card.', "There's something back there!"),
  ...card('Nothing Here', 'Nothing to find.', '', 'The room appears to have nothing of value.', 4),
];

/** The 8 cards of the Spanish Fort Scavenge deck, scanned 30 December 2026. Three of them roll a D8: `d8` is one button for each result. */
const d8 = (name, effect, flavor, results) => ({ name, flavor, xp: 10, effect: 'Gain 10 XP. Roll a D8: ' + effect, rules: [{ action: 'The Hero that Scavenged', text: 'Gain 10 XP.' }, { plain: 'Then roll a D8 and use the button for it.' }, ...results] });
const act = (action, text) => ({ action, text });
export const SPANISH_SCAVENGE = [
  d8('Glint of Light', '1-4 gain 1 Dark Stone, 5-6 gain 1 starting Side Bag Token, 7 draw a Gear card, 8 draw an Artifact card.', 'Something sparkles back there.',
    [act('1-4', 'Gain 1 Dark Stone.'), { plain: '5-6: gain 1 starting Side Bag Token.' }, act('7', 'Draw a Gear card.'), act('8', 'Draw an Artifact card.')]),
  d8('Loose Stones', '1 draw a Growing Dread card, 2-4 take D6 Horror Hits, 5-7 Heal D3 (any mix), 8 draw a Loot card.', 'The stones here are loose.',
    [act('1', 'Draw a Growing Dread card.'), act('2-4 Whispers', 'Take D6 Horror Hits.'), act('5-7 Respite', 'Heal D3 Health/Sanity.'), act('8', 'Draw a Loot card.')]),
  d8('Moving Shadows', '1 a Depth Event (roll a D6 for which), 2-5 take D6 Hits, 6-8 draw a Darkness card.', 'Something moved at the edge of the light.',
    [{ plain: '1: a Depth Event. Roll a D6 for which.' }, act('2-5 Falling Debris', 'Take D6 Hits.'), act('6-8', 'Draw a Darkness card.')]),
  ...card('Cursed Gold', 'Gain D6 x $25. Take 1 Corruption Hit.', 'Gain D6 x $25. Take 1 Corruption Hit.', 'A few gold coins shimmer with dark purpose.'),
  ...card('Something in the Dark', 'Take D6 Horror Hits. If a 6 is rolled, also draw a Growing Dread card and add it to the stack.', 'Take D6 Horror Hits.', 'You saw something that you can not forget.').map((c) => ({ ...c, rules: [...c.rules, act('A 6 was rolled for those Horror Hits', 'Draw a Growing Dread card.')] })),
  ...card('Nothing Here', 'Nothing to find.', '', 'The area appears to have nothing of value.', 3),
];

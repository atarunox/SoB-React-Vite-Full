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

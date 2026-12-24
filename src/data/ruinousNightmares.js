// Ruinous Nightmares — the "Nightmares from Beyond" card supplement.
// Transcribed verbatim from the official Flying Frog cards (© 2022).
//
// How the deck works (from the Ruinous Nightmares rules card):
// - At the start of any Adventure, choose Nightmare Level 1, 2, or 3.
// - At the start of EACH Fight in that Adventure, draw that many Ruinous
//   Nightmare cards; they apply for the whole Fight.
// - At the end of the Fight, for each Ruinous Nightmare card used, every Hero
//   may choose +20 XP or $200.
// - The deck has NO discard pile and is shuffled before each Fight.

export const ruinousNightmareRules = {
  name: 'Ruinous Nightmares',
  supplement: 'Nightmares from Beyond',
  levels: [1, 2, 3],
  chooseWhen: 'Start of any Adventure',
  drawPerFight: 'A number of cards equal to the chosen Nightmare Level, at the start of each Fight',
  duration: 'Each drawn card applies for the duration of that Fight',
  reward: 'At end of Fight, per card used, each Hero may take +20 XP or $200',
  deck: 'No discard pile; shuffle the whole deck before each Fight',
  source: '© 2022 Flying Frog Productions',
};

// `copies` is how many of each card are in the deck (total deck = 15 cards).
export const ruinousNightmares = [
  {
    name: 'Burns to the Touch',
    type: 'Nightmare',
    copies: 2,
    promo: 'Promo-918',
    text: 'All Heroes count as having 1 fewer Hand to equip Items. You may still use a two-handed Weapon, but you are -2 on your To Hit rolls. Limit 1 per Fight. (Re-draw)',
  },
  {
    name: 'Fed By Hatred',
    type: 'Nightmare',
    copies: 2,
    promo: 'Promo-919',
    text: 'Whenever an Enemy is killed, move the Darkness marker forward 2 spaces on the Depth Track. This does NOT apply to the first Enemy killed by each Hero during a turn.',
  },
  {
    name: 'Shifting Shadows',
    type: 'Nightmare',
    copies: 2,
    promo: 'Promo-920',
    text: 'Heroes are -1 on all To Hit rolls (Natural To Hit rolls of 6+ may still count as Critical Hits).',
  },
  {
    name: 'Invulnerable',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-921',
    text: 'All Enemies gain +X Defense where X is equal to half the Hero Party Level (Rounding Up). If an Enemy is Immune to Critical Hits, this extra Defense bonus MAY still be ignored by a Critical Hit.',
  },
  {
    name: 'Brutish Strength',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-922',
    text: 'All Enemies gain +X Health where X is equal to the Hero Party Level (or +X per Hero for Enemies with variable Health).',
  },
  {
    name: 'Reality Warp',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-923',
    text: 'Whenever a Hero uses an Ability Token, they must spend an extra Ability Token or the effect is canceled. (If using multiple at a time, this will effectively double the cost.) If a Hero does not have any Ability Tokens, they are -1 on their Defense rolls instead.',
  },
  {
    name: 'Unravel',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-924',
    text: 'All Item Upgrades are ignored. If a Hero has no Upgrades on Items they have equipped, they are -1 Shot and -1 Combat on their Attacks instead (to a minimum of 1).',
  },
  {
    name: 'Dark Shroud',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-925',
    text: "Side Bag Tokens and 'Once per...' Item and Ability effects may not be used.",
  },
  {
    name: 'Shredding Damage',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-926',
    text: 'All Enemies are +X Damage on their Attacks where X is equal to the Hero Party Level.',
  },
  {
    name: 'Knocked Away',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-927',
    text: 'Whenever a Hero takes 7 or more Wounds during a Turn, they must also choose: Discard a Gear or Artifact card, or be automatically KO\u2019d by Wounds. Limit once per Hero, per Turn.',
  },
  {
    name: 'Terrifying Creatures',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-928',
    text: 'All Enemies gain Terror (X) based on their size — Small (1), Medium (2), Large (4), XL (6), XXL or bigger (8). For XL or bigger Enemies this is Unspeakable Terror (X) instead. If an Enemy already has Fear, Terror, or Unspeakable Terror, this is in addition to it.',
  },
  {
    name: 'Void Nullify',
    type: 'Nightmare',
    copies: 1,
    promo: 'Promo-929',
    text: 'Items with Dark Stone Icons may not be used (including Items with Upgrades that have a Dark Stone Icon attached).',
  },
];

// Deck expanded to individual cards (respecting copies), for drawing/shuffling.
export const ruinousNightmareDeck = ruinousNightmares.flatMap(c =>
  Array.from({ length: c.copies }, () => ({ name: c.name, type: c.type, promo: c.promo, text: c.text })),
);

export default ruinousNightmares;

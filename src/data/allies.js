// Allies, read off Bryan's scans. `each` = hired again for every Adventure.
//   Rules shared by all of them: Gates of Valhalla rulebook, "Viking Warrior Allies".
const pic = (name) => `/assets/images/heroCards/ally-${name}.jpg`;
const skills = (n) => ({ Strength: n, Agility: n, Cunning: n, Spirit: n, Lore: n, Luck: n });

/** What an Ally fights with. Stats are in items/weaponProfiles.js. */
export const ALLY_WEAPONS = [
  { id: 'ally_blacksmith_tools', name: 'Blacksmith Tools', slot: 'Hand Weapon', twoHanded: true, tags: ['Hand Weapon'], effects: ['Melee Hits use the Peril Die for Damage.'] },
  { id: 'ally_ashigaru_spear', name: 'Spear', slot: 'Hand Weapon', twoHanded: true, tags: ['Hand Weapon'], effects: ['Combat Hits may go to Enemies up to 2 spaces away, with +1 Damage against models that are not adjacent.'] },
];

const STRONGMAN = ['Strongman', 'Each Hero on the same Map Tile may, once per turn, Re-roll all of their To Hit rolls of 1 for an Attack.'];
const ENHANCE = ['Dark Stone Enhancement', 'Each Hero may spend 1 Dark Stone, once per turn, to add +2 Damage to one of their Hits.'];

export const ALLY_CARDS = {
  blacksmith: {
    name: 'Blacksmith', type: 'Ally · Frontier', keywords: ['Frontier'],
    basic: { cost: 300, each: true, limit: 1, image: pic('blacksmith-basic'), rules: [STRONGMAN, ENHANCE] },
    advanced: { cost: 600, limit: 2, image: pic('blacksmith-advanced'), health: 10, sanity: 8, resistance: 3, weapon: 'ally_blacksmith_tools',
      carry: { weight: 3, darkStone: 3, tokens: 3 },
      stats: { Initiative: 3, Move: 4, Combat: 3, 'Melee To-Hit': '5+', 'Ranged To-Hit': '5+', Defense: '3+', Willpower: '4+', ...skills(2) },
      rules: [['Skills and Items', 'Has a value of 2 in all Skills and may carry and use up to 3 Weight worth of Items, 3 Dark Stone, and 3 Side Bag Tokens.'], STRONGMAN, ENHANCE] },
    upgrades: { image: pic('blacksmith-upgrades'), xp: 3, health: 2, sanity: 1, chart: [
      { name: 'Hazards of the Job', text: 'The Blacksmith is now +1 Move. He also gains +1 Combat for each Mutation he has.', stats: { Move: 1 }, perMutation: { Combat: 1 } },
      { name: 'Brothers of the Forge', text: 'While the Blacksmith is with your Hero Posse, all Item Upgrades at the Blacksmith Location in Town cost 2 Dark Stone less.' },
      { name: 'Scars and Burns', text: 'The Blacksmith now has 1 Grit to spend per Adventure.', grit: 1 },
      { name: 'Steel Will', text: 'Once per Adventure, the Blacksmith may cancel a Growing Dread card on the D6 roll of 4+.', cancel: 4 },
      { name: 'Dark Stone Hammer', text: 'Blacksmith Melee To Hit rolls of 6 now count as Critical Hits.', crits: true },
      { name: 'Void Smith', text: "Dark Stone Enhancement now adds +3 Damage to a Hero's Hit instead." },
    ] },
    mutations: { image: pic('blacksmith-mutations'), chart: [
      { name: 'Bearded Skull Face', text: 'At the end of each turn, every Hero on the same Map Tile as the Blacksmith takes 1 Horror Hit.' },
      { name: 'The Madness', text: 'At the end of each turn, every Hero adjacent to the Blacksmith takes 1 Wound, ignoring Defense.' },
      { name: 'Tentacle Arm', text: 'The Blacksmith is +1 Combat, but now only has 1 Hand (may no longer use his Blacksmith Tools).', stats: { Combat: 1 }, noWeapon: true },
      { name: 'Fused with Tools', text: 'The Blacksmith may no longer carry any Weight worth of Items.', noItems: true },
      { name: 'Fleshless', text: 'The Blacksmith may now Heal 1 Wound or 1 Sanity Damage at the start of his Activation.' },
      { name: 'Tentacle Beard', text: 'The Blacksmith now has 1 Grit to spend per Adventure.', grit: 1 },
    ] },
  },
  ashigaru: {
    name: 'Armored Ashigaru', type: 'Ally · Feudal · Soldier', keywords: ['Feudal', 'Soldier'],
    advanced: { cost: 150, each: true, health: 8, sanity: 5, resistance: 2, weapon: 'ally_ashigaru_spear', carry: { weight: 1, darkStone: 0, tokens: 0 },
      stats: { Initiative: 2, Move: 4, Combat: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '5+', Defense: '4+', Willpower: '4+', Armor: '5+', ...skills(1) } },
  },
};

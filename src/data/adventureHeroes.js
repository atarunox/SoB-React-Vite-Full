// Read off the printed Hero sheets in Bryan's scans. Rules are condensed.
// The Greek Champion and Questing Knight have their cards in legendHeroes.js. The others still need their charts, decks and starting cards scanned.
import { STRIKE_HEROES } from './strikeTeam.js';
const hero = (skills, [ranged, melee], [health, defense], [sanity, willpower], keywords, abilities, startingItems, extra = {}) => {
  const [Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative] = skills;
  return {
    stats: { Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative }, combat: 2, maxGrit: 2,
    toHit: { ranged, melee }, health, defense, sanity, willpower, special: 0,
    printedSheet: true, keywords, abilities, startingItems, ...extra,
  };
};

const conquistador = [
  'Max Ambition 2.',
  'Team Hero (Conquistador): Add 1 Conquistador Team Ability card to the pool at the start of each Adventure.',
  'Ambition: Start each Adventure with 1 Ambition token. When you would Recover a Grit, you may Recover an Ambition instead.',
  'Ruthless Warfare: Corruption Resistance 4. Each Enemy you kill gives you $10 and heals 1 Wound or 1 Sanity.',
];
const viking = (rage) => [
  `Max Rage ${rage}.`,
  'Team Hero (Viking): Add 1 Viking Team Ability card to the pool at the start of each Adventure.',
  'Rage: Gain 1 Rage token for every 2 Wounds you take. Spend Rage for +1 Damage each on one of your Combat Hits, up to 3 per Hit.',
  'Battle Fury: Once per turn, when you kill an Enemy, heal 2 Wounds.',
];
const proud = { maxCorruption: 4 };

export const ADVENTURE_HEROES = {
  ...STRIKE_HEROES,
  'Conquistador - Explorer': hero([3, 3, 2, 2, 4, 1, 4], ['4+', '4+'], [12, '4+'], [10, '4+'],
    ['Spanish', 'Soldier'], conquistador, ["Explorer's Armor", 'Morion Helmet', 'Spanish Sword'], proud),
  'Conquistador - El Capitan': hero([2, 4, 1, 3, 3, 2, 3], ['4+', '4+'], [12, '4+'], [10, '4+'],
    ['Spanish', 'Soldier'], conquistador, ['Conquistador Armor', 'Ornate Helmet', 'Spanish Sword'], proud),
  'Conquistador - Duelist': hero([4, 3, 2, 1, 2, 3, 5], ['5+', '3+'], [9, '4+'], [10, '4+'],
    ['Spanish', 'Soldier', 'Showman'], conquistador, ['Dueling Blades'], proud),
  'Conquistador - Soldier': hero([1, 2, 3, 4, 3, 2, 2], ['4+', '4+'], [14, '4+'], [10, '4+'],
    ['Spanish', 'Soldier'], conquistador, ['Conquistador Armor', 'Morion Helmet', 'Crossbow'], proud),
  'Jaguar Warrior': hero([2, 3, 2, 2, 3, 2, 5], ['4+', '4+'], [12, '5+'], [9, '4+'],
    ['Aztec', 'Tribal', 'Showman', 'Soldier'], [
      'Animal Instinct: Once per turn, reroll one of your To Hit, Damage or Defense dice with a D8, even if it was already rerolled.',
      'Fearless Warrior: Whenever you would take Horror Hits, take 2 fewer. You may not use Gun or Tech Items.',
    ], ['Jaguar Armor', 'Chimalli Round Shield', 'Macuahuitl', 'Aztec Spear']),
  'Viking - Raider': hero([1, 2, 2, 3, 3, 4, 2], ['5+', '4+'], [10, '4+'], [9, '3+'],
    ['Norse', 'Traveler'], viking(6), ['Viking Axe', 'Heavy Furs', "Raider's Helmet", 'Shield']),
  'Viking - Jarl': hero([2, 3, 1, 4, 3, 2, 3], ['5+', '4+'], [12, '4+'], [10, '3+'],
    ['Norse', 'Traveler'], viking(5), ['War Axe', 'Mail Armor']),
  'Viking - Huscarl': hero([3, 2, 4, 2, 3, 1, 4], ['4+', '4+'], [10, '4+'], [10, '3+'],
    ['Norse', 'Traveler'], viking(4), ["Huscarl's Bow", 'Norse Sword', 'Shield']),
  'Viking - Berserker': hero([4, 1, 3, 3, 2, 2, 5], ['5+', '5+'], [16, '5+'], [8, '3+'],
    ['Norse', 'Traveler', 'Fanatic'], viking(8), ['Berserker Axe', 'Berserker Axe', 'Wolf Pelt']),
  'Greek Champion': hero([3, 3, 3, 3, 2, 2, 4], ['5+', '3+'], [10, '4+'], [10, '5+'],
    ['Myth', 'Greek', 'Soldier'], [
      'Max Favor 4.',
      'Champion of Mortal Men: Draw 2 Patron: Greek Gods cards and keep one. Then draw 1 Divine Nemesis card.',
      'Favor of the Gods: At the start of each Adventure, gain 1 Favor and draw 1 Gift of the Gods card that matches your Patron. Each Depth Event gives you 1 Favor, or 2 if it was Depth Event 6. Once per turn, use 1 Favor to Re-roll a single die, even if already Re-rolled: roll 2 dice and choose one, or add them together if they are doubles. Once per turn, you may use 1 Favor to discard a Gift.',
      'Divine Blood: At the start of each Adventure roll a D6. On 4+ gain a Revive Token for this Adventure that only you can use.',
    ], ['Greek Helm', 'Aegis Shield', 'Cuirass', "Hero's Sword"]),
  'Questing Knight': hero([2, 2, 3, 4, 3, 1, 3], ['4+', '4+'], [12, '4+'], [12, '4+'],
    ['Knight', 'Soldier', 'Showman'], [
      'Honor 2.',
      'Virtuous: Draw 2 Heraldry cards and keep one. Also draw a Knightly Quest card. At the start of each turn, your Honor comes back to its full value. Use 1 Honor to change a die you are about to roll into a D8 (only dice that Grit could be used on).',
      'Chivalric Knight: You may not use Tech or Gun Items. If you Flee from an Adventure, you are -2 Honor until the next time you successfully complete an Adventure.',
    ], ['Platemail Armor', "Knight's Helm", 'Chivalric Shield', 'Valiant Sword']),
};
export default ADVENTURE_HEROES;

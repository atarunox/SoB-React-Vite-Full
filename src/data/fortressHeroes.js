// Read off the printed Forbidden Fortress Hero sheets in Bryan's scans. Rules are condensed.
const hero = (skills, [ranged, melee], [health, defense], [sanity, willpower], keywords, startingItems, abilities, extra = {}) => {
  const [Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative] = skills;
  return {
    stats: { Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative }, combat: 2, maxGrit: 2,
    toHit: { ranged, melee }, health, defense, sanity, willpower, special: 0,
    printedSheet: true, keywords, abilities, startingItems, ...extra,
  };
};

export const FORTRESS_HEROES = {
  Assassin: hero([4, 3, 1, 2, 3, 2, 6], ['4+', '3+'], [10, '4+'], [10, '4+'], ['Outlaw', 'Stealth'], ['Ninjatō', 'Shuriken'], [
    'Ninja Clan: Starts with a Ninja Clan card of your choice.',
    'Nimble: +1 Move. May Move through other models, and automatically passes all Escape tests.',
    'Deadly: Your Combat Hits ignore Armor, and are +1 Damage while the target is the only Enemy adjacent to you.',
    'Silent Fighter: May not use Guns. Once per turn, you may Re-roll any number of your Defense rolls just made.'], { move: 1 }),
  Daimyo: hero([3, 4, 1, 3, 2, 2, 3], ['4+', '4+'], [10, '4+'], [12, '4+'], ['Samurai', 'Showman', 'Soldier'],
    ['Daimyo Pistol', "General's Armor", "Warlord's Katana"], [
      'Max Fury 5.',
      'Samurai Battle Tactics: Starts with 2 Random Samurai Battle Tactics from any Battle Tactics decks (draw 2, choose 1 for each). Each may only be used once per turn.',
      'Command Fury: Any time you, or an Ally with the Hero Party, do one or more Wounds to an Enemy with a Combat or Ranged Hit, gain 1 Fury Token.',
      'Honor Guard: Starts each Adventure with 1 Armored Ashigaru Ally.']),
  Enforcer: hero([1, 2, 2, 4, 3, 3, 2], ['5+', '3+'], [10, '3+'], [10, '5+'], ['Outlaw', 'Showman'], ['Outlaw Club', 'Shoulder Tattoo'], [
    'High Pain Threshold, Endurance (4): You may not take more than 4 Wounds from any single Hit. Extra Damage is wasted.',
    'Mercenary: Always rolls 1 extra die when Scavenging.']),
  Geisha: hero([3, 4, 3, 1, 2, 2, 5], ['4+', '4+'], [8, '3+'], [12, '4+'], ['Stealth', 'Showman', 'Performer'], ['Parasol', 'Hidden Dagger'], [
    'Reassuring Touch: At the end of the turn, you may Heal D3 Sanity Damage from one other adjacent Hero. Gain 5 XP for each Sanity Damage Healed.',
    'Dainty: May not use two-handed Items.',
    'Fast: +1 Move.'], { move: 1 }),
  Kitsune: hero([3, 2, 4, 2, 3, 1, 4], ['4+', '4+'], [11, '4+'], [13, '3+'], ['Stealth', 'Traveler', 'OtherWorld', 'Myth'], ['Kama Knives'], [
    'Hiding in Plain Sight: Enemies are -1 on their To Hit rolls targeting you. A 6+ still Hits and triggers any special Abilities.',
    'Quick: Always Activates before Enemies at your Initiative level, and automatically passes all Escape tests.']),
  'Samurai Warrior': hero([3, 3, 2, 4, 2, 1, 3], ['4+', '4+'], [12, '3+'], [10, '4+'], ['Samurai', 'Showman', 'Soldier'],
    ["Warrior's Katana", 'Samurai Armor', 'Samurai Helmet'], [
      'Max Fury 6.',
      'Samurai Battle Tactics: Starts with 2 Random Warrior Samurai Battle Tactics (draw 3, choose 2). Each may only be used once per turn.',
      'Battle Fury: Any time you do one or more Wounds to an Enemy with a Combat Hit, gain 1 Fury Token.']),
  Soldier: hero([2, 3, 2, 3, 1, 4, 3], ['3+', '4+'], [10, '4+'], [12, '4+'], ['Soldier', 'Scout'], ['Flintlock Rifle', "Soldier's Armor"], [
    "Soldier's Reload: If you do not Move during your Activation, add +1 Shot to any two-handed Gun you Attack with.",
    'Fire Discipline: You do not need to target adjacent Enemies first with your Ranged Attacks.']),
  Sorcerer: hero([2, 2, 3, 1, 4, 3, 3], ['4+', '5+'], [10, '5+'], [14, '4+'], ['Magik', 'Strange'], ['Roku Demon Bag', 'Elemental Blast'], [
    'Mana 4.',
    'Elemental Magik: Starts with 2 Elemental Magik Spells. For each, select any Element, then draw 2 cards and keep 1. Each Spell may only be Cast once per turn.',
    'Magik Focus: Choose 1 Element (Earth, Wind, Water, or Fire) to be your focus. You are +1 to your Casting Total when Casting a Spell of that Element.',
    'Ancient Arts: May not use Guns.']),
  Sumo: hero([2, 2, 3, 4, 2, 1, 2], ['5+', '4+'], [20, '4+'], [10, '4+'], ['Samurai', 'Showman', 'Performer'], ['Sumo Mawashi'], [
    'Large: This Hero is Large Size. He automatically passes Escape tests for Medium or smaller Enemies, and may move into spaces with Medium or smaller models, shifting that model into the space he just left. He may not move through Barriers.',
    'Push: When moving into a space with a model, you may roll a D6. On 4+, Push that model back into one of the 3 adjacent spaces behind it instead. No model may be Pushed more than once per turn.',
    'Meaty Hands: Gains +1 Combat for each open hand he has.']),
  'Traveling Monk': hero([2, 1, 4, 3, 3, 2, 4], ['5+', '4+'], [12, '4+'], [12, '3+'], ['Traveler', 'Holy'], ['Monk Staff', 'Sacred Bell'], [
    'Max Ki 6.',
    'Discipline: At the start of each turn, gain 1 Ki Token.',
    'Sacred Order: Once per turn, you may channel Ki into one of your Combat Hits or any source of Healing you are using. Each Ki spent increases Healing by 1 to a single target. Every 2 Ki spent increases that Hit’s Damage by 1.',
    'Yamabushi: +1 Damage on all Attacks against Myth Enemies.']),
};

const slug = (s) => s.toLowerCase().replace(/ō/g, 'o').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const up = (name, description, effects = {}, extra = {}) => ({ id: slug(name), name, description, effects, ...extra });

export const FORTRESS_CLASS_CARDS = {
  Assassin: { classCards: [
    up('Running Assault', '+1 Move. Once per Fight, you may Ready an Exhausted Shuriken Item.', { Move: 1 }),
    up('Ruthless', 'Any time you kill an Enemy, you may Heal 1 Sanity Damage. Start with a Pair of Sai instead of the Ninjatō.', {}, { startingItems: ['Pair of Sai'], replaces: ['Ninjatō'] }),
    up('Smoke Bomb', "Once per turn, use 1 Grit at any time (except during an Enemy's Activation) to move up to D6 spaces, ignoring anything in those spaces. If you end at least 3 spaces from where you started, gain +2 Combat until the end of the turn."),
  ] },
  Daimyo: { classCards: [
    up('Battlefield General', 'Start each Adventure with D3 Armored Ashigaru Allies instead of only 1. At the start of any turn, spend 4 Fury and 2 Grit to place a new Armored Ashigaru Ally adjacent to you (limit 3 on the board at a time).'),
    up('Strategist', 'At the start of each turn, you may choose one other Hero or Ally to gain +2 Initiative until the end of the turn, or to Heal 1 Sanity.', {}, { startingItems: ['Daimyo War Fan'] }),
    up('Warlord', 'During a Fight, roll a D6 at the start of each turn. On 3+, gain 1 Fury.', {}, { startingItems: ['Impressive Helmet'] }),
  ] },
  Enforcer: { classCards: [
    up('Failure is No Option', '+1 Max Grit. You Recover a Grit at the start of your Activation each turn. Note each Mission you Fail. After 5 Failed Missions you are -1 Combat and +1 Max Grit. After 10, you lose the use of one hand.', { 'Max Grit': 1 }),
    up('A Hard Life', '+2 Sanity. Once per turn, or Day in Town, you may Re-roll a single Willpower roll. You are immune to all Status Effect markers (Bleeding, Stunned, Poison, Entangled, etc).', {}, { extraSanity: 2 }),
    up('Finding a Weakness', 'Once per turn, use 1 Grit to double one of your Damage rolls (before other modifiers). This Damage also ignores Armor.'),
  ] },
  Geisha: { classCards: [
    up('Comforting Laugh', 'Any time you draw a Loot card, you may Recover a Grit on the D6 roll of 5 or 6. Once per turn, use 1 Grit to Heal D6 Wounds from any mix of other Heroes on your Map Tile, gaining XP as normal.'),
    up('Outwit', 'All of your Combat Hits are +1 Damage against Enemies with Initiative equal to or lower than your Cunning. Once per Adventure, add Damage equal to your Cunning to one of your Combat Hits.'),
    up('Distract', '+1 Initiative. At the end of your Move, choose an adjacent Enemy model. It is -1 Defense until the end of the turn.', { Initiative: 1 }),
  ] },
  Kitsune: { classCards: [
    up('Trickster', 'You Recover Grit on Move rolls of 1 or 6. Once per turn, use 1 Grit to take any single D6 just rolled and place it on this card. A die already here is swapped in for it, otherwise roll a new die to replace it. Any die here is discarded when you are KO’d or at the end of the Adventure.'),
    up('Pounce', '+1 Move, and you may move through other models. Your Combat Hits are +1 Damage against Enemies that have not Activated yet this turn.', { Move: 1 }),
    up('Elemental Spirit', 'Choose one Element (Fire, Wind, Water, or Earth). Mana 3. You gain Keyword Magik and 1 Spell from that Element (draw 2, choose 1), Cast like a Sorceress. At Hero Levels 2, 4, 6, and 8, gain +1 Mana or a new Spell from your Element (draw 2, choose 1).', { 'Max Mana': 3 }),
  ] },
  'Samurai Warrior': { classCards: [
    up('Determination', '+2 Max Fury. Whenever you take 1 or more Wounds from Enemy Attacks, gain 1 Fury.', { 'Max Fury': 2 }),
    up('Rising Sun', 'Once per turn, use 1 Grit to add +2 Damage to one of your Combat Hits. Whenever the Hold Back the Darkness roll is failed (not including Depth Events), Recover a Grit on the D6 roll of 4+.'),
    up('Wall of Steel', 'Once per turn, you may Re-roll all of your failed Armor rolls just rolled.'),
  ] },
  Soldier: { classCards: [
    up('Military Scout', '+1 Move. Once per turn, use 1 Grit to cancel and re-draw an Encounter, Threat card, Darkness, or Exploration Token. When you do, gain 15 XP.', { Move: 1 }),
    up('Sharp Shooter', 'Any time you kill an Enemy with a Ranged Critical Hit, Recover a Grit on the D6 roll of 4+. Once per Fight, use 1 Grit to add +D6 Damage to one of your Gun Hits.'),
    up('Fall Back', "At the start of your Activation each turn, during a Fight, you may make a free move up to 2 spaces, ignoring Escape tests. This does not prevent the use of Soldier's Reload."),
  ] },
  Sorcerer: { classCards: [
    up('Demon Fire Claw', 'Use 1 Grit to gain +2 Combat until the end of the turn. That turn, your Combat Hits are +1 Damage each (or +2 against Demon Enemies).'),
    up('Blood of the Dragon', 'At the start of your Activation each turn, Heal D3 Wounds. You are immune to Poison.'),
    up('Arcane Protection', 'Once per turn, you may Re-roll a single failed Defense or Willpower roll. You may ignore the effects of any Enemy Spell affecting you, on the D6 roll of 4+.'),
  ] },
  Sumo: { classCards: [
    up('Belly Smash', '+1 Agility. Free Attack (once per Fight): move up to 2 spaces in any direction through other models, then Bounce D3-1 times from that space, like a Bomb. Every model adjacent to your final position takes D3 Wounds, ignoring Defense.', { Agility: 1 }),
    up('Multi-Hand Slap', 'Once per turn, if you did not Move during your Activation, use 1 Grit to do D3+1 basic Hits to an adjacent Enemy (or D6+1 for 2 Grit). You must have at least 2 open hands.'),
    up('Wrestling Champion', 'You automatically pass all Escape tests, and may move into spaces with Large or smaller models, including with Push. Push now works on 3+. Your Combat Hits are +1 Damage on models you moved with Push this turn.'),
  ] },
  'Traveling Monk': { classCards: [
    up('Defender of the Light', '+2 Max Ki. Gain D3 Ki Tokens any time the Hold Back the Darkness roll is failed (not including Depth Events).', { 'Max Ki': 2 }),
    up('Fists of Fury', 'Once per turn, when making a Melee Attack, use 1 Grit to roll one extra Combat against each Enemy adjacent to you, or 2 extra Combat against a single Large or bigger adjacent Enemy.'),
    up('Acrobatic Flip', 'Once per turn, you may Re-roll one failed Defense roll. You may spend Ki Tokens for 2 extra Move each. If you do, you may move through other models during your movement this turn.'),
  ] },
};

const item = (name, slot, tags, value, upgradeSlots, effects, extra = {}) => ({
  id: 'fofo_' + slug(name), name, slot, tags: ['Gear', ...tags], value, upgradeSlots, effects, starting: true, twoHanded: false, weight: 1, ...extra });
export const FORTRESS_GEAR = [
  item('Pair of Sai', 'Hand Weapon', ['Hand Weapon'], 450, 1, ['Stealth only.', '+1 Combat', 'Once per turn, you may cancel 1 Enemy Combat Hit against you, before Defense rolls are made.'], { twoHanded: true }),
  item('Shuriken', 'Misc', ['Shuriken'], 300, 0, ['Stealth only.', 'Free Attack (once per Fight): Range 5, Shots 2. May be used at any time during your Move, but not while adjacent to Enemies.'], { weight: 0 }),
  item('Ninjatō', 'Hand Weapon', ['Hand Weapon', 'Blade'], 250, 1, ['Stealth only.', 'Your Combat Hits are Critical Hits on To Hit rolls of 5+.']),
  item('Daimyo Pistol', 'Gun', ['Gun', 'Pistol'], 400, 1, ['Range 4, Shots 2, +1 Damage.', 'Spend 2 Fury to gain +1 Shot. These extra Shots do not generate Fury Tokens.']),
  item("Warlord's Katana", 'Hand Weapon', ['Blade', 'Hand Weapon'], 275, 2, ["Once per turn, you may ignore an Enemy's Defense and Armor for a single Combat Hit."]),
  item("General's Armor", 'Torso', ['Clothing', 'Torso', 'Shoulders'], 650, 1, ['Samurai only. Covers Torso and Shoulders.', 'Armor 5+', '+1 Max Grit']),
  item('Daimyo War Fan', 'Misc', ['Fan'], 150, 0, ['Requires Cunning 4 or higher to use.', 'Free Attack (once per turn): Combat 1. If this Hit wounds an Enemy, gain D3 Fury instead of only 1.'], { weight: 0 }),
  item('Impressive Helmet', 'Hat', ['Clothing', 'Hat'], 350, 1, ['Samurai only.', '+1 Max Fury', 'All other Heroes and Allies in the party are +1 Health and +1 Sanity while you wear this.'], { mods: { 'Max Fury': 1 } }),
  item('Outlaw Club', 'Hand Weapon', ['Hand Weapon'], 250, 2, ['Outlaw only.', 'Your Combat Hits are +1 Damage against Medium Size or smaller Enemies.', 'Gain $10 any time you kill an Enemy.']),
  item('Shoulder Tattoo', 'Misc', ['Tattoo'], 0, 0, ['Outlaw only.', '+2 Health', 'Once per Adventure, Fully Heal your Health.', 'This Item may not be discarded, traded, or lost in any way.'], { weight: 0 }),
  item('Parasol', 'Hand Weapon', ['Hand Weapon', 'Parasol'], 250, 2, ['Performer only.', 'Once per turn, you may Re-roll a single failed Defense or Escape roll.', 'Ignore Weather effects.'], { weight: 0 }),
  item('Hidden Dagger', 'Misc', ['Blade'], 300, 0, ['Stealth only.', 'Free Attack (once per turn): at any time during your Move, do 1 automatic Wound, ignoring Defense, to an adjacent model.'], { weight: 0 }),
  item('Kama Knives', 'Hand Weapon', ['Hand Weapon'], 600, 2, ['Stealth only.', 'Your Combat Hits treat Enemy Defense higher than 2 as only 2.', 'If equipped in both hands, you are +1 Initiative.']),
  item("Warrior's Katana", 'Hand Weapon', ['Hand Weapon', 'Blade'], 400, 2, ['+1 Combat', 'Once per turn, spend 2 Fury to add +1 Damage to one of your Combat Hits.'], { twoHanded: true }),
  item('Samurai Armor', 'Torso', ['Clothing', 'Torso'], 500, 2, ['Samurai only.', 'Armor 5+', '+2 Health', '-1 Initiative']),
  item('Samurai Helmet', 'Hat', ['Clothing', 'Hat'], 300, 1, ['Samurai only.', 'Once per turn, when you kill an Enemy, gain 1 Fury.']),
  item('Flintlock Rifle', 'Gun', ['Gun', 'Rifle'], 450, 3, ['Range 10, Shots 1.', 'Use the Peril Die +1 for Damage.', 'Hits from this Gun may not be assigned to Enemies adjacent to you.'], { twoHanded: true }),
  item("Soldier's Armor", 'Torso', ['Clothing', 'Torso'], 400, 1, ['Armor 6+', '+2 Health']),
  item('Roku Demon Bag', 'Container', ['Magik', 'Container'], 500, 0, ['Magik only.', 'At the start of each Adventure, remove any Tokens on this Item, then place D6 Arcane Powder Tokens here.',
    'You may discard Arcane Powder Tokens from here to add +1 each to the Casting Total of a Spell you are Casting.'], { weight: 0 }),
  item('Sumo Mawashi', 'Pants', ['Clothing', 'Pants'], 250, 2, ['Large Size only.', 'Whenever you kill an Enemy, Recover a Grit on the D6 roll of 5 or 6.']),
  item('Sacred Bell', 'Misc', ['Holy', 'Bell'], 500, 0, ['Holy only.', 'Once per Adventure, you and all Heroes on your Map Tile count as having a Cover 3+ save against ALL Attacks and Damage Sources, until the end of the turn.'], { weight: 0 }),
  item('Monk Staff', 'Hand Weapon', ['Hand Weapon', 'Staff'], 400, 3, ['Holy only.', 'At the end of each turn, you may Heal 1 Wound from every other adjacent Hero.', 'If equipped in both hands, your Combat Hits may use the D8 for Damage.']),
];

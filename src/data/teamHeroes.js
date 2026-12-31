// The Vikings, the Conquistadors and the Jaguar Warrior of the Adventures line, read off Bryan's scans of 30 December 2026. Rules are condensed.
// Their Hero sheets are in adventureHeroes.js. Their level charts and Upgrade Trees have not been scanned.
const slug = (s) => s.toLowerCase().replace(/’|'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const up = (name, description, effects = {}, extra = {}) => ({ id: slug(name), name, description, effects, ...extra });

export const TEAM_CLASS_CARDS = {
  'Viking - Raider': { classCards: [
    up('Plunder', 'Whenever you successfully Scavenge, you may gain 1 Rage. You may Scavenge at the end of your Move, even during a Fight, and may Scavenge each Map Tile one more time than is normally allowed.'),
    up('Battle Roar', 'The first Hit you assign during each of your Attacks is +1 Damage (including Free Attacks). Once per Fight, use 1 Grit to gain D6 Rage.')] },
  'Viking - Jarl': { classCards: [
    up('Chieftain', '+3 Initiative. Any time you roll 1 or more successful Armor rolls or Critical Hits, gain 1 Rage. All Viking Warrior Allies may now get Critical Hits with their Attacks.', { Initiative: 3 }),
    up('War Party', 'At the start of each turn during a Fight, you and every adjacent Hero may gain 1 Rage. Once per Fight, use 5 Rage to gain +2 Combat for an Attack.')] },
  'Viking - Huscarl': { classCards: [
    up('Honor Guard', 'Expert Shot: Once per turn, you may Re-roll one of your Ranged To Hit rolls. Keeper of the Saga: At the end of each turn, you may Heal 1 Sanity Damage from every other Hero adjacent to you.'),
    up('Clan Defender', 'Shield Bearer: You may use the ability of a Shield you have equipped for yourself or any other adjacent Hero (gain 10 XP when you prevent damage from another Hero like this). Also, Once per Fight, you may Ready a Shield you have equipped. Embolden: Once per turn, when you kill an Enemy, Heal D3 Sanity Damage from yourself and every other Hero on your Map Tile.')] },
  'Viking - Berserker': { classCards: [
    up('Frenzy', 'At the start of your Activation each turn, gain 1 Rage for each Enemy adjacent to you (or D3 Rage for each Large Size or bigger). You automatically pass all Escape tests and may move through other models.'),
    up('Axeman', 'Start every Adventure with 3 free Throwing Axe Side Bag Tokens. Use the D8 To Hit when using a Throwing Axe. Each Throwing Axe only counts as half a Side Bag Token in your Side Bag.')] },
  'Conquistador - Explorer': { classCards: [
    up('Thirst for Discovery', '+1 Move. Whenever an Exploration Token is revealed on your Map Tile, you may Recover a Grit on the D6 roll of 4+. You gain double the normal XP for Searching (Scavenge cards, Looking through Doors, etc).', { Move: 1 }),
    up('Dark Stone Hunter', 'Whenever you gain Dark Stone from a Loot or Scavenge card, you may Recover 1 Ambition. Once per Turn, you may use 2 Dark Stone to cancel a Darkness card on the D6 roll of 4+. The first 8 Dark Stone shards you are carrying count as being Hidden (may be ignored for all game effects, and do not cause Corruption).')] },
  'Conquistador - El Capitan': { classCards: [
    up('Boundless Ambition', 'Whenever you kill an Enemy, Recover an Ambition on the D6 roll of 4+. You may use up to 2 Ambition per turn for its Re-roll ability (but not on the same die).'),
    up('Expedition Leader', 'Strategy: At the start of each Adventure, you add 1 extra Conquistador Team Ability card to the pool. Battle Plan: Once per turn, you may allow another Hero on your Map Tile to Re-roll a single Defense or To Hit roll. If that roll is successful, gain 10 XP.')] },
  'Conquistador - Duelist': { classCards: [
    up('Dance of Death', 'Flourish: Whenever you roll a Melee Critical Hit, you gain +1 Combat for that Attack. Critical Hits on these extra Combat rolls do not generate any extra Combat.'),
    up('Laughs at Death', 'Once per turn, you may roll a D8 for one of your Defense rolls. This may even be used on a Hit that ignores Defense, preventing the Damage on the roll of 7+. Whenever you use a Revive Token, it does not need to be discarded on the D6 roll of 4+ (no Grit).')] },
  'Conquistador - Soldier': { classCards: [
    up('Mercenary', 'Well Paid: You gain double the Gold for your Ruthless Warfare ability. Driven: At the start of each turn, if you have no Ambition, Recover an Ambition on the D6 roll of 5+.'),
    up('War Veteran', '+2 Sanity. Grizzled Scowl: Once per turn, you may Re-roll one of your To Hit rolls.', {}, { extraSanity: 2 })] },
  'Jaguar Warrior': { classCards: [
    up('Eagle Warrior', "Use the D8 for Move. You may Recover a Grit on a Move roll of 1 or 2. At the start of your Activation each turn, you may Ready a 'Once per Fight' Item or Ability you have. Start with the Eagle Armor instead of the Jaguar Armor.", {}, { startingItems: ['Eagle Armor'], replaces: ['Jaguar Armor'] }),
    up('Nimble Fighter', 'Defense 4+. You may move through other models and automatically pass Escape tests.', { defense: '4+' }),
    up('Brutal Combat', 'Once per Turn, during a Fight, you may do one of the following: use 1 Grit to gain +2 Combat for an Attack, or Recover a Grit on the D6 roll of 4+. Whenever you Catch Your Breath, you may also Recover a Grit. You lose the Aztec Spear Starting Item.', {}, { replaces: ['Aztec Spear'] })] },
};

const gear = (home) => (name, slot, tags, value, upgradeSlots, effects, extra = {}) => ({ id: 'starter_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name, slot, tags: ['Gear', home, ...tags], value, upgradeSlots, effects, starting: true, twoHanded: false, weight: 1, ...extra });
const norse = gear('Norse'), spanish = gear('Spanish'), aztec = gear('Aztec');
const LAMP = { value: 0, weight: 0, restrictions: ['Limit one Light Source in the Hero Party'] };
export const TEAM_GEAR = [
  norse('Viking Axe', 'Hand Weapon', ['Hand Weapon'], 200, 3, ['When you attack, you may discard any number of your Melee To Hit rolls that miss to gain 1 Rage for each.']),
  norse('War Axe', 'Hand Weapon', ['Hand Weapon'], 325, 2, ['Your Melee Attacks use the D8 To Hit.'], { twoHanded: true }),
  norse('Norse Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 100, 3, ['Your Combat Hits do 1 more Damage against Beast and Demon Enemies.']),
  norse('Berserker Axe', 'Hand Weapon', ['Hand Weapon'], 250, 2, ['+1 Combat', 'Once per turn, you may spend 2 Rage to gain 1 more Combat.']),
  norse("Huscarl's Bow", 'Bow', ['Bow'], 375, 3, ['Range 8', 'Shots 2', 'Critical Hit on 5 or 6.', 'Free Attack (once per Fight): At the start of a Fight, you may make a Ranged Attack with this Bow, even if it is not Equipped.'], { twoHanded: true }),
  norse('Shield', 'Main Hand', ['Shield'], 250, 3, ['Once per turn, prevent up to 3 Wounds you are about to take.', 'Limit 1 Shield.']),
  norse('Mail Armor', 'Torso', ['Clothing', 'Torso'], 350, 3, ['Armor 5+', '+1 Health']),
  norse("Raider's Helmet", 'Hat', ['Clothing', 'Hat'], 200, 2, ['At the start of every Fight, gain 1 Rage.']),
  norse('Heavy Furs', 'Shoulders', ['Clothing', 'Shoulders'], 350, 2, ['+3 Health']),
  norse('Wolf Pelt', 'Shoulders', ['Clothing', 'Shoulders'], 225, 2, ['At the start of each turn, Heal 1 Wound (or 2 Wounds during a Fight).', 'At the start of every Fight, Recover a Grit.']),
  norse('Expedition Torch', 'Light Source', ['Light Source', 'Fire'], 0, 0, ['Light Source.'], LAMP),
  spanish('Spanish Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 350, 3, ['Your Melee Critical Hits do 1 more Damage.']),
  spanish('Dueling Blades', 'Hand Weapon', ['Hand Weapon', 'Blade'], 650, 2, ['Once per turn, you may force an adjacent Enemy to Re-roll one of its To Hit rolls.', 'If equipped in both hands, gain 1 Combat.'], { restrictions: ['Requires Agility 4 or higher to use'] }),
  spanish('Crossbow', 'Bow', ['Bow', 'Heavy'], 500, 2, ['Range 8', 'Shots 1', 'Uses the D8 To Hit.', '1 more Damage at half Range or less.', 'Ignores Armor.'], { twoHanded: true, restrictions: ['Requires Strength 3 or higher to use'] }),
  spanish("Explorer's Armor", 'Torso', ['Clothing', 'Torso'], 300, 3, ['Armor 6+', '+1 Health', '+1 Sanity']),
  spanish('Conquistador Armor', 'Torso', ['Clothing', 'Torso', 'Arms'], 500, 2, ['Armor 5+']),
  spanish('Morion Helmet', 'Hat', ['Clothing', 'Hat'], 250, 2, ['Once per turn, you may Re-roll a single die on a Skill test or Armor roll.']),
  spanish('Ornate Helmet', 'Hat', ['Clothing', 'Hat'], 325, 2, ['+1 Max Ambition', 'Once per Adventure, Recover a Grit or Ambition.']),
  aztec('Jaguar Armor', 'Torso', ['Clothing', 'Torso', 'Hat'], 500, 2, ['+2 Strength', '+2 Health']),
  aztec('Eagle Armor', 'Torso', ['Clothing', 'Torso', 'Hat'], 500, 3, ['+2 Agility', '+2 Initiative', '+1 Max Grit']),
  aztec('Macuahuitl', 'Hand Weapon', ['Hand Weapon', 'Blade'], 200, 3, ['Your Melee To Hit rolls of 5+ are Critical Hits.']),
  aztec('Aztec Spear', 'None', ['Spear'], 200, 0, ['Free Attack (once per Fight): Range 7, Shots 1. Uses the D8 To Hit.', 'Any model Wounded by an Aztec Spear is -1 Defense until the end of the Turn (limit once per Turn).']),
  aztec('Chimalli Round Shield', 'Main Hand', ['Shield', 'Tribal'], 350, 3, ['Once per Turn, cancel a Hit you are taking on the D6 roll of 3+.', 'Limit 1 Shield.']),
];

const own = (tag, key) => (name, tags, effects, extra = {}) => ({ id: `personal_${key}_${slug(name)}`, name, slot: 'Misc', tags: ['Personal', tag, ...tags], personal: true, effects, value: 0, weight: 0, ...extra });
const n = own('Norse', 'nor'), s = own('Spanish', 'spa'), a = own('Aztec', 'azt');
export const TEAM_PERSONAL = [
  n('Life Stone', [], ['+1 Spirit', 'Once per Adventure, Fully Heal your Health.']),
  n('Runic Ring', ['Ring'], ['+1 Lore', "The first time each Adventure that you are KO'd, you do not need to roll for Injury/Madness when you Recover."], { slot: 'Ring' }),
  n('Leather Eye Patch', [], ['+1 Cunning', 'Once per Adventure, Recover Grit up to your Max Grit.']),
  n('Silver Bracelet', [], ['+1 Strength', 'Whenever you gain Gold from a Loot or Scavenge card, gain $50 more.']),
  n('Norse War Paint', ['Tribal'], ['During the first turn of a Fight, you have 1 more Combat, and 1 more Shot on your Ranged Attacks (including any Free Attack made at the start of the Fight).']),
  n("Hunter's Bag", ['Container'], ['Once per Turn, you may Re-roll one of your missed To Hit rolls.', 'Whenever you collect one or more Pelts, collect 1 extra.']),
  n('Golden Mask', ['Clothing', 'Face'], ['+1 Max Grit', 'Whenever you start your Activation adjacent to one or more Enemies that have a Fear or Terror ability, Recover a Grit on the D6 roll of 4+.'], { slot: 'Face' }),
  n('Lucky Raiding Boots', ['Clothing', 'Boots'], ['+1 Move', '+1 Luck'], { slot: 'Boots' }),
  n('Fur of the White Bear', ['Clothing', 'Coat'], ['+2 Health', '+2 Sanity'], { slot: 'Coat' }),
  n('Wolf Tooth Necklace', ['Charm'], ['+2 Max Rage', 'Whenever the Darkness marker moves a space on the Depth Track, gain 1 Rage Token.', 'You may now use Rage Tokens, even if not previously able.'], { slot: 'Necklace' }),
  s("Sailor's Cask", [], ['+2 Sanity', "Once per Adventure, at the start of a turn, you may choose one Hero (including yourself) to immediately Recover from being KO'd. Roll for Injury/Madness as normal. If used on another Hero, gain 20 XP."]),
  s("Warrior's Gloves", ['Clothing', 'Gloves'], ['+1 Max Ambition', 'You may now use Ambition Tokens, even if you did not previously have a Max Ambition.', 'Once per turn, add 1 Damage to one of your Critical Hits.'], { slot: 'Gloves' }),
  s("War Veteran's Dagger", ['Blade'], ['Once per Fight, add 2 Damage to one of your Hits on an adjacent Enemy.']),
  s('Heirloom Coin', [], ['+1 Cunning', 'Once per Adventure, Fully Heal your Health.']),
  s("Explorer's Journal", ['Book'], ['+1 Luck', 'Once per Adventure, Heal X Sanity Damage or add X Damage to one of your Hits, where X is the number of Map Cards in all discard piles.']),
  s('Templar Icon', ['Icon', 'Templar'], ['+1 Corruption Resistance', 'Once per Adventure, prevent 2 Wounds or 2 Sanity Damage you are about to take.']),
  s('Desert Rose', [], ['Whenever you roll a 1 for movement, you may Recover both a Grit and an Ambition (instead of choosing).']),
  s('Lucky Compass', [], ['You may Scavenge each Map Tile one more time than is normally allowed.', 'Whenever you draw a Nothing Here Scavenge card, gain $10.']),
  s('Spanish Cross', ['Holy'], ['+2 Health', 'When you roll for Injury/Madness, roll an extra die, then discard the lowest die rolled.']),
  s("Soldier's Eye Patch", [], ['Once per Adventure, Recover Ambition up to your Max Ambition.']),
  a('Muyal Pipe', ['Pipe'], ['+1 Spirit', 'Once per Fight, Heal 2 Wounds.']),
  a('War Trophy', [], ['+1 Cunning', 'Whenever you Re-roll a To Hit roll, if successful, that Hit does 1 more Damage.']),
  a('Jaguar Claw Necklace', [], ['Armor 6+', 'At the start of each Fight, Recover 1 Grit.'], { slot: 'Necklace' }),
  a('Feathered Band', [], ['+1 Move', 'Once per Fight, add 1 Damage to one of your Hits for every 2 unspent points of Movement you had this turn.']),
];

const team = (id, name, text) => ({ id, name, text, discard: true, image: `/assets/images/heroCards/${id}.webp` });
const twice = (c) => [c, { ...c, id: c.id + '-2' }];
const ANY = 'Play at any time. ';
export const TEAM_DECKS = {
  teamviking: { name: 'Team Abilities: Viking', one: 'Viking Team Ability', cards: [
    ...twice(team('battle-rage', 'Battle Rage', 'Play at any time on a Viking Hero. Until the end of the turn, that Hero’s Rage tokens add +2 Damage each to a Combat Hit, instead of only +1.')),
    team('odins-mark', 'Odin’s Mark', 'Play at any time during a Fight. Choose one Enemy model. Until the end of the turn, that Enemy is -2 Defense.'),
    team('raven-sight', 'Raven Sight', ANY + 'Look at the top 3 cards of the Encounter, Darkness, Growing Dread, or a Threat deck. Choose 1 of those cards to discard and put the other 2 back on top in any order.'),
    team('without-warning', 'Without Warning', 'Play at the start of a Fight. During the first turn of that Fight, every Hero is +2 Initiative. In addition, every Hero may (in any order) immediately move up to 2 spaces, ignoring Escape Tests.'),
    team('blood-of-the-gods', 'Blood of the Gods', ANY + 'Every Norse Hero may Heal D6 Wounds.'),
    ...twice(team('pillage', 'Pillage', ANY + 'Until the next time the Darkness marker moves onto a Blood Spatter or Growing Dread space of the Depth Track, any time a Viking Hero draws a Nothing Here Scavenge card, they may also draw a Loot card. Limit 1 Pillage effect in play at a time.')),
    ...twice(team('war-cry', 'War Cry', 'Play at any time during a Fight. Every Viking Hero immediately gains D3 Rage tokens each.'))] },
  teamconquistador: { name: 'Team Abilities: Conquistador', one: 'Conquistador Team Ability', cards: [
    ...twice(team('navigation', 'Navigation', 'Play at any time on a Conquistador Hero. That Hero may spend 1 Ambition to cancel a Darkness or Growing Dread card, or re-draw an Exploration Token just revealed (shuffle the unused Token back into the stack). That Hero gains 25 XP.')),
    ...twice(team('new-worlds-to-explore', 'New Worlds to Explore', ANY + 'Re-roll a Hold Back the Darkness roll. Or, until the end of the turn, every Conquistador Hero in an OtherWorld gains +1 Combat or +1 Shot with a Ranged Weapon for each Ambition Token they currently have.')),
    ...twice(team('spoils-of-war', 'Spoils of War', 'Play at the end of a Fight. Each Hero may roll a D6. On the roll of 5 or 6, that Hero may draw an extra Loot card (this may take a Hero beyond their normal limit of 3 Loot cards per Fight). Limit once per Fight.')),
    team('armored-might', 'Armored Might', ANY + 'Until the end of the turn, all Heroes that are adjacent to one or more other Heroes are +1 to their Defense rolls and +1 to their Armor rolls.'),
    team('hunt-for-gold', 'Hunt for Gold', ANY + 'Every Conquistador Hero may Recover an Ambition. Until the end of the turn, any time a Conquistador Hero collects Gold, they may double the amount collected.'),
    team('untold-riches', 'Untold Riches', 'Play when the Mission is successfully completed. Every Hero that is not currently KO’d gains an extra D6 x $50.'),
    team('for-spain', 'For Spain!', 'Play at any time on a Conquistador Hero. Any XP earned from Attacks by that Hero this turn is also gained by ALL other Conquistador Heroes as well. In addition, that Hero may spend 1 Ambition to gain +3 Combat and automatically pass all Escape tests until the end of the turn.')] },
};
/** The Team Ability deck of a Viking or a Conquistador. */
export const teamDeckOf = (hero) => ({ viking: 'teamviking', conquistador: 'teamconquistador' })[/^(viking|conquistador)\b/i.exec(String(hero?.heroClass || ''))?.[1].toLowerCase()] || null;

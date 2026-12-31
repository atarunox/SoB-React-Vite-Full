// The Greek Champion and Questing Knight Hero Packs, read off Bryan's scans of 30 December 2026. Rules are condensed.
const slug = (s) => s.toLowerCase().replace(/’|'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const up = (name, description, effects = {}, extra = {}) => ({ id: slug(name), name, description, effects, ...extra });

export const LEGEND_CLASS_CARDS = {
  'Greek Champion': { classCards: [
    up('Cunning Trickery', '+1 Cunning. At the start of each turn, if you have no Grit, Recover a Grit. You may use your Grit on other Heroes’ rolls that could be Re-rolled with Grit. Once per turn, use 1 Grit to make an Enemy Group Re-roll all of its To Hit rolls just rolled against a single Hero.', { Cunning: 1 }),
    up("Hunter's Calling", 'Ranged To Hit 3+ and Melee To Hit 4+. You Activate before Enemies at your Initiative level. Start with the Bow of the Hunt instead of the Aegis Shield.', { 'Ranged To-Hit': '3+', 'Melee To-Hit': '4+' }, { startingItems: ['Bow of the Hunt'], replaces: ['Aegis Shield'] }),
    up('Hero of Legend', '+1 Max Grit, +1 Max Favor and +1 Strength. You start each Adventure with 1 extra Grit and 1 extra Favor.', { 'Max Grit': 1, 'Max Favor': 1, Strength: 1 }),
  ] },
  'Questing Knight': { classCards: [
    up('Dragon Slayer', '+1 Initiative, +1 Max Grit and +1 Cunning. You are immune to the Enemy ability Fear. Once per turn, you may ignore an Enemy’s Endurance for 1 Hit. Start with the Dragon Sword instead of the Valiant Sword.', { Initiative: 1, 'Max Grit': 1, Cunning: 1 }, { startingItems: ['Dragon Sword'], replaces: ['Valiant Sword'] }),
    up('Guiding Visions', '+2 Initiative and gain Keyword Holy. Start each Adventure with 1 extra Grit. Once per turn, when any card is revealed, use 1 Honor and 1 Grit to discard it and draw another. Once per Adventure, when you add a Quest marker to a Knightly Quest, you may add 1 extra.', { Initiative: 2 }, { keywords: ['Holy'] }),
    up('Gallant', '+1 Honor. A natural 8 on a D8 for a Skill test, Scavenge, Armor, Cover, Defense or To Hit roll counts as two successes with the same value (for Cover or Defense, it can block an extra Hit).', { 'Max Honor': 1 }),
  ] },
};

const gear = (id, name, slot, tags, value, upgradeSlots, effects, extra = {}) => ({ id, name, slot, tags: ['Gear', ...tags], value, upgradeSlots, effects, starting: true, twoHanded: false, weight: 1, ...extra });
export const LEGEND_GEAR = [
  gear('greek_cuirass', 'Cuirass', 'Torso', ['Clothing', 'Torso'], 150, 2, ['+2 Health', '+1 Sanity']),
  gear('greek_aegis_shield', 'Aegis Shield', 'Main Hand', ['Shield', 'Myth'], 300, 2, ['+2 Health', '+2 Sanity', 'Once per turn, use 1 Favor to cancel a Hit you or an adjacent Hero are about to take.', 'Limit 1 Shield.']),
  gear('greek_helm', 'Greek Helm', 'Hat', ['Clothing', 'Hat'], 200, 2, ['You may cancel any Status Effect marker you are about to take on the D6 roll of 4+.'], { weight: 0 }),
  gear('greek_bow_of_the_hunt', 'Bow of the Hunt', 'Bow', ['Bow', 'Myth'], 350, 2, ['Range 10', 'Shots 2', 'Critical Hit on 5 or 6.', '+1 Damage against Beast and Myth Enemies.'], { twoHanded: true, weight: 0 }),
  gear('greek_heros_sword', "Hero's Sword", 'Hand Weapon', ['Hand Weapon', 'Blade', 'Myth'], 400, 3, ['+1 Combat', 'Your Melee Critical Hits use the D8 for Damage and ignore Armor.'], { darkStone: 1 }),
  gear('knight_dragon_sword', 'Dragon Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 350, 3, ['+1 Combat', 'Your Combat Hits are +1 Damage, or +2 Damage against Large, or +3 Damage against XL or bigger Enemies.']),
  gear('knight_helm', "Knight's Helm", 'Hat', ['Clothing', 'Hat'], 150, 2, ['+2 Sanity', 'Once per turn, you may add +1 to one of your Armor rolls.'], { weight: 0 }),
  gear('knight_platemail_armor', 'Platemail Armor', 'Torso', ['Clothing', 'Torso'], 600, 3, ['+4 Health', 'Armor 5+']),
  gear('knight_chivalric_shield', 'Chivalric Shield', 'Main Hand', ['Shield'], 250, 2, ['Once per turn, give yourself or an adjacent Hero Cover 5+ against all Hits just taken.', 'You may use your Honor on adjacent Heroes’ Defense and Cover rolls.', 'Limit 1 Shield.']),
  gear('knight_valiant_sword', 'Valiant Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 200, 3, ['+1 Combat', 'Once per turn, use 1 Honor to add +1 Damage to all of your Combat Hits.']),
];

const own = (tag) => (id, name, tags, effects, extra = {}) => ({ id: 'personal_' + id, name, slot: 'Misc', tags: ['Personal', tag, ...tags], personal: true, effects, value: 0, weight: 0, ...extra });
const greek = own('Greek'), knight = own('Knight');
export const LEGEND_PERSONAL = [
  greek('seafarers_belt', "Seafarer's Belt", ['Clothing', 'Belt'], ['+1 Move', 'You may move through other models and automatically pass Escape tests.'], { slot: 'Belt' }),
  greek('travelers_sandals', "Traveler's Sandals", ['Clothing', 'Boots'], ['You may roll 2 dice for Move each turn and choose which to use.'], { slot: 'Boots' }),
  greek('bronze_dagger', 'Bronze Dagger', ['Blade'], ['Free Attack (once per Fight): do D3 Wounds to an adjacent Enemy, ignoring Defense, Armor and Cover.']),
  greek('faded_mirror', 'Faded Mirror', ['Mirror'], ['+2 Sanity', 'Once per Adventure, Heal 2D6 Sanity.']),
  greek('serpentine_band', 'Serpentine Band', [], ['+1 Max Grit', 'Whenever a Clue is found, Recover a Grit.']),
  greek('golden_pendant', 'Golden Pendant', [], ['+1 Max Favor', '+2 Health']),
  knight('maidens_ribbon', "Maiden's Ribbon", [], ['+1 Agility', 'You are +2 Honor on any turn that the Hold Back the Darkness roll is failed.']),
  knight('golden_brooch', 'Golden Brooch', ['Icon'], ['Once per Adventure, Recover Grit and Honor up to your max.']),
  knight('laurel_wreath', 'Laurel Wreath', ['Icon'], ['+1 Max Grit', 'Once per Fight, add +2 Damage to one of your Hits.']),
  knight('cape_of_honor', 'Cape of Honor', ['Clothing', 'Shoulders'], ['+1 Honor', '+2 Sanity'], { slot: 'Shoulders' }),
  knight('the_ladys_blessing', "The Lady's Blessing", ['Blessing'], ['+1 Move', '+1 Corruption Resistance', 'Your Knightly Quests need 1 fewer Quest marker to complete (minimum 1).']),
  knight('holy_relic', 'Holy Relic', ['Holy', 'Relic'], ['You gain the Keyword Holy.', 'Once per Adventure, Heal 2D6 Wounds/Sanity (any mix).']),
];

const art = (id) => `/assets/images/heroCards/${id}.webp`;
const passive = (id, name, text, extra = {}) => ({ id, name, text, passive: true, image: art(id), ...extra });
const gift = (id, name, cost, text, extra = {}) => ({ id, name, cost, text, discard: true, image: art(id), ...extra });
const twice = (c) => [c, { ...c, id: c.id + '-2' }];
const ANY_TIME = 'Play at any time. ', MINE = 'Play during your Activation. ', START = 'Play at the start of a turn. ';

export const LEGEND_DECKS = {
  patron: { name: 'Patron: Greek Gods', one: 'Patron', cards: [
    passive('apollo', 'Apollo', 'You roll one extra die on all Skill tests, To Hit rolls and Defense rolls, then discard the lowest die just rolled. Gain 1 Favor whenever the die just discarded was a 4+. Also gain 1 Favor when you roll two or more 6+ on any roll you make.'),
    passive('poseidon', 'Poseidon', '+1 Move. Gain 1 Favor whenever you roll a natural 6+ for Move. Gain D3 Starting Side Bag Tokens for free at the start of each Adventure.', { mods: { Move: 1 } }),
    passive('hephaestus', 'Hephaestus', 'You may carry 2 extra weight. Gain 1 Favor whenever you draw a Scavenge card. All of your Items with 1 or more Upgrade Slots count as having 1 extra.'),
    passive('athena', 'Athena', '+1 Cunning and +1 Lore. Gain 1 Favor for each 6+ you roll on a To Hit roll or Skill test.', { mods: { Cunning: 1, Lore: 1 } }),
    passive('zeus', 'Zeus', '+3 Health. Gain 1 Favor whenever the Hold Back the Darkness roll is passed (not Depth Events). Whenever the Darkness marker crosses into a new Stage of the Depth Track, choose a different Patron and draw a card from their Gift of the Gods deck (it is not refilled after use).', { mods: { Health: 3 } }),
  ] },
  nemesis: { name: 'Divine Nemesis', one: 'Divine Nemesis', cards: [
    passive('circe', 'Circe', 'Any time a Depth Event 1 is triggered, instead of the normal result, all Heroes must pass a Luck 6+ test or be transformed into a Pig Hero. Then roll a D6 and trigger the Depth Event of the number rolled.'),
    passive('hermes', 'Hermes', '-1 Initiative and -1 Move (both to a minimum of 1).', { mods: { Initiative: -1, Move: -1 } }),
    passive('medusa', 'Medusa', 'All Myth Enemies are +1 Damage against you. Whenever you would gain a Status Effect marker, gain 2 of that marker instead (before using any Items or Abilities that prevent markers).'),
    passive('aphrodite', 'Aphrodite', 'At the start of each Adventure, roll a D6, until the end of the Adventure: 1 – Move the Darkness D3 spaces forward on the Depth Track. 2 – -1 Max Grit. 3 – -1 Max Favor. 4 – -2 Health. 5 – -2 Sanity. 6 – Add D3 Growing Dread cards to the stack.'),
    passive('ares', 'Ares', 'All Enemies are +1 Damage on their Attacks (or +2 on their To Hit rolls of 6+ while targeting you).'),
    passive('artemis', 'Artemis', 'Enemy To Hit rolls of 6+ do +3 Damage while targeting you.'),
    passive('hades', 'Hades', 'All Undead Enemies are +1 Combat. Whenever an Ambush Attack occurs, roll a D6. On 1 or 2, all Enemy Groups placed for it gain Keyword Undead.'),
    passive('dionysus', 'Dionysus', 'Side Bag Tokens used by you (or used on you) have no effect on the D6 roll of 1 or 2.'),
    passive('hera', 'Hera', 'Whenever the Hold Back the Darkness roll is failed, all Heroes take 2 Horror Hits. Myth Enemies are +1 Combat/Shot when targeting you. You are +1 Max Favor and +1 Max Grit (as a child of Zeus).', { mods: { 'Max Favor': 1, Grit: 1 } }),
  ] },
  giftapollo: { name: 'Gift of the Gods: Apollo', one: 'Gift of Apollo', cards: [
    gift('chariot-of-the-gods', 'Chariot of the Gods', 3, ANY_TIME + 'Roll a die (no Grit) for each space on the Depth Track between the Hero Party and the Darkness, not counting the spaces they are on. For each 5+, cancel a Darkness or Growing Dread card in play, or choose a Hero to Recover a Grit.'),
    gift('healing-spring', 'Healing Spring', 3, ANY_TIME + 'Roll 4 Peril Dice. Heal up to that much Wounds/Sanity (any mix) from any mix of Heroes on your Map Tile.'),
    gift('guided-hand', 'Guided Hand', undefined, 'When drawn, roll 3 dice and place them here. Once per turn, you may discard one of these dice to use its value in place of any single die you just rolled (one that Grit could be used on), or a single die just rolled by an Enemy model. When there are no dice left here, discard this Gift.', { stored: 3, discard: false }),
    ...twice(gift('burning-arrow', 'Burning Arrow', 2, MINE + 'Choose an Enemy in Line of Sight and roll 5 dice. For each 1, 2 or 3, it takes that many Wounds, ignoring Defense and Armor. If two or more of the dice rolled a 6+, it takes an extra 10 Wounds (Fire and Magik), ignoring Defense and Armor.')),
    gift('divination', 'Divination', 1, MINE + 'Choose one Deck and look at the top 3 cards. Discard 1 of them, then put the other 2 back on top in any order. If that Deck has no discard pile (such as Loot), do not shuffle it until after cards are next drawn from it.'),
  ] },
  giftathena: { name: 'Gift of the Gods: Athena', one: 'Gift of Athena', cards: [
    gift('enlightenment', 'Enlightenment', 2, 'While you have this Gift: once per turn, add +1 to a single die you just rolled (one that Grit could be used on). ' + ANY_TIME + 'Add or subtract 3 from any single die just rolled.'),
    gift('learned-wisdom', 'Learned Wisdom', 1, ANY_TIME + 'Force any number of dice just rolled for a Skill test to be Re-rolled. If this makes the test pass, that Hero gains +50 XP.'),
    gift('martial-form', 'Martial Form', 2, ANY_TIME + 'Until the end of the turn, you may Re-roll any number of your To Hit and Defense rolls.'),
    ...twice(gift('strike-true', 'Strike True', 1, ANY_TIME + 'Double the Damage roll just rolled for one of your Hits.')),
    gift('owl-companion', 'Owl Companion', 3, ANY_TIME + 'Take the Owl Companion Token (limit 1). At the start of each turn, place it on any Enemy to make them -1 Defense this turn, or on any Hero to Heal 1 Wound and 1 Sanity from them. Discard the Token at any time to cancel a Darkness or Growing Dread card.', { discard: false, stays: true }),
  ] },
  gifthephaestus: { name: 'Gift of the Gods: Hephaestus', one: 'Gift of Hephaestus', cards: [
    ...twice(gift('burning-blade', 'Burning Blade', 2, ANY_TIME + 'Your Combat Hits are +2 Damage until the end of the turn.')),
    gift('hammer-strike', 'Hammer Strike', 3, MINE + 'Choose an Enemy up to 3 spaces away. It takes 3 Hits using the D8 for Damage. All other models adjacent to it take 1 Hit using the D8 for Damage.'),
    gift('volcanic-eruption', 'Volcanic Eruption', 3, START + 'Place the Volcanic Eruption marker up to Range 6. It then Bounces D3 times like Dynamite. Any model in the space it lands takes 2D6 Wounds, in an adjacent space D6 Wounds, and within 2 spaces 1 Wound, all ignoring Defense.'),
    gift('iron-anvil', 'Iron Anvil', 2, ANY_TIME + 'Add Damage to one of your Hits equal to the weight you are currently carrying.'),
    gift('forged-in-olympus', 'Forged in Olympus', 4, ANY_TIME + 'Choose an Item with an open Upgrade Slot and no Divine Forge. Add a Divine Forge marker to it: a permanent Upgrade that takes 1 Slot and adds a Dark Stone icon. A Hand Weapon or Ranged Attack is +1 Damage (+2 against Myth). Any other Item is +2 Health instead. You may discard this card at the end of any turn for free.', { freeDrop: true }),
  ] },
  giftposeidon: { name: 'Gift of the Gods: Poseidon', one: 'Gift of Poseidon', cards: [
    gift('swift-winds', 'Swift Winds', 1, ANY_TIME + 'All Heroes are +2 Move this turn, and automatically pass Escape tests.'),
    gift('gift-earthquake', 'Earthquake', 2, START + 'Choose a Map Tile. Enemies on it may not move this turn. Heroes on it must pass an Escape 5+ test to move. Also roll a D6 for every Darkness and Growing Dread card in play. On a 1, discard that card.'),
    ...twice(gift('rising-tide', 'Rising Tide', 1, ANY_TIME + 'Add +1 to every die you just rolled for a Defense, Willpower, To Hit, Damage or Armor roll.')),
    gift('krakens-vengeance', "Kraken's Vengeance", 3, START + 'Move the Darkness up to 4 spaces forward on the Depth Track, ignoring the first Blood Spatter or Growing Dread space moved over. For each space moved, choose 1 Enemy on the board. Medium or smaller: it is removed from play (no XP). Large or bigger, or Legendary: it takes 3D6 Wounds, ignoring Endurance (no XP).'),
    gift('pull-of-the-sea', 'Pull of the Sea', 1, 'Play at the start of any Initiative level, before any model Activates at it. Roll a D8. Spend that many movement points at once, split between any number of models on the board, moving them and ignoring any Escape tests.'),
  ] },
  giftzeus: { name: 'Gift of the Gods: Zeus', one: 'Gift of Zeus', cards: [
    gift('word-of-command', 'Word of Command', 1, ANY_TIME + 'Until the end of the turn, ignore all card text on a Divine Nemesis card.'),
    gift('roaring-heavens', 'Roaring Heavens', 3, ANY_TIME + 'All Heroes may Recover a Grit. All Enemies are -1 To Hit until the end of the turn (natural rolls of 6+ may still trigger abilities).'),
    gift('charging-bull', 'Charging Bull', 2, ANY_TIME + 'Add a Peril Die to your Move, and you may move through other models and automatically pass Escape tests this turn. Any model moved through this way takes 1 Wound, ignoring Defense (once per model).'),
    ...twice(gift('thunderbolt', 'Thunderbolt', 2, MINE + 'Choose an Enemy to take 2D6 Wounds, ignoring Defense and Armor. Add an extra D6 Wounds for every extra Favor spent beyond the base cost.', { any: true })),
    gift('divine-wrath', 'Divine Wrath', 2, ANY_TIME + 'Choose a Map Tile. Every model on it takes D3 Wounds each, ignoring Defense.'),
  ] },
  heraldry: { name: 'Heraldry', one: 'Heraldry', cards: [
    passive('green-knight', 'Green Knight', 'Mists of Avalon – Use Honor to Heal 1 Wound or Sanity each from yourself or another Hero on your Map Tile. Oath of Nature – Use 2 Honor to remove a Status Effect marker from yourself or another Hero, or to Recover a KO’d Hero on your Map Tile. For a KO’d Hero, 1 of that Honor is locked here for the rest of the Adventure.'),
    passive('yellow-knight', 'Yellow Knight', 'Dueling – Use Honor to force an adjacent Enemy to Re-roll one of its To Hit rolls just rolled (against you or another Hero). Oath of the Blade – While you have a Blade equipped, you may Re-roll your Melee To Hit rolls of 1.'),
    passive('red-knight', 'Red Knight', 'Aggressive Stance – Use Honor to Re-roll individual To Hit and Damage rolls, using a D8. Oath of War – Whenever you kill an Enemy with a Combat Hit, you gain +1 Combat for that Attack.'),
    passive('purple-knight', 'Purple Knight', 'Merlin’s Magik – Discard 2 Dark Stone to cancel a Darkness or Growing Dread card on the D6 roll of 4+. Use 2 Honor to automatically succeed at this roll (even if already rolled and failed). Oath of the Sacred Stone – Whenever you collect a Dark Stone from a Loot or Scavenge card, you may Recover a Grit.'),
    passive('blue-knight', 'Blue Knight', 'Defensive Stance – Use Honor to Re-roll individual Defense, Armor and Cover rolls, using a D8. Oath of Protection – Your Chivalric Shield may be used on Heroes up to 2 spaces away instead of only adjacent.'),
    passive('queens-knight', "Queen's Knight", 'Dragon Bane – Once per turn, use 1 Honor to ignore an Enemy’s Tough, Armor and Endurance for one of your Melee Critical Hits. Oath of Devotion to the Queen – -1 Corruption Resistance and Spirit Armor 5+.', { mods: { 'Max Corruption': -1, 'Spirit Armor': '5+' } }),
    passive('orange-knight', 'Orange Knight', 'Crusading – You may move through other models and automatically pass Escape tests. Use 1 Honor when moving through a model to do 1 Wound to it, ignoring Defense (once per model, per turn). Oath of Piety – Your Combat Hits do +1 Damage to Undead and Demon Enemies.'),
    passive('grail-knight', 'Grail Knight', 'Sacred Quest – Once per turn, use 1 Honor to Re-roll a single die, using a D8 (one that Grit could be used on). Oath of Glory – You gain Keyword Holy. All of your Knightly Quests need +3 Quest markers, but give the Reward twice.', { keywords: ['Holy'] }),
  ] },
  // quest: how many markers it needs, `level` adds the Hero Level. pay: what the app can add for this Hero.
  quest: { name: 'Knightly Quests', one: 'Knightly Quest', cards: [
    passive('holy-quest', 'Holy Quest', 'While you have this Quest, you gain Keyword Holy, and Demon and Undead Enemies do 1 less Damage to you on their Attacks. Whenever you kill a Demon, Undead, Myth or Magik Enemy: Small or Medium – Heal 2 (any mix). Large – gain 1 Quest marker. XL or bigger, killed by the Hero Party – gain D6 Quest markers (no Grit).', { keywords: ['Holy'], quest: { need: 4, level: true, reward: 'Draw 1 Artifact, and all Holy Heroes gain +1 Sanity.', pay: { sanity: 1 } } }),
    passive('quest-to-new-lands', 'Quest to New Lands', 'Whenever you move through a Gate, gain 1 Quest marker (once per Gate). At the end of each Adventure, gain 1 Quest marker for every 5 cards in all Map Card discard piles.', { quest: { need: 5, level: true, reward: 'Draw 3 Loot cards and double the effect of each of them.' } }),
    passive('relic-quest', 'Relic Quest', 'Draw 2 Artifacts from a Random World and choose one of them to place here. Whenever you find a Clue in the World that matches this Artifact, gain 1 Quest marker. Whenever you draw a “Nothing Here” Scavenge card, gain 1 Quest marker.', { quest: { need: 8, reward: 'Gain this Artifact.' } }),
    passive('quest-for-redemption', 'Quest for Redemption', 'At the end of each successful Adventure in which no other Hero was KO’d (not including Revives), gain 1 Quest marker. Once per Adventure, when KO’d, gain 2 Quest markers. At the start of each turn while KO’d, roll a D6. On 4+, Recover (roll for Injury/Madness as normal).', { quest: { need: 5, reward: '+1 Corruption Resistance and +2 Sanity.', pay: { corruption: 1, sanity: 2 } } }),
    passive('quest-of-valor', 'Quest of Valor', 'Whenever you kill an Enemy, count 1 here (or 2 if Large or bigger). At the end of each Adventure, gain 1 Quest marker for every 5 counted, then clear the count.', { quest: { need: 4, reward: '+2 Health.', pay: { health: 2 }, count: 'Kills counted' } }),
    passive('crusade', 'Crusade', 'Choose an Enemy Keyword (Undead, Demon, etc). All Enemies with that Keyword are +2 Health, + your Hero Level Combat, and +5 XP. Whenever a Threat card is drawn, roll a D6. On 1 or 2, draw again until a card includes Enemies with that Keyword. At the end of any Fight with Enemies of that Keyword, gain 1 Quest marker.', { quest: { need: 4, level: true, reward: 'Every Hero gains +1 Health and +1 Sanity.', pay: { health: 1, sanity: 1 } } }),
  ] },
};
export const GIFT_DECKS = ['giftapollo', 'giftathena', 'gifthephaestus', 'giftposeidon', 'giftzeus'];

/** Divine Nemesis Fury: rolled on a D6 at Hero Levels 3 and 6, without Grit. */
export const NEMESIS_FURY = [
  { name: 'Vindictive Rage', text: 'All of your Gift of the Gods cards now cost 1 extra Favor.' },
  { name: 'Cold Seething', text: 'All Enemies are an extra +1 Damage against you on their Attacks.' },
  { name: 'Spite', text: 'You are now -1 Max Favor.' },
  { name: 'Relentless', text: 'Whenever a Clue is found, add a Growing Dread card to the stack.' },
  { name: 'Chaotic Influence', text: 'Any time you take one or more Corruption Hits, take 1 extra.' },
  { name: '“Your Friends Will Suffer”', text: 'Whenever you gain a Favor, all other Heroes take 1 Horror Hit.' },
];

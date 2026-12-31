// The Gambler's, Preacher's and other Heroes' own card decks. Texts and pictures are from the
// printed cards. A deck with no cards has not been scanned: players add theirs by name.
import { STRIKE_DECKS, TEAM_DECK } from './strikeTeam.js';
import { TEAM_DECKS, teamDeckOf } from './teamHeroes.js';
import { GIFT_DECKS, LEGEND_DECKS } from './legendHeroes.js';
const card = (name, cost, text, extra = {}) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-').replace('-s-', 's-'), name, cost, text, ...extra });
const withArt = (deck) => ({ ...deck, cards: deck.cards.map((c) => ({ ...c, image: `/assets/images/heroCards/${c.id}.jpg` })) });
const x = (xp, more) => ({ xp, ...more }), cast = (target, xp, danger) => ({ cast: target, xp, ...(danger ? { danger: true } : {}) });

// Spirit Magik: roll a die for each Magik spent, then assign up to `power` of them.
const spell = (name, target, power, text, extra = {}) => ({ ...card(name, undefined, text), cast: target, power, ...extra });
const FORM = 'You may transform back at the start of your Activation on any future turn, and you do so if KO’d or at the end of any Fight. While in an Animal Form: no other Spirit Magik, and no weapons, Items or Side Bag Tokens. Other Skills, stats and Abilities stay the same.';
const form = (name, target, power, xp, text) => spell(name, target, power, text + ' ' + FORM, { xp, first: true, also: `/assets/images/heroCards/animal-${name.split(' ')[0].toLowerCase()}.jpg` });

export const HERO_DECKS = {
  ...LEGEND_DECKS,
  ...STRIKE_DECKS,
  ...TEAM_DECKS,
  tricks: withArt({ name: 'Gambling Tricks', one: 'Gambling Trick', cards: [
    card("Fortune's Favor", 1, 'Starting Trick. Spend 1 Fortune to reroll a just-rolled die, even if rerolled before. May also force any single die on a Chart roll to be Re-rolled, except a Hero’s level-up chart or another Hero’s Chart roll against their wishes.', { starting: true }),
    card('Ace in the Hole', 1, 'If empty spend 1 Fortune to store a rolled 6 and reroll that die. If occupied spend 1 Fortune and pass Luck 5+ to replace a just-rolled die with the stored 6, removing it.', x(10)),
    card('Tip the Scales', 1, 'Spend 1 Fortune on one just-rolled die. Each Luck 5+ adds or subtracts 1, within the die’s natural range. Cannot target dice excluded from Grit.', x(10)),
    card('Double Down', 1, 'Once per Fight spend 1 Fortune before rolling Damage for a Hit. Double the roll before modifiers. If this would not kill the target, deal no Damage.', { scope: 'fight' }),
    card('Counting Cards', 1, 'After a draw from any deck spend 1 Fortune and pass Cunning 6+ to store that card face down and draw a replacement. Return the previously stored card D3 cards down in its original deck.', x(15)),
    card('Stack the Deck', 1, 'Spend 1 Fortune on a deck with a discard pile. Pass Cunning 6+ to inspect the top three, discard one and return the others in either order.', x(10)),
    card('Bluff', 1, 'Before an Enemy rolls its Attack against you, spend 1 Fortune. Luck 6+ cancels it. Failure gives each Hit against you +1 Damage.', x(20)),
    card('Cheat', 2, 'Spend 2 Fortune and take 1 Corruption Hit. Select any number of just-rolled dice eligible for Grit. Each Cunning 6+ lets you set one selected die to any face as if rolled.', x(25, { corruption: true })),
  ] }),
  blessing: withArt({ name: 'Blessings', one: 'Blessing Sermon', cards: [
    card('Faith Healing', 1, 'Starting Sermon. Heal 1 Wound per Faith spent from yourself or an adjacent Hero. At level 5 heal 2 per Faith.', { starting: true, any: true, ...cast(5, 10) }),
    card('Holy Speed', 2, 'Range 8. Give one Hero +3 Initiative this turn. +4 at level 4, +5 at level 8.', cast(7, 15)),
    card('Shield of Light', 1, 'Give any Hero Armor 5+ and Spirit Armor 5+ this turn. Both 4+ at level 5. Limit 1 Shield per Hero.', cast(9, 20)),
    card('Intervention', 2, 'Cancel Darkness or spend an extra Faith to cancel Growing Dread instead.', { any: true, ...cast(10, 50, true) }),
    card('Cure', 1, 'Range 6. One Hero may remove Poison and heal 2 Sanity. Heal 3, 4 or 5 Sanity at levels 3, 5 or 9 respectively.', cast(9, 20)),
    card('Revitalize', 2, 'Range 8. Heal Wounds split among Heroes in range including yourself. Count each number reached starting at 6, so 10 heals 5.', cast(6, 10, true)),
    // The 8 promo Sermons, scanned 29 December 2026.
    card('Holy Vision', 1, 'Use when you draw a card. Draw 2 instead and choose which one to use, then put the other back on top of its deck. Doubles on the Casting roll give you as many Corruption Hits as the number rolled, instead of 1.', { ...cast(10, 10, true), doubled: true }),
    card('Consecrate', 2, 'Use only during a Fight. Every Hero on your Map Tile Heals D3 Wounds/Sanity (any mix), or 3 if they are Holy. Holy Heroes there are also +1 Damage against Demon Enemies until the end of the turn.', cast(9)),
    card('Fortitude', 1, 'Use when any Hero, including you, has just taken Wounds or Sanity Damage. Roll a D6 for each: every 6+ cancels one, even if it would have KO’d them. 5+ at level 3. Limit 1 Shield per Hero.', { ...cast(6, 5), per: 'damage prevented' }),
    card('Guide', 1, 'A missed To Hit roll just made by a Hero on your Map Tile, including you, becomes a Hit. If you cast with a 10 or more, you may pay 1 extra Faith to turn a Hit just rolled into a Critical Hit instead.', { any: true, ...cast(8, 5) }),
  ] }),
  judgement: withArt({ name: 'Judgements', one: 'Judgement Sermon', cards: [
    card('Cleansing Fire', 2, 'Range 8. Only if you did not move. Place up to level +1 Hellfire markers in one continuous adjacent chain, one per space. Each deals 1 Hit for 2D6 Damage to anything there.', cast(10, 30, true)),
    card('Righteous Fury', 1, 'One Hero including yourself adds 1 Damage to all Hits this turn. +2 at level 4, +3 at level 9.', cast(8, 25, true)),
    card('Smite', 2, 'Range 12. One model takes D6 Wounds without Defense. D8 at level 3, D8+1 at level 5, D8+2 at level 9.', cast(9, 10, true)),
    card('Shockwave', 2, 'Only if you did not move. Each Enemy within 2 spaces takes 1 Hit. Level 2 gives 2 Hits. At level 4 affect the entire tile. At levels 6 and 8 add 1 and 2 Damage respectively.', cast(9, 25, true)),
    card('Weaken', 1, 'Range 6. One Enemy gets -2 Defense until turn end, only -1 if immune to Critical Hits. Choose 2 at level 3, -3 Defense at level 6, choose 3 at level 9.', cast(7, 20)),
    card('Exorcism', 1, 'Free Attack, Range 5. One Demon, Possessed or Myth Enemy takes Wounds without Defense. Count each number reached starting at 5, so 9 does 5 Wounds.', cast(5, undefined, true)),
    card('Voice of Command', 2, 'Use at the start of the Activation of an Enemy on your Map Tile. Matching the number needed makes it lose that Activation. Beating it lets you move it and Attack with it as you like, after the rest of its Enemy Group.', { ...cast(5, 25, true), first: true, sizes: [['Small', 5], ['Medium', 7], ['Large', 10], ['XL and up', 12]] }),
    card('Wrath', 1, 'One Hero on the same or adjacent Map Tile, including you, is +2 Combat on their next Activation, but needs 1 higher To Hit. +3 Combat at level 3, and normal To Hit at level 7. Limit 1 Frenzy per Hero.', { ...cast(7, 10, true), first: 'fight' }),
    card('Ruin', 2, 'Use when an Enemy on your Map Tile has just been wounded. It takes 1 Hit that does Wounds equal to its Defense, ignoring Defense. Ignores Armor at level 2 and Endurance at level 4. Double its Defense at level 6.', { ...cast(9, undefined, true) }),
  ] }),
  battle: withArt({ name: 'Battle Spells', one: 'Battle Spell', cards: [
    spell("Warrior's Speed", 5, 1, 'Select a Hero on the same or adjacent Map Tile (including yourself). Until the end of the turn, that Hero gains +1 Initiative, +3 Move, and adds +1 to all Escape tests that they make.'),
    spell('Lightning Field', 7, 2, 'Use only during a Fight. Roll a D6 for every adjacent Enemy. On the roll of 5+, it takes 1 Wound, ignoring Defense.'),
    spell('Tribal Wrath', 9, 2, 'Use only during a Fight. You, and every Hero adjacent to you, are +1 Damage on all Attacks until the end of the turn.', { xp: 5, per: 'Hero affected, including you' }),
    spell('Call Down the Storm', 13, 3, 'Use only during a Fight. At the start of each turn, roll a D8. Every Enemy with Initiative less than the roll has their Move reduced to half this turn (rounding up), and on the D6 roll of 5+, it is struck by lightning, taking a Hit that does D6+2 Damage. At the start of each turn, the Storm ends unless the caster spends 2 Magik or 1 Dark Stone. Cancel any other Weather or Storm in play.', { xp: 20 }),
    spell('Spirit War', '*', 4, 'Select an Enemy model within 3 spaces as the target. For each casting roll of 5+ assigned to this Spell, place a Sanity marker on that model (Ancient or Magik Enemies are only affected on rolls of 6+). For each 1 or 2 rolled on any of the casting dice, you take 1 Sanity Damage, ignoring Willpower. An Enemy model is -1 Defense for each Sanity marker on it (or for each 2 if Large Size, or each 3 if Extra Large Size or bigger).', { each: 5, xp: 5, per: 'Sanity marker placed' }),
    spell('Charged Hatchet', '*', 4, 'For each casting roll of 5+ assigned to this Spell, add +1 Damage to one of your Combat Hits this turn.', { each: 5 }),
  ] }),
  protection: withArt({ name: 'Protection Spells', one: 'Protection Spell', cards: [
    spell('Ancestral Shield', 5, 1, "Select a Hero on the same or adjacent Map Tile (including yourself). That Hero has an Ancestral Shield that will absorb a total amount of Wounds equal to 2 + the caster's Hero Level. These Wounds are placed on the Shield instead of the Hero (after Defense/Armor). When it can hold no more Wounds, it is destroyed. At the start of each turn, it is discarded unless the caster spends 1 Magik. Limit 1 Ancestral Shield at a time.", { xp: 5, per: 'Wound placed on the Shield' }),
    spell('Astral Projection', 13, 3, "Successfully casting this Spell replaces the caster's next Activation. Choose the Darkness Deck, any Threat Deck, any Encounter Deck, or the Growing Dread Stack. Look at the top 2 cards. You may choose one of those cards and make a Spirit 6+ test. If successful, discard that card. Then put the card(s) back in any order.", { xp: 25 }),
    spell('Runic Circle', 11, 3, 'Place the Runic Circle (3x3 spaces) anywhere on the board so that it is completely within 8 spaces of you. Any Hero in a space of it may Re-roll 1 Defense roll per turn and Heals 2 Wounds at the end of each turn (unless KO’d). At the start of each turn, it is discarded unless the caster spends 2 Magik or 1 Dark Stone. Limit 1 Runic Circle in play at a time.', { xp: 25, first: true }),
    spell('Spirit Binding', 8, 2, 'Choose any Demon, Void, or Ghost Enemy on the same or adjacent Map Tile. That model is -1 Defense until the end of the turn, and if it tries to Move, make a Strength 5+ test (or Strength 6+ if Large Size or bigger). If successful, that model may not move this turn.', { xp: 10 }),
    spell('Inner Fire', '*', 4, 'Choose any Hero on the same or adjacent Map Tile (including yourself). For each casting roll of 4+ assigned to this Spell, Heal 1 Sanity Damage (gain 5 XP per Sanity Damage Healed from another Hero, as normal). If at least one 6+ is assigned to this Spell, you may also remove 1 Corruption Point from the target.', { each: 4, xp: 10, per: 'Corruption Point removed' }),
    spell('Shadow Vision', 15, 4, 'Cast this Spell when a Growing Dread card would be added to the stack (or played). If successfully cast, cancel that Growing Dread card.', { xp: 20 }),
  ] }),
  shapeshifting: withArt({ name: 'Shapeshifting Spells', one: 'Shapeshifting Spell', cards: [
    form('Bear Form', 11, 2, 30, '+2 Strength, +1 Combat, Armor 5+. Use 1 Grit to add D3 + your Hero Level Damage to one of your Combat Hits. When you kill an Enemy, Recover a Grit on the D6 roll of 5 or 6.'),
    form('Wolf Form', 9, 2, 20, '+2 Cunning, +2 Initiative, +2 Move. Once per turn, use 1 Grit to howl, causing all adjacent Enemies to be -1 Defense until the end of the turn. You are +1 Combat for each adjacent Hero, or +1 Damage on your Combat Hits if there are no adjacent Heroes.'),
    form('Mouse Form', 6, 1, 20, '+3 Initiative, +2 Agility, Defense 3+, -1 Combat. You automatically pass Escape tests, may move through other models, and may even occupy the same space as another model. An Enemy model in your space will only Hit you on To Hit rolls of 6+. Use 1 Grit when transforming back with another model in your space to make a Growth Attack: that model is moved to an adjacent space and takes D6 Wounds, ignoring Defense (if Large Size or bigger, you are moved instead, but it still takes the Wounds).'),
    spell('Buffalo Charge', '*', 3, "Use this Spell at the start of your Activation, and only during a Fight. It replaces the caster's Move this turn. For each casting roll of 5+ assigned to this Spell, immediately move up to 2 spaces (ignoring Escape tests and may move through other models). Any model moved through takes 1 Hit that does D6 + your Hero Level Damage. No model may be moved through more than once.", { each: 5, xp: 10 }),
    spell('Cougar Strike', 6, 1, 'Use this Spell only during your Activation. Immediately do a number of basic Hits (no modifiers to Damage, etc) equal to your Hero Level, to one adjacent model.', { xp: 10 }),
    spell('Eagle Flight', 10, 2, "Use this Spell only during your Activation. It replaces the caster's Move this turn. Immediately move up to 2D6 spaces, ignoring Escape tests and moving through other models and obstacles (such as Pits or Cover Terrain).", { xp: 5 }),
  ] }),
  fire: withArt({ name: 'Fire Magik', one: 'Fire Spell', cards: [
    card('Burning Storm', 3, 'Use as a Ranged Attack. Range 8. Choose a space in Range and Line of Sight. Every model in it and adjacent to it takes Hits equal to your Hero Level, at +1 Damage (Heroes take 2 Wounds per Hit, Enemies D6+1). May only be successfully cast once per Adventure.', cast(11, 25, true)),
    card('Dragon Fire', 3, 'Use as a Ranged Attack. Place the Flame Template. Every model it touches takes 1 Hit that does D8 Damage, ignoring Armor and Cover. Any Corpse Tokens touched are destroyed on the D6 roll of 3+ each. D8+1 Damage at level 3, 2 Hits at level 5.', { id: 'fire-dragon-fire', ...cast(6) }),
    card('Fire Ball', 2, 'Use as a Ranged Attack. Range 8. Choose a space in Range and Line of Sight and roll once To Hit. If missed, it Bounces D3 times like a Bomb. Any model in the final space takes D6 Wounds and every model adjacent to it D3 Wounds, ignoring Defense. Corpse Tokens in those spaces are destroyed.', cast(9)),
    card('Detonate', 1, 'Range 10. Choose an Enemy model. When it is killed, it explodes as though a Bomb had gone off in its space (Extra Large or bigger: every model adjacent to its base).', { ...cast(10, 15), first: 'fight' }),
    card('Frenzy', 2, 'Target all Heroes on your Map Tile, including you, or one Enemy Group on the board. Until the end of their next Activation they are +2 Combat, but -1 on their To Hit rolls. An Enemy Group is also -1 Defense.', { ...cast(8, 20, true), first: true }),
    card('Melt', 1, 'Range 5. One model takes Wounds equal to its own Defense, ignoring Defense and Armor. If it has Armor, it takes 3 more. No XP for models wounded or killed with this.', cast(11, 25, true)),
    card('Disintegrate', 2, 'Range 5. One model in Line of Sight takes Peril Die Damage, ignoring Defense. May target a Corpse Token instead with a Casting Value of 7+, to destroy it.', cast(10, undefined, true)),
    card('Ignite', 1, 'One of your Equipped Hand Weapons bursts into flames. Until the end of the turn your Combat Hits with it are +1 Damage (+2 against Undead) and have the Keyword Fire.', cast(9, 5)),
  ] }),
  wind: withArt({ name: 'Wind Magik', one: 'Wind Spell', cards: [
    card('Typhoon', 3, 'Weather. Until the end of the turn, all non-Myth Enemies on your Map Tile are -2 Move and -1 on all of their To Hit rolls. At the start of each following turn, you may spend 2 Mana to keep it going instead of casting it again.', { ...cast(11, 30, true), first: true }),
    card('Thunder', 3, 'Cancel a Darkness card just played. At level 3, you may cancel a Darkness just played or a Growing Dread in the stack. At level 5, it only costs 2 Mana.', { id: 'thunder', ...cast(10, 20, true) }),
    card('Lightning Strike', 2, 'Weather. As a Ranged Attack, Range 10. One model in Line of Sight takes 3 Hits that do D8 Damage each, and every model adjacent to it 1 Hit that does D8 Damage. Ignores Armor. D8+3 Damage at level 5.', cast(10, undefined, true)),
    card('Heavenly Flight', 2, 'You fly until the end of the turn: +1 Move, and you may move through other models. Enemies that cannot move through other models are -1 To Hit against you, and you pass Escape tests from them. At the start of each following turn, you may spend 2 Mana to keep it going.', cast(9)),
    card('Winds of Wisdom', 2, 'One Hero, including yourself, gains 2 extra dice on a Skill test just rolled.', cast(9, 10)),
    card('Shifting Form', 3, 'Until the end of the turn, every Hit you take does 1 less Wound than normal. At level 3, 1 less Sanity Damage on Horror Hits as well. At level 5, it only costs 2 Mana. At level 7, you may pay double to also be +1 on your Defense rolls.', cast(7, 5, true)),
    card('Roaring Wind', 2, 'Weather. Choose a Map Tile within 8 spaces. Every model on it takes a Bleeding marker on the D6 roll of 4+ each.', { ...cast(7, 10, true), first: true }),
    card('Divine Focus', 1, 'Until the end of the turn, you are +1 on all of your To Hit rolls.', cast(10, undefined, true)),
  ] }),
  water: withArt({ name: 'Water Magik', one: 'Water Spell', cards: [
    card('Drown', 2, 'Range 4. One model in Line of Sight loses its next Activation (unless Large or bigger) and takes D6 Damage, ignoring Defense, Armor, and Cover. May only be successfully cast once per Fight.', cast(11, undefined, true)),
    card('Cleanse', 1, 'Every Hero on your Map Tile may roll a D6 for each Status Effect marker they have. On 5+, remove it. Once per Adventure, you may cast this at 10+ instead to roll for each Corruption Point in place of the markers.', { ...cast(6, 5), per: 'marker or Corruption Point removed' }),
    card('Flowing River', 2, 'Use in place of your normal Move. Immediately move up to D6+3 spaces in one general direction: each space must be one of the three in front of you. Ignores Escape tests.', cast(7)),
    card('Tsunami', 3, 'Use as a Ranged Attack. Choose a direction: a wave 3 spaces wide and a Peril Die of spaces long. Every model in it takes 2 Hits and, unless Large or bigger, is moved 2 spaces away in that direction. At level 5, 3 Hits and 3 spaces.', cast(10, 15, true)),
    card('Water Burst', 2, 'Use when you take 1 or more Hits, before Defense rolls. You gain a Cover 2+ save against each of them, then move your Hero to any other empty space on the same Map Tile. Until the end of the turn, you are -1 on all of your To Hit rolls.', cast(8, 10)),
    card('Water Shield', 2, 'Shield. One Hero, including yourself, has Cover 4+ against all Attacks until the end of the turn, or until they make an Attack. At level 3, also removes their Burning markers. At level 5, they also pass all Escape tests. Limit 1 Shield at a time.', { ...cast(8, 15), first: true }),
    card('Water Spirits', 2, 'Range 6. Choose a Medium Size or smaller Enemy with a starting Health of 12 or less. It is removed from the board, and no XP is gained for killing it. Double any Corruption Hits from casting this.', cast(11, 25, true)),
    card('Reflection', 1, 'Cancel one Hit you just took. If an Enemy caused it, roll a D6: on 5+ it takes that Hit instead, with the same Damage, ignoring Defense. Casting 9+ at level 2, 8+ at level 5, 7+ at level 8. The Enemy takes the Hit on 4+ at level 3, and always at level 6.', cast(10, 10)),
  ] }),
  earth: withArt({ name: 'Earth Magik', one: 'Earth Spell', cards: [
    card('Lotus Blossom', 1, 'One Hero, including yourself, immediately Heals D3 Wounds or D3 Sanity Damage.', cast(8, undefined, true)),
    card('Resist', 1, 'Every Hero on your Map Tile may remove one Status Effect marker (Poison, Bleeding and so on). The Casting Value is 10+ at level 3 and 9+ at level 6.', { ...cast(11, 5, true), per: 'marker removed' }),
    card('Wooden Blade', 2, 'Creates a Wooden Blade (Hand Weapon, one hand) for you until the start of the next turn: +1 Combat, and you are increased to Melee To Hit 4+. At the start of each following turn, you may spend 2 Mana to keep it going.', cast(8, undefined, true)),
    card('Tangling Vines', 3, 'One model within 8 spaces may not move on its next Activation and takes 2 Hits. At the start of each further Activation it rolls a D6: on 5+ it breaks free, otherwise it takes 2 Hits and may not move. Large breaks free on 4+, Extra Large on 3+, bigger ones always. Limit 1 in play.', { ...cast(9, 25), first: true }),
    card('Earthquake', 2, 'Choose your Map Tile or an adjacent one. Every model on it takes 2 Hits. +1 Damage at level 3, 3 Hits at level 5.', { ...cast(10, 20), first: true }),
    card('Stone Shield', 2, 'Shield. One Hero, including yourself, has Cover 5+ against all Attacks until the end of the turn, or until they move. Cover 4+ at level 3. At level 5, all Enemies adjacent to them also take 1 Hit when cast. Limit 1 Shield at a time.', { ...cast(7, 20), first: true }),
    card('Regrowth', 2, 'One Hero, including yourself, Heals D3+2 Wounds, or chooses an Injury or Mutation and removes it on the D6 roll of 5 or 6. Only 1 Injury or Mutation may be removed like this per Adventure, for the whole Hero Party.', { ...cast(10, 15, true), first: true }),
    card('Fists of Stone', 2, 'Cast at any time except during an Attack. One Hero within 5 spaces, including yourself, gains +1 Combat for each open hand until the end of the turn. Any time they roll a 1 To Hit this turn, they also take a Corruption Hit.', { ...cast(9, 10), first: true }),
  ] }),
  warrior: withArt({ name: 'Warrior Battle Tactics', one: 'Warrior Battle Tactic', cards: [
    card('Lunging Thrust', 3, 'Strike. Immediately move up to 2 spaces, ignoring Escape tests, then do a single free Combat Hit to an adjacent Enemy that was not adjacent to you before this move. No Fury from this free Hit.'),
    card('Furious Slash', 4, 'Strike. Gain +2 Combat for one Attack. No Fury from these extra Combat dice.'),
    card('Shoulder to Shoulder', 4, 'Formation. You and each adjacent Hero are +1 on Defense rolls until the end of the turn. A natural 1 does not gain the +1.'),
    card('Collecting Heads', 2, 'Honor. Use when you kill an Enemy to collect its head (keep count). At the end of the Adventure, gain 10 XP and $25 for each Head.', { multi: 1 }),
    card('Challenge', 2, 'Honor. Use at the start of a turn. The Enemy model with the highest remaining Health is Challenged. Until the end of the Fight it always targets you first, and you both do +2 Damage against one another. If you kill it, gain 20 extra XP (40 if Large or bigger) and Recover 1 Grit.', { scope: 'fight' }),
    card('Parry', 1, 'Defense. Use when one or more adjacent Enemies roll a 1 To Hit against you. For each 1, cancel one other successful Hit. If no Hits are left, each remaining 1 does the Damage of that Enemy’s Hit +2 to an Enemy adjacent to you. Multiple times per turn, but once per Enemy Group’s Activation.', { multi: 1 }),
    card('Stalwart Advance', 2, 'Strike. Use when you kill an adjacent Enemy: move into the space it had, ignoring Escape tests, and gain +1 Combat for your current Attack. You may assign your remaining Hits from there. Multiple times per turn.', { multi: 1 }),
    card('Sweeping Slice', 4, 'Strike. Choose a direction. Each model in the 3 spaces adjacent to you there takes 1 Combat Hit at +1 Damage. No Fury from these. At level 3, 2 Hits each. At level 5, +2 Damage. At level 7, 3 Hits each.'),
    card('Stand Your Ground', 5, 'Healing. Heal 1 Wound/Sanity (any mix) for each Enemy adjacent to you, or 2 for each Large or bigger. At level 3, if you Heal 4 or more, you are +1 Combat on your next Activation. At level 7, Heal 2 each, or 3 for Large or bigger.'),
    card('Spearhead', 3, 'Formation. Only while you are more spaces from the Entry Door of your Map Tile than every other Hero on it. Add Damage to one of your Combat Hits equal to the number of other Heroes on the Map Tile (max +5).'),
  ] }),
  daimyo: withArt({ name: 'Daimyo Battle Tactics', one: 'Daimyo Battle Tactic', cards: [
    card('Order to Charge', 3, 'Command. An Ally model within 8 spaces that just completed its Activation may immediately Activate again. Ally models only.'),
    card('Commanding Presence', 2, 'Command. Every Ally model on your Map Tile immediately Heals 2 Wounds and 2 Sanity.'),
    card('Execution', 5, 'Strike. Choose an adjacent Enemy and roll a single die for Melee or Ranged To Hit. If successful, it takes D6 Wounds, ignoring Defense and Armor. If it is not killed, it is +2 Combat/Shots on its next Activation. Peril Die Damage at level 3, two Peril Dice at level 6.'),
    card('Rally to Me!', 1, 'Healing. Immediately Heal 1 Wound or 1 Sanity from every Hero and Ally on your Map Tile. Gain XP for this as normal.', { id: 'rally-to-me' }),
    card('Reinforcements', 5, 'Command. Use once per Adventure, at the start of a turn. Place up to D3 new Armored Ashigaru Allies in empty spaces adjacent to you (limit 3 on the board at once). They Activate normally this turn.', { scope: 'adventure' }),
    card('Warlord Slash', 3, 'Strike. Use at the end of your Move. Roll an extra 1 Combat Attack against each Enemy adjacent to you. These may use your Hand Weapon bonuses, but never more than Combat 1. No Fury from these.'),
    card('Overwhelm', 4, 'Formation. Add +2 Damage to one of your Hits for each other Hero and Ally model adjacent to the target. At level 3, that Hit ignores Defense if at least +4 Damage. At level 5, +3 Damage for each.'),
    card('Order to Stand Firm', 2, 'Command. Every Ally model on your Map Tile that has Combat 1 or higher and did not move this turn gains +2 Combat until the end of the turn.'),
  ] }),
  clan: withArt({ name: 'Ninja Clans', one: 'Ninja Clan', cards: [
    card('Sobara Masters', 0, '+1 Lore. Once per Adventure, add +1 Damage to all of your Hits until the end of the turn (or +2 if equipped with a two-handed Hand Weapon).', { scope: 'adventure', mods: { Lore: 1 } }),
    card('Lotus Clan', 0, '+1 Spirit. Once per Adventure, Heal 2 Wounds/Sanity (any mix) from each Hero on your Map Tile, including yourself.', { scope: 'adventure', mods: { Spirit: 1 } }),
    card('Okasa Brotherhood', 0, '+1 Strength. Free Attack (Once per Adventure): every Enemy on your Map Tile immediately takes 1 Hit that does D6 Damage.', { scope: 'adventure', mods: { Strength: 1 } }),
    card('The Hidden Dragon', 0, '+1 Luck. Once per Adventure, Recover Grit up to your Max Grit.', { scope: 'adventure', mods: { Luck: 1 } }),
  ] }),
  blast: withArt({ name: 'Elemental Blast', one: 'Elemental Blast', cards: [
    card('Elemental Blast', 2, 'Free Starting Upgrade. Use 2 Mana to fire this as your Ranged Attack: Range 8, Shots 1. It counts as a Spell of your Magik Focus Element, but needs no Casting Roll. Each Hit rolled counts as D3 Hits on the target (a Critical Hit as D3 Critical Hits).', { starting: true }),
  ] }),
  wanderer: withArt({ name: 'Wanderer Battle Tactics', one: 'Wanderer Battle Tactic', cards: [
    card('Meditation', 0, 'Healing. Spend Fury up to your Hero Level. Use only at the start of a turn (before any other abilities). You are reduced to Initiative 1 this turn. For each Fury spent, Heal 2 Health/Sanity (any mix). At Level 2, only reduced to Initiative 2. At Level 4, if at least 3 Fury are spent, also Recover 1 Grit. At Level 6, only reduced by -2 Initiative instead.', { any: true, upToLevel: true }),
    card('Sword Block', 2, 'Defense. Roll a D3 + your Hero Level and prevent up to that much Damage that you, or an adjacent model, are about to take from a single Hit. May be used at any time, but only while you have a Blade Hand Weapon equipped. At Level 3, D6 + Hero Level instead. At Level 5, if an Enemy caused the Hit, it also takes 1 Combat Hit from you.'),
    card('Thunder Smash', 4, 'Strike. Every Enemy model within D3 spaces of you immediately takes 1 Wound, ignoring Defense. At Level 3, within D6 spaces. At Level 6, does 2 Wounds.'),
    card('Weeping Blade', 3, 'Strike. Add +D6 Damage to one of your Critical Hits while using a Blade Hand Weapon. At Level 3, may be used on a To Hit roll of 6+, even if the target is Immune to Critical Hits. At Level 6, adds + Peril Die Damage.'),
    card('Blowing Reeds', 5, 'Move. Immediately move to any empty space adjacent to another Hero on the same Map Tile. This replaces your normal Move for the turn. At Level 2, adjacent to any other model. At Level 4, on the same or adjacent Map Tile. At Level 6, you may swap places with the other model (Large Size or smaller) instead.'),
    card('Flowing Water', 3, 'Move. Move up to 2 spaces in any direction. You may move through other models and automatically pass all Escape tests for this movement. May be used at any time during your Activation, even in the middle of an Attack. At Level 3, may be used multiple times per turn. At Level 5, move up to 3 spaces.', { multi: 3 }),
    card('Rejuvenate', 2, 'Healing. Spend 2 Fury to remove a Status Effect marker (Poison, Burning, etc), or spend 4 Fury to remove 1 Corruption Point. May be used at any time, and multiple times per turn.', { any: true, multi: 1 }),
    card('Lightning Slice', 6, 'Strike. Choose an adjacent space. Every model in that space or the 2 spaces in a line directly behind it each take D3+1 Wounds, ignoring Defense. At Level 3, 5 spaces in a line. At Level 5, does Peril Die Damage. At Level 7, ignores Armor and Endurance.'),
    card('Dragon Fire', 5, 'Strike. Until the end of the turn, place 1 Burning Marker on any Enemy that you do one or more Combat Hits to (these do not generate Fury). At Level 3, also gives you +1 Combat until the end of the turn. At Level 6, adds 2 Burning Markers instead.'),
    card('Battle Cry', 6, 'Honor. During their next Activation, all Heroes gain +1 Shot with a Gun or +1 Combat (they choose). May be used at any time, but only once per Fight. At Level 5, also adds +1 Damage to all Heroes’ Attacks during their next Activation.', { scope: 'fight' }),
    card('Dancing Dragon', 0, 'Strike. Spend Fury up to your Hero Level. Target an Enemy model up to 2 spaces away, and move to share their space, placing one of the spent Fury Tokens on that Enemy. Then make an Agility 5+ test. If passed, repeat this process. You may not target the same Enemy more than once. When there are no targets remaining, no more spent Fury to place, or if the test is failed, move to an empty space adjacent to the final target. Each Enemy with a Fury Token takes Wounds equal to the total number of Fury Tokens placed, ignoring Defense. Then remove all Fury Tokens from Enemies.', { any: true, upToLevel: true }),
    card('Whirlwind Strike', 5, 'Strike. Every adjacent Enemy model immediately takes 1 Hit that does Damage equal to a Peril Die + your Hero Level.'),
  ] }),
};
const SPIRIT = ['battle', 'protection', 'shapeshifting'], ELEMENTS = ['fire', 'wind', 'water', 'earth'], TACTICS = ['warrior', 'wanderer', 'daimyo'], SERMONS = ['blessing', 'judgement'];
const start = (from, draw = 2, keep = 1) => ({ from, draw, keep });

// A Greek Champion has 1 Gift slot, from the Patron. Upgrades add a second Patron with its own slot, and a slot from either Patron.
function giftSlots(has, held) {
  const gods = held.filter((e) => e.deck === 'patron').map((e) => 'gift' + e.id), why = 'Gift slot. It refills at the start of a turn.';
  return [has('Champion of Olympus') && { key: 'patron:2', from: ['patron'], draw: 1, keep: 1, why: 'Champion of Olympus' },
    gods[0] && { key: 'gift:0', from: [gods[0]], draw: 1, keep: 1, why }, gods[1] && { key: 'gift:1', from: [gods[1]], draw: 1, keep: 1, why },
    gods[0] && has('Vested Interest') && { key: 'gift:extra', from: gods, draw: 1, keep: 1, why }].filter(Boolean);
}
// Every Adventure a Viking, a Conquistador or a Strike Team Hero adds 1 card to the pool. adventureEffects.js counts them (teamDue) and rolls the deck (teamFrom).
const teamDecks = (hero) => (teamDeckOf(hero) ? [teamDeckOf(hero)] : null) || ['team', TEAM_DECK[hero?.selectedFaction?.name]].filter(Boolean);
const strike = { title: 'Team Ability cards', decks: Object.keys(STRIKE_DECKS), fixed: [], start: [], extra: 1,
  slots: (has, held, hero) => (hero.teamDue > 0 ? [{ key: 'team', from: has('Pride') || !hero.teamFrom ? teamDecks(hero) : [hero.teamFrom], draw: 1, keep: held.filter((e) => e.from === 'team').length + hero.teamDue, why: 'Start of the Adventure' }] : []) };
const viking = { ...strike, decks: ['teamviking'] }, conquistador = { ...strike, decks: ['teamconquistador'] };
/** What each class starts with. `fixed` cards are always theirs: [deck, name]. */
export const DECK_CLASSES = {
  gambler: { title: 'Gambling Tricks', decks: ['tricks'], fixed: [['tricks', "Fortune's Favor"]], start: [start(['tricks'])] },
  preacher: { title: 'Sermons', decks: SERMONS, fixed: [['blessing', 'Faith Healing']], start: [start(['blessing']), start(['judgement'])], roll: 'after' },
  darkstoneshaman: { title: 'Spirit Magik', decks: SPIRIT, fixed: [], start: [start(SPIRIT)], roll: 'spirit' },
  sorcerer: { title: 'Elemental Magik', decks: ELEMENTS, fixed: [['blast', 'Elemental Blast']], start: [start(ELEMENTS), start(ELEMENTS)], roll: 'before' },
  samuraiwarrior: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(['warrior'], 3, 2)] },
  wanderingsamurai: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(['wanderer'], 3, 2)] },
  assassin: { title: 'Ninja Clan', decks: ['clan'], fixed: [], start: [start(['clan'], 4, 1)] },
  daimyo: { title: 'Battle Tactics', decks: TACTICS, fixed: [], start: [start(TACTICS), start(TACTICS)] },
  greekchampion: { title: 'Patron, Nemesis and Gifts', decks: ['patron', 'nemesis', ...GIFT_DECKS], fixed: [], start: [start(['patron']), start(['nemesis'], 1, 1)], slots: giftSlots, extra: 1 },
  trederransergeant: strike, trederranengineer: strike, trederranlegionnaire: strike, trederranspecialist: strike,
  vikingraider: viking, vikingjarl: viking, vikinghuscarl: viking, vikingberserker: viking,
  conquistadorexplorer: conquistador, conquistadorelcapitan: conquistador, conquistadorduelist: conquistador, conquistadorsoldier: conquistador,
  questingknight: { title: 'Heraldry and Quest', decks: ['heraldry', 'quest'], fixed: [], start: [start(['heraldry']), start(['quest'], 1, 1)], slots: (has) => (has('Coat of Arms') ? [{ key: 'heraldry:2', from: ['heraldry'], draw: 2, keep: 1, why: 'Coat of Arms' }] : []), extra: 1 },
};
/** Starting Upgrades that add a card, or a deck to a class without one. */
export const DECK_UPGRADES = {
  'Spirit Guardian': { fixed: [['protection', 'Ancestral Shield']] },
  'Spirit Hunter': { fixed: [['battle', "Warrior's Speed"]] },
  'Spirit Shaper': { fixed: [['shapeshifting', 'Bear Form']] },
  'Elemental Spirit': { title: 'Elemental Magik', decks: ELEMENTS, fixed: [], start: [start(ELEMENTS)], roll: 'before' },
};
/** "New Blessing Sermon." on an Upgrade: the decks that card may come from. */
export function newCardDecks(text) {
  const m = /^New (.*?(?:Spell|Sermon|Trick|Tactic))\b/.exec(text || '');
  if (!m) return null;
  if (/Trick/.test(m[1])) return ['tricks'];
  if (/Elemental/.test(m[1])) return ELEMENTS;
  const all = /Tactic/.test(m[1]) ? TACTICS : /Sermon/.test(m[1]) ? SERMONS : SPIRIT;
  const named = all.filter((d) => new RegExp(d, 'i').test(m[1]));
  return named.length ? named : all;
}

const keptCards = (hero) => (hero?.deckCards || []).map((e) => HERO_DECKS[e?.deck]?.cards.find((c) => c.id === e.id)).filter(Boolean);
/** Permanent numbers from a Hero's own cards: a Patron, a Heraldry, and Divine Nemesis Fury. */
export function deckMods(hero) {
  const list = keptCards(hero).filter((c) => c.passive && c.mods).map((c) => c.mods);
  for (const n of hero?.nemesisFury || []) if (n === 3) list.push({ 'Max Favor': -1 });
  return list;
}
export const deckKeywords = (hero) => keptCards(hero).flatMap((c) => c.keywords || []);

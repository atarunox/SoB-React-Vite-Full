import { MISSION_PACK_MODES } from './missionPackModes.js';
import { mineEncounters } from './encounters/mineEncounters.js';
import { fortressEncounters } from './encounters/fortressEncounters.js';
import { norseEncounters } from './encounters/norseEncounters.js';
import { valleyEncounters } from './encounters/valleyEncounters.js';
import { withPrinted } from './encounters/encounterPrinted.js';
// Optional modes from the Adventure packs "The Next Big Score" and "Long Arm of
// the Law", read off Bryan's scans of 27 December 2026. Every mode is off unless
// the players pick it when they set up a Mission, and its cards are only ever
// drawn while it is on. Encounter text follows encounters/encounterRules.js.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });

export const BIG_SCORE_ROLES = [
  { id: 'lookout', name: 'The Lookout', text: 'At the start of an Attack, use 1 Grit to give all Heroes +2 Initiative until the end of the Turn and gain 1 Score Token (2 if it is an Ambush Attack).' },
  { id: 'smooth_talker', name: 'Smooth Talker', text: 'When a Random Hero would take a Skill test, you may take it yourself. Once per Turn, when you pass a Skill test on an Encounter, gain 1 Score Token.' },
  { id: 'brawler', name: 'Brawler', text: 'Once per Turn, when you kill an Enemy with a Melee Attack, gain 1 Score Token.' },
  { id: 'distraction', name: 'Distraction', text: "Once per Fight, at the start of an Enemy Group's Activation, use 1 Grit: this Turn they only target you, move through other models and are +3 Move. Gain 1 Score Token for each of them that Attacks you this Turn (up to 3)." },
  { id: 'sabotage', name: 'Sabotage', text: 'Once per Turn, when a card is about to be drawn from a deck, use 1 Grit to draw 2 and choose one. Different titles: gain 1 Score Token. Same title: move the Darkness D3 spaces forward.' },
  { id: 'triggerman', name: 'Triggerman', text: 'Once per Turn, when you kill an Enemy with a Ranged Attack, gain 1 Score Token.' },
  { id: 'getaway', name: 'The Getaway', text: 'Once per Fight, use 1 Grit to gain 1 Score Token and let all Heroes on your Map Tile pass Escape tests until the end of the Turn. Once per Adventure, you may Re-roll a Complication to gain 1 Score Token.' },
  { id: 'brains', name: 'The Brains', text: 'At the start of each Turn roll a D6. On 5+ you may choose a Hero to Recover a Grit. Whenever a Clue is found, gain D3 Score Tokens.' },
];

/** Rolled on a D6 each time a Clue is found. `again`: may come up more than once. */
export const COMPLICATIONS = [
  { id: 'recognized', name: 'Recognized', text: 'Draw a Threat and add it to this Room as an Ambush Attack.' },
  { id: 'moved_loot', name: '"They Moved the Loot!"', again: true, text: 'Each Hero loses 1 Score Token.' },
  { id: 'high_alert', name: 'High Alert', text: 'All Enemies gain a free Elite ability. New fights include it.' },
  { id: 'hidden_traps', name: 'Hidden Traps', text: "When a Hero rolls a 6+ for Movement, before moving, a Dynamite explodes in their space: D6 Damage, ignoring Defense, to everyone there and adjacent." },
  { id: 'uninvited_guests', name: 'Uninvited Guests', text: 'All Heroes roll 1 less die on Skill tests (minimum 1). Encounter tests rolled here include it.' },
  { id: 'extra_guards', name: 'Extra Guards', text: 'All Threat cards are one Threat Level higher. New fights include it.' },
];

export const BIG_SCORE_ENCOUNTERS = [
  { id: 'bs_patrolling_sentry', name: 'Patrolling Sentry', copies: 2, tags: ['Encounter', 'Big Score'],
    flavor: 'A guard on his rounds walks into the room while you hug the wall and hold your breath.',
    rules: ['Random Hero: Luck 6+. If passed, gain 30 XP.', p('If failed, the same Hero makes a Cunning 5+ test. Then use one button below.'),
      act('Cunning test: no 5+', 'Move the Darkness 3 spaces forward.'), act('Cunning test: one 5+', 'Move the Darkness 1 space forward.'), act('Cunning test: two or more 5+', 'Gain 50 XP. Gain 1 Score Token.')] },
  { id: 'bs_reinforced_gate', name: 'Reinforced Gate', tags: ['Encounter', 'Big Score'],
    flavor: 'A new, locked gate bars the way. If they changed this, what else is different?',
    rules: ['Each Hero: Strength 5+. If passed, gain 25 XP. If failed, move the Darkness 1 space forward.',
      p('Count every 5+ the Heroes rolled. If there are fewer than the number of Heroes, use the button below.'), act('Fewer 5+ rolled than Heroes', 'Draw a Growing Dread card.')] },
  { id: 'bs_sleeping_guard', name: 'Sleeping Guard', tags: ['Encounter', 'Big Score'],
    flavor: 'A big, scruffy guard is asleep in his chair. His friends will not be far away.',
    rules: ['Each Hero: Agility 5+. If passed, gain 15 XP.', 'If half or more of the Heroes failed, Attack! Draw a Threat card.', p('In that Fight, each Hero who failed is -1 Defense during the first Turn.')] },
  { id: 'bs_inside_job', name: 'Inside Job', tags: ['Encounter', 'Big Score'],
    flavor: 'An outlaw with a shotgun has been waiting. He expects to be well paid for his help.',
    choices: [
      { label: 'Pay up', effects: ['The Heroes hand over 2 Score Tokens between them, or 3 with 4 or more Heroes.', 'You may cancel one Complication for the rest of this Adventure. Tap Cancel beside it under The Next Big Score.'] },
      { label: 'Have it your way', effects: ['Move the Darkness D3+1 spaces forward.'] }] },
  { id: 'bs_tripwire', name: 'Tripwire', tags: ['Encounter', 'Big Score'],
    flavor: 'Something tugs at your leg. A long wire runs across the passage, and everyone is walking into it.',
    rules: ['Each Hero: Cunning 6+. If passed, gain 25 XP.', p('Each Hero who failed: place D3 Dynamite tokens in your space. Each Bounces twice, then explodes for D6 Damage, ignoring Defense, to everyone there and adjacent.')] },
];

// The Mines Encounters with the red Badlands icon. In normal games they are part of the Mines deck.
const BADLANDS = ['Suffocating Heat', 'Trade Route Shelter', 'Creaking Timbers', 'Final Resting Place', 'Flash Flood'];
export const BADLANDS_ENCOUNTERS = withPrinted('Mines', mineEncounters).filter((c) => BADLANDS.includes(c.name));
export const isBadlands = (card) => BADLANDS.includes(card?.name);

export const JUSTICE_ENCOUNTERS = [
  { id: 'jus_taunting_message', name: 'Taunting Message', tags: ['Encounter', 'Justice'],
    flavor: 'The outlaws have left a note, and it is meant for the Law.',
    rules: [p('Each Law Hero makes a Spirit 6+ test. Then use the buttons below.'), act('Law Heroes who passed', 'Recover all Grit.'),
      act('A Law Hero failed (once for each)', 'Move the Darkness 1 space forward.'), act('No Law Heroes here', 'Move the Darkness D3 spaces forward.')] },
  { id: 'jus_rigged_trap', name: 'Rigged Trap', tags: ['Encounter', 'Justice'],
    flavor: 'Someone has rigged this passage to blow, and one of you has to take it apart.',
    rules: [p('Choose one Hero. A Law or Tribal Hero rolls 2 extra dice.'), 'One Hero: Cunning 6+. If passed, gain 30 XP. If failed, each Hero takes D6+2 Wounds, ignoring Defense.'] },
  { id: 'jus_hot_on_their_trail', name: 'Hot on their Trail', tags: ['Encounter', 'Justice'],
    flavor: 'The tracks are fresh. They cannot be far ahead.',
    rules: ['Each Hero: Agility 5+. If passed, gain 10 XP.', p('Passed: also +1 Move for each Clue found so far, for the rest of the Adventure.'),
      act('Heroes who failed', 'Lose all Grit.'), p('Failed: -1 Move until you next Catch Your Breath.')] },
  { id: 'jus_doubled_back', name: 'Doubled Back', tags: ['Encounter', 'Justice'],
    flavor: 'The gang circled around behind you. They open fire from the rocks.',
    rules: [p('There are 2 Bandits for each Hero. Each Hero may make one Ranged Attack they have. Each Hit takes out 1 Bandit for 10 XP. An Explosive takes out D6, or D3 if it misses.'),
      act('You took out a Bandit (once for each)', 'Gain 10 XP.'), act('All Bandits are out', 'Each Hero draws a Loot card.'), act('Any Bandits are left', 'Each Hero takes 2D6 minus Cunning Wounds, ignoring Defense.')] },
  { id: 'jus_dying_bandit', name: 'Dying Bandit', tags: ['Encounter', 'Justice'],
    flavor: 'One of the gang was left behind to die. He might still talk.',
    rules: ['One Hero: Cunning 5+. If passed, gain 20 XP.', p('If any die was a 6, the next Exploration Token counts as having a Clue Icon.')] },
];

export const WARRANTS = [
  { id: 'stolen_goods', name: 'Stolen Goods', text: 'Whenever a Clue is found, each Law Hero gains D3 starting Side Bag Tokens and may Recover a Grit. Whenever the Darkness crosses into a new Stage of the Depth Track, draw a Growing Dread card.' },
  { id: 'for_questioning', name: 'For Questioning', text: 'Whenever a Law Hero defeats an Enemy with a Combat Hit, they gain +10 XP and $25.' },
  { id: 'search_and_seizure', name: 'Search and Seizure', text: 'Whenever a Law Hero successfully Scavenges, also place a Sanity marker here. Once per Turn a Law Hero may discard up to 3 for +1 Combat each for an Attack. At the end, every Law Hero gains $50 for each marker left. Whenever the Darkness crosses into a new Stage of the Depth Track, draw a Darkness card.' },
  { id: 'dead_or_alive', name: 'Dead or Alive', text: "All Attacks by and against Law Heroes are +1 Damage. At the end of a Fight every Law Hero who is not KO'd may draw an extra Loot card." },
  { id: 'wanted_in_3_worlds', name: 'Wanted in 3 Worlds', text: 'Draw an Epic Threat (High for 1-2 Heroes). Its Enemy with the highest Health is the Warrant Target: Legendary and +3 Damage. Draw a Mine Artifact and one from 2 different Random Worlds. The Target gets +2 Health for every $100 they are worth together (round up). Use this card the first time an Epic Threat would be drawn. When it is defeated each Hero gains Peril Die x $100, and whoever landed the killing blow shares out the 3 Artifacts (no more than 1 each).' },
];

// "Hellfire Succubi Adventure" and "Lost Army Adventure": the same card for two
// Enemies. Their own Encounter decks have not been scanned, so the app says when to
// draw one and the players use their cards.
const theme = (id, name, enemy, encounter, counts, extra = {}) => ({
  id, name, pack: name, needs: [], deckName: encounter, chance: 3,
  deck: [{ id: id + '_encounter', name: `${encounter} Encounter`, tags: ['Encounter', encounter], rules: [p(`Draw one card from your ${encounter} Encounter deck and play it at the table.`)] }],
  threat: { name, world: 'Mines', level: null, rules: '', enemies: Object.entries(counts).map(([heroes, quantity]) => ({ heroes, name: enemy, quantity })), ...extra },
  rules: [[`${encounter} Encounters`, `Whenever you draw one or more Encounters, even in an OtherWorld, roll a D6. On 1-3 also draw one ${encounter} Encounter.`],
    ['Common Enemies', `Whenever a Threat card would be drawn, roll a D6. On 1-3 ${enemy} attack instead${extra.leader ? `, and on 1 a ${extra.leader} is with them` : ''}.`],
    ['Traits', `Whenever you meet ${enemy}, roll a D6. On 1-3 they get one of their Trait cards.`]],
});

// Forbidden Fortress Adventure cards, from Bryan's scans of 29 December 2026. The Nobu Mine and Unholy
// Encounter decks have not been scanned, so the app says when to draw one of yours.
const placed = (icon) => fortressEncounters.filter((c) => c.icon === icon);
const table = (name) => [{ id: name.toLowerCase().replace(/ /g, '_') + '_encounter', name: `${name} Encounter`, tags: ['Encounter', name], rules: [p(`Draw one card from your ${name} Encounter deck and play it at the table.`)] }];
const also = (name) => [`${name} Encounters`, `Whenever you draw one or more Encounters, roll a D6. On 3+ also draw one ${name} Encounter.`];
// The numbers the Adventure Book prints for "Common Enemies: Oni".
const ONI = [['1-2', '1'], ['3-4', 'D3'], ['5-6', '3']].map(([heroes, quantity]) => ({ heroes, name: 'Oni', quantity }));
const FORTRESS_MODES = [
  { id: 'sacredMountains', name: 'Sacred Mountains Adventure', pack: 'Forbidden Fortress', needs: [], deck: placed('Mountains'), deckName: 'Mountains', chance: 4, from: 3,
    enemyChanges: [{ any: ['Myth', 'Dragon Army'], card: { name: 'Sacred Mountains', text: '+1 Health for each Hero.', stats: { perHero: 1, xp: 5 } }, big: { name: 'Sacred Mountains', text: '+5 Health for each Hero.', stats: { perHero: 5, xp: 5 } } }],
    rules: [['Where', 'For any Mission that starts in the Forbidden Fortress.'], also('Mountains'), ['Enemies', 'All Myth and Dragon Army Enemies gain +1 Health per Hero (+5 per Hero if Extra Large or bigger) and are worth +5 XP.'],
      ['Scavenging', 'Take the Nothing Here cards out of the Scavenge deck. Each Map Tile may be Scavenged 1 extra time.']] },
  { id: 'fallenTemple', name: 'Fallen Temple Adventure', pack: 'Forbidden Fortress', needs: [], threatWith: 'Takobake', enemyTrait: { name: 'Fallen Temple', text: '+1 Initiative', stats: { initiative: 1 } },
    rules: [['Start', 'All Heroes start the Adventure with 1 extra Grit.'], ['Enemies', 'All Enemies have +1 Initiative.'], ['Gear', 'Whenever you would draw a Gear card, roll a D6. On 4+ you may draw a Fortress Artifact instead.'],
      ['Takobake', 'Whenever you draw a Threat card, roll a D6. On 4+ find one of the same Threat Level with a Takobake Enemy on it instead.']] },
  { id: 'oniCastle', name: 'Oni Castle Adventure', pack: 'Forbidden Fortress', needs: [], deck: placed('Oni Castle'), deckName: 'Oni Castle', chance: 4, from: 3, traitAlways: true,
    threat: { name: 'Oni', world: 'Forbidden Fortress', level: null, rules: '', enemies: ONI },
    rules: [also('Oni Castle'), ['Common Enemies', 'Whenever a Threat card would be drawn, roll a D6. On 1-3 Oni attack instead, with a Trait card. 1 Oni with 1-2 Heroes, D3 with 3-4, 3 with 5-6.'],
      ['Guards', 'An Exploration Token with 2 or more Door Icons also adds an Attack by 2 Oni with the Guards Trait.'], ['Loot', 'Whenever a Hero gains only 1 Dark Stone from a Loot card, they may also draw an Artifact from a Random World (once per Hero per turn).'], ['Failure', 'If the Mission fails, all Heroes also lose 1 Health permanently.']] },
  { id: 'nobuMine', name: 'Nobu Slave Mine Adventure', pack: 'Forbidden Fortress', needs: [], deck: table('Nobu Mine'), deckName: 'Nobu Mine', chance: 4, from: 3, traitAlways: true,
    threat: { name: 'Oni', world: 'Forbidden Fortress', level: null, rules: '', enemies: ONI },
    rules: [['Where', 'For any Mission that starts in the Mines.'], also('Nobu Mine'), ['Common Enemies', 'Whenever a Threat card would be drawn, roll a D6. On 1-3 Oni attack instead, with a Trait card. 1 Oni with 1-2 Heroes, D3 with 3-4, 3 with 5-6.'],
      ['Dark Stone', 'Whenever a Hero draws a Loot or Scavenge card, they also gain 1 Dark Stone.'], ['Depth Events', 'Whenever a Depth Event is rolled, every Hero gains 10 XP, and add a Growing Dread card to the stack.']] },
  { id: 'spiderQueen', name: 'Spider Queen Adventure', pack: 'Forbidden Fortress', needs: [], deck: placed('Spider'), deckName: 'Spider', epicWith: 'Jorogumo',
    enemyChanges: [{ not: ['Jorogumo'], card: { name: 'Spider Queen', text: 'Venomous - The first time each turn that a Hero takes 1 or more Wounds from this Enemy, they also gain D6-3 Poison markers.', stats: { keywords: ['Arachnus'] } } }],
    rules: [['Spider Encounters', 'Whenever you draw one or more Encounters, also draw one Spider Encounter.'], ['Scavenging', 'Whenever a Hero draws a Scavenge card, they also gain D6 x $10.'], ['Epic Threats', 'Only use Epic Threat cards that include the Jorogumo.'],
      ['Enemies', 'All other Enemies gain the Keyword Arachnus and Venomous: the first Wounds they do to a Hero each turn also give D6-3 Poison markers.']] },
  { id: 'holyExpedition', name: 'Holy Expedition', pack: 'Forbidden Fortress', needs: ['Holy'], deck: table('Unholy'), deckName: 'Unholy', chance: 4, from: 3,
    enemyChanges: [{ any: ['Demon'], card: { name: 'Holy Expedition: Demon', text: '+1 Combat', stats: { combat: 1, xp: 5 } }, varies: (n) => ({ combat: n, xp: 5 }) }, { any: ['Undead'], card: { name: 'Holy Expedition: Undead', text: '+2 Health', stats: { health: 2, xp: 5 } }, varies: (n) => ({ health: 2 * n, xp: 5 }) },
      { not: ['Demon', 'Undead'], trait: 'Corrupted' }],
    rules: [also('Unholy'), ['Enemies', 'Demons have +1 Combat. Undead have +2 Health (for each Hero instead, for both, if their XP is variable, such as 10 +5 each). Both are worth +5 XP. All other Enemies get the Corrupted Trait.'],
      ['Hope', 'Whenever a Threat card is drawn, each Hero may Recover a Grit or remove a Corruption Point.']] },
];

// Adventure cards of the 2021 Kickstarter packs, scanned 30 December 2026. The City of Gold card has its cover on one side and all of its rules on the other.
const TRIBAL = (health) => ({ name: 'A Lost City of Legend', text: `+2 Damage on its Attacks and +${health} Health.`, stats: { damage: 2, health } });
const PLEDGE_MODES = [
  { id: 'cityOfGold', name: 'City of Gold Adventure', pack: 'Valley of the Serpent Kings', needs: [], deck: valleyEncounters.filter((c) => c.stamp), deckName: 'City of Gold', chance: 4, from: 3,
    enemyChanges: [{ any: ['Tribal', 'Beast'], card: TRIBAL(2), big: TRIBAL(4) }],
    rules: [['Where', 'For any Mission that starts in the Swamps of Jargono, the Spanish Fort or The Canyons.'], also('City of Gold'), ['A Lost City of Legend', 'All Tribal and Beast Enemies are +2 Damage on their Attacks and +2 Health (+4 if Large or bigger).'],
      ['Deadly Traps', 'Whenever a Clue is found, every Hero makes an Agility 6+ or Cunning 6+ test. If failed, take D6 Hits that do 2 Damage each.'], ['Golden Treasures', 'All Nothing Here Scavenge cards let you take 1 Corruption Hit to draw a Loot card. All Loot cards include +$150.']] },
  { id: 'ragnarok', name: 'Ragnarok Adventure', pack: 'Gates of Valhalla', needs: [], deck: norseEncounters.filter((c) => c.stamp), deckName: 'Ragnarok', chance: 3, from: 4,
    rules: [['Where', 'For any Mission that starts in the Norse Lands.'], ['Ragnarok Encounters', 'Whenever you draw one or more Encounters, roll a D6. On 4+ also draw one Ragnarok Encounter.'],
      ['The End Times', 'Whenever the Darkness moves 1 or more spaces, it moves 1 extra. The Heroes may together spend Grit equal to the number of Heroes to stop it from moving at all.'],
      ['Great Battle of the World', 'Whenever a Clue is found, every Hero may Recover 1 Grit. For each Clue found this Adventure, all Enemies are +1 Combat/Shot, +2 Health and +5 XP.'],
      ['Extra Reward', 'Each Hero gains 1 Health or 1 Sanity. With 3 or more Clues found, also draw a Norse Lands Artifact and gain $400.'], ['Extra Failure', 'Every Camp Location is Wrecked on a D6 roll of 3+, and each Hero loses 1 Health and 1 Sanity permanently.']] },
];

export const MODES = [
  { id: 'bigScore', name: 'The Next Big Score', pack: 'The Next Big Score', needs: ['Outlaw', 'Performer'], deck: BIG_SCORE_ENCOUNTERS, deckName: 'Big Score',
    rules: [['Extra Encounters', 'Whenever you draw one or more Encounters, also draw one Big Score Encounter.'], ['Roles', 'Each Hero takes a different Role for the Adventure.'],
      ['Complications', 'Whenever a Clue is found, roll a D6 for a new Complication. They last for the Adventure.'], ['Score Tokens', 'At the end of the Adventure each Hero may turn theirs in for 1 extra Loot card each.']] },
  { id: 'justice', name: 'A Matter of Justice', pack: 'Long Arm of the Law', needs: ['Law'], deck: JUSTICE_ENCOUNTERS, deckName: 'Justice', gear: 'law',
    rules: [['Extra Encounters', 'Whenever you draw one or more Encounters, also draw one Justice Encounter.'], ['Outlaw Enemies', 'When an Enemy Group enters, roll a D6. On 4+ it gets the On the Run Trait. Outlaw Enemies always do.'],
      ['Personal Stakes', 'Outlaw Enemy To Hit rolls of 6+ are -1 Defense, and +2 Damage against a Law Hero.'], ['Justice is Served', 'If the Mission succeeds, each Hero gains +1 Sanity on a D6 roll of 4+. A Law Hero does not need to roll.']] },
  { id: 'warrants', name: 'Warrants', pack: 'Long Arm of the Law', needs: ['Law'], gear: 'law',
    rules: [['Warrant', 'At the start of the Adventure the Law Heroes may draw one Warrant card. It lasts for the Adventure.']] },
  theme('hellfire', 'Hellfire Succubi Adventure', 'Hellfire Succubi', 'Hellfire', { '1-2': 'D3+1', '3-4': 'Peril Die', '5-6': '6' }, { leader: 'Hellfire Witch' }),
  theme('lostArmy', 'Lost Army Adventure', 'The Lost Army', 'Lost Army', { '1-2': 'Peril Die+1', '3-4': '2 Peril Die', '5-6': '12' }),
  { id: 'badlands', name: 'The Badlands', pack: 'Promo', needs: [], deckName: 'Badlands', chance: 3, deck: BADLANDS_ENCOUNTERS, enemyTrait: { name: 'The Badlands', text: 'Dark Stone Hunger - +1 Damage on Attacks for every full set of 3 Dark Stone the target carries (max +3).\nTargets - Picks targets in order of most Dark Stone carried, not at Random.', stats: { health: 2 } },
    rules: [['Where', 'For any Mission that starts at the Mine Entrance. The changes still apply in an OtherWorld. Only one Adventure card may be used per Mission.'], ['Badlands Encounters', 'Whenever you draw one or more Encounters, roll a D6. On 1-3 also draw one Badlands Encounter. These 5 cards are kept out of the Mines deck while this is on.'], ['Enemies', 'All Enemies gain +2 Health and +1 Damage for every full set of 3 Dark Stone their target carries (max +3). They pick targets in order of most Dark Stone carried.'],
      ['Loot', 'Whenever a Hero draws one or more Loot cards, they may also roll a D6: 1-2 +1 Dark Stone, 3 +2 Dark Stone, 4-5 a Gear card, 6 an Artifact.']] },
  { id: 'heroic', name: 'Heroic Efforts', pack: 'Heroic Defenders', needs: [],
    rules: [['Heroic Effort cards', 'They give Heroes a better fighting chance. Each is used once, and is discarded when played or at the end of the Adventure.'],
      ['Up Against the World', 'With only 1 or 2 Heroes: each Hero can draw one at the start of every Fight (2 cards if only a single Hero). Once the Hero Party Level reaches 3 or higher, you must also use Medium Threats instead of Low, and Epic Threats instead of High for Objectives. Pick the Threat Level yourself.'],
      ['Struggle for Survival', 'A Hero draws 1 at the start of the Adventure if they are Level 1, at least 2 Levels lower than all other Heroes, or failed their last Mission.']] },
  { id: 'oneShot', name: 'One Shot game', pack: 'One Shot Card Set', needs: [],
    rules: [['One-off games only', 'This is not intended for campaign play. Heroes will likely become very overpowered. It can also help new or struggling Heroes for one Adventure.'],
      ['Loot and Scavenge', 'All Loot and Scavenge cards come from the One Shot decks. Your normal decks are not used or changed.'],
      ['Bonus Upgrades', 'At the start of any Turn, Heroes may spend Gold and Dark Stone on Bonus Upgrades. They are discarded at the end of the Adventure.']] },
  ...FORTRESS_MODES, ...PLEDGE_MODES, ...MISSION_PACK_MODES,
];
export const modeById = (id) => MODES.find((m) => m.id === id) || null;
export const PERSONAL_STAKES = 'Personal Stakes – To Hit rolls of 6+ are -1 Defense for the Hero. Against a Law Hero they are also +2 Damage.';

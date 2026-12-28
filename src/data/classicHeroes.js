// Read off the printed Hero sheets in Bryan's scans. Rules are condensed.
const hero = (skills, [ranged, melee], combat, maxGrit, [health, defense], [sanity, willpower], keywords, abilities, extra = {}) => {
  const [Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative] = skills;
  return {
    stats: { Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative }, combat, maxGrit,
    toHit: { ranged, melee }, health, defense, sanity, willpower, special: 0, printedSheet: true, keywords, abilities, ...extra,
  };
};

export const CLASSIC_HEROES = {
  Bandida: hero([2, 1, 3, 4, 3, 2, 3], ['5+', '4+'], 2, 2, [16, '4+'], [8, '5+'], ['Outlaw'], [
    'Wild Card: You may Recover a Grit on a Move roll of 1 or 2.']),
  Gambler: hero([3, 4, 1, 2, 2, 3, 5], ['4+', '5+'], 2, 2, [10, '4+'], [10, '4+'], ['Performer', 'Showman'], [
    'Fortune 3.',
    'Lady Luck: Starts with one Random Gambling Trick (draw 2, choose 1). Each Gambling Trick may only be used once per turn. Any time you Catch Your Breath, you may also Recover D3 Fortune Tokens.',
    'Poker Face: Whenever you collect Gold ($) from any Gambling in Town, you may collect an extra D6 x $50.']),
  Outlaw: hero([3, 2, 1, 2, 3, 4, 4], ['5+', '4+'], 2, 2, [12, '4+'], [12, '4+'], ['Outlaw', 'Showman'], [
    'Shadow Move: You may roll 2 dice for Move each turn and choose which to use.',
    'Wanted!: At the end of each day in Town, roll a number of dice equal to your Hero Level. For each roll of 6, you are recognized. Gain 10 XP, then choose to either pay $50 or flee Town.']),
  Gunslinger: hero([3, 3, 2, 2, 2, 4, 6], ['3+', '5+'], 1, 2, [10, '5+'], [12, '4+'], ['Showman'], [
    'Quick and the Dead: Uses the Six Shooter Template. It starts each game fully loaded with 6 Dead Eye Shot bullets.']),
  'Saloon Girl': hero([4, 3, 3, 1, 2, 3, 5], ['4+', '4+'], 2, 2, [8, '3+'], [14, '4+'], ['Performer'], [
    'Comforting Presence: At the end of the turn you may Heal 1 Wound or 1 Sanity from every other adjacent Hero. Gain 5 XP for each Wound/Sanity Healed this way.',
    'Lightweight: May only use Guns that have the Keyword Light.',
    'Fast: +1 Move.'], { move: 1 }),
  'US Marshal': hero([3, 4, 2, 2, 1, 3, 4], ['4+', '4+'], 2, 2, [10, '3+'], [10, '4+'], ['Law', 'Traveler'], [
    'Double-Shot: Once per turn, when you kill an Enemy with a Shotgun, you gain +1 Shot with that Shotgun.']),
  'Wandering Samurai': hero([3, 3, 2, 3, 2, 2, 5], ['4+', '3+'], 2, 2, [10, '3+'], [10, '4+'], ['Traveler', 'Showman', 'Samurai'], [
    'Max Fury 5.',
    'Samurai Battle Tactics: Starts with 2 Random Wanderer Samurai Battle Tactics (draw 3, choose 2). Battle Tactics may each only be used once per turn.',
    'Battle Fury: Any time you do one or more Wounds to an Enemy with a Combat Hit, gain 1 Fury Token.',
    'Code of Honor: May not use Guns or Explosives, and may not voluntarily Flee from an Adventure (though the rest of the Hero Posse may Flee without you).'], { special: 5 }),
  Cowboy: hero([2, 3, 1, 4, 3, 2, 3], ['4+', '4+'], 2, 2, [14, '4+'], [12, '4+'], ['Frontier', 'Showman'], [
    'Rough Rider: At the start of each Turn (or Day in Town), if you have no Grit, Recover 1 Grit on the D6 roll of 4+.',
    'Happy Trails: Once per Travel, you may spend 1 Grit to cancel a Travel Hazard on the D6 roll of 3+ (before any tests are made for that Travel Hazard).']),
  'Frontier Doc': hero([2, 4, 2, 2, 3, 1, 4], ['5+', '4+'], 2, 2, [12, '5+'], [12, '3+'], ['Frontier', 'Medical'], [
    'Medical Training: When using a Bandages Token to Heal yourself or another Hero, add +3 to the roll (or +5 if you are Hero Level 5 or higher).',
    'Field Surgery: Once per Adventure or Town Stay, use 1 Grit to choose an Injury or Mutation on another Hero and roll a D6. On 5+ it is Healed (gain 50 XP). On 1, the Hero loses 1 Health Permanently instead. May not be used during a Fight.']),
  'Jargono Native': hero([4, 2, 3, 3, 1, 2, 4], ['5+', '4+'], 2, 2, [11, '4+'], [11, '4+'], ['OtherWorld - Jargono', 'Tribal'], [
    "Hunter's Reflexes: You are +1 Damage on all of your Attacks against Beast Enemies. Also, you gain +2 Initiative in the first turn of an Ambush Attack.",
    'Primitive: May not use Guns, Books, or Tech Items.',
    'OtherWorld Native (Jargono): Starts with a Swamps of Jargono Personal Item instead of a normal one. Also, +3 Lore while in the Swamps of Jargono OtherWorld.']),
  Orphan: hero([4, 2, 3, 1, 2, 3, 4], ['4+', '4+'], 1, 2, [8, '4+'], [10, '3+'], ['Youth'], [
    "Young: May not Dual Wield Guns. Unless KO'd, may Heal 1 Wound or 1 Sanity Damage at the start of each turn.",
    'Quick: Always Activates before Enemies at Initiative level and automatically passes all Escape tests.',
    'On a Mission: Starts with an Orphan Mission (draw 2, choose 1).']),
  Prospector: hero([1, 2, 2, 4, 3, 3, 2], ['5+', '4+'], 2, 2, [16, '4+'], [14, '5+'], ['Frontier'], [
    'Crotchety: May not use Guns or Tech Items.',
    'Expert Miner: Whenever the Hero collects Gold ($) or Dark Stone from a Loot, Scavenge, or Encounter card, double the amount collected.',
    "Death Blow: The Hero's To Hit rolls of 8+ double the Damage rolled for that Hit. Only usable with weapons that use the D8 for To Hit rolls."]),
  'Dark Stone Shaman': hero([2, 1, 4, 2, 4, 1, 3], ['5+', '4+'], 2, 2, [10, '4+'], [12, '3+'], ['Tribal', 'Magik'], [
    'Magik 3.',
    'Tribal Shaman: Starts with 1 Random Spirit Magik Spell drawn from the Battle, Protection, or Shapeshifting Spell decks (draw 2, choose 1). May not use Guns, Explosives (such as Dynamite), or Tech Items.',
    "Dark Stone Enhancement: You may discard Dark Stone when casting a Spell (up to the Spell's Power Level) to add 2 extra casting dice each, even after the roll to cast has been made."], { special: 3 }),
  'Trederran Veteran': hero([2, 3, 2, 3, 1, 4, 4], ['3+', '4+'], 2, 2, [11, '4+'], [11, '4+'], ['OtherWorld - Trederra', 'Alien', 'Soldier'], [
    'Trederran Faction: Starts with a Trederran Veteran Faction card of your choice.',
    'Battle-Hardened: You are Defense 3+ instead against Enemy Ranged Attacks, and you do not need to target adjacent Enemies first when making a Ranged Attack.',
    'OtherWorld Native (Trederra): Starts with a Trederra Personal Item instead of a normal one. Also, +3 Lore while in the Trederra OtherWorld.']),
  Drifter: hero([2, 3, 3, 2, 4, 1, 5], ['3+', '4+'], 2, 3, [10, '4+'], [12, '3+'], ['Traveler', 'Frontier', 'Strange'], [
    'Long Years Experience: Not restricted to targeting adjacent enemies first with Ranged Attacks. Starts with 2 Personal Items. At the start of each Fight, every other non-Drifter Hero may Recover 1 Grit.',
    'Distrustful: -1 Initiative for every Hero adjacent at the start of the turn (minimum 1).',
    'Danger Magnet: All Enemies gain 1 Elite ability for free. When traveling to Town, always adds an extra D3 Traveling Hazards.',
    "Drifter's Secret (Immortal): At the start of every Adventure, roll 2D6 for each Injury, Curse, Parasite, or Mutation. On 7 or higher, it is healed (not Madness). Any time the Hero would be killed, they are dead only for the rest of the Adventure/Town Stay. At the start of the next Adventure they return to life, roll once on the Madness Chart, and start that Adventure with no Grit."]),
  'Indian Scout': hero([3, 2, 3, 2, 3, 2, 5], ['4+', '4+'], 2, 2, [10, '4+'], [10, '4+'], ['Scout', 'Tribal'], [
    'Tracker: Once per Adventure, you may discard and Re-draw an Exploration Token or Encounter card just revealed.',
    'Fast: +1 Move.'], { move: 1 }),
  Lawman: hero([2, 4, 1, 3, 2, 3, 4], ['4+', '4+'], 2, 2, [12, '4+'], [12, '4+'], ['Law', 'Frontier'], [
    'Laying Down the Law: Once per Attack, you may Re-roll one To Hit roll.']),
  Preacher: hero([1, 2, 4, 3, 3, 2, 2], ['5+', '4+'], 2, 2, [12, '5+'], [10, '3+'], ['Holy'], [
    'Faith 2.',
    'Holy Man: May not use Guns. Starts with 1 Blessing Sermon (draw 2, choose 1), 1 Judgment Sermon (draw 2, choose 1), and the Faith Healing Blessing Sermon.',
    'Scourge of the Dead: You are +1 Damage on all of your Attacks against Undead Enemies.'], { special: 2 }),
  Rancher: hero([2, 2, 3, 3, 4, 1, 3], ['4+', '4+'], 2, 2, [14, '4+'], [10, '4+'], ['Frontier'], [
    'Rapid Shot: Any time you kill an Enemy with a two-handed Gun, you immediately gain +1 Shot with that Gun.',
    'Evasion: You may roll 2 dice for Escape tests and pick the highest roll.']),
};

// What the app gave these classes before the sheets were scanned (cardRev 1). Only used
// to correct Heroes made with it. Every Hero also got Defense 4+ and Willpower 5+.
// [Agility, Cunning, Spirit, Strength, Lore, Luck, Initiative, Combat, Health, Sanity, Max Grit, special, ranged, melee]
export const OLD_BASE = {
  Bandida: [4, 3, 2, 2, 1, 3, 6, 2, 10, 12, 2, 0, '4+', '5+'],
  Gunslinger: [3, 2, 2, 3, 1, 3, 5, 2, 12, 10, 2, 0, '3+', '5+'],
  'Saloon Girl': [4, 3, 2, 2, 2, 3, 5, 2, 10, 12, 2, 0, '5+', '4+'],
  'US Marshal': [2, 2, 3, 3, 2, 2, 4, 3, 14, 10, 2, 0, '4+', '4+'],
  'Wandering Samurai': [3, 2, 3, 4, 1, 2, 5, 3, 14, 10, 2, 5, '5+', '3+'],
  Cowboy: [3, 2, 2, 3, 1, 4, 5, 2, 12, 10, 2, 0, '4+', '4+'],
  'Frontier Doc': [2, 2, 3, 2, 3, 2, 4, 2, 10, 12, 2, 2, '5+', '5+'],
  'Jargono Native': [3, 2, 3, 3, 2, 2, 4, 2, 12, 10, 2, 0, '5+', '4+'],
  Orphan: [4, 3, 2, 2, 2, 3, 6, 2, 10, 12, 2, 0, '4+', '5+'],
  Prospector: [2, 2, 3, 3, 2, 3, 4, 2, 12, 12, 2, 0, '4+', '4+'],
  'Dark Stone Shaman': [2, 3, 4, 2, 2, 2, 3, 2, 10, 14, 2, 3, '5+', '4+'],
  'Trederran Veteran': [2, 3, 2, 3, 1, 4, 4, 2, 11, 11, 2, 0, '3+', '4+'],
  Drifter: [2, 3, 3, 2, 4, 1, 5, 2, 10, 12, 3, 0, '3+', '4+'],
};

// Cards drawn for Enemies of the Valley of the Serpent Kings and Spanish Fort sets, read off Bryan's scans of 30 December 2026.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });

const KINGS = [
  { name: "Sko'rii Tet, King of the Dead", text: "Serpentmen Tribe - Ghost Snake\nMummification - Sko'rii Tet has Keyword Undead.\nWeapons of Death - His To Hit rolls of 6+ also cause 1 Corruption Hit.", stats: { health: 5, keywords: ['Undead'] } },
  { name: 'Mu Mu Torran, The Rising Sun', text: 'Serpentmen Tribe - Diamond Scale\n+1 Defense against Ranged Attacks.\nBattle Discipline - Whenever a Battle Formation card enters play, all Serpentmen Enemies are +2 Damage on their Attacks during their next Activation.' },
  { name: "Jo'rii Ba, Butcher of the Black Valley", text: "Serpentmen Tribe - King Moccasin\nEndurance (3) - Jo'rii Ba cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).\nRazor Talon - Hits caused by the Ki'tarri Attack ability are -1 Defense." },
  { name: 'Agonto Skee, Living Darkness', text: "Serpentmen Tribe - Striking Shadow\nSpit Acid - At the end of her move, a free Ranged Attack at a Random Hero: Range 4, Shots 2, Damage D8.\nClaw-Blade Gauntlets - Her Melee To Hit rolls of 6+ gain +X Damage, where X is her Initiative minus the target's Initiative." },
  { name: "Hiss'ora Dim, The Crimson Traveler", text: "Serpentmen Tribe - Bloodbane\nVisions - Ignores the first Hit assigned to him on each Attack.\nLord Shaman - Hiss'ora Dim is a Shaman and casts one Random Serpent Magik Spell, with Mastery, at the start of his Activation each turn.\nJuJu Trinket - In addition to his Serpent God Relic, he also draws a JuJu Trinket card." },
  { name: "Kleta'reen, Lord of a Thousand Venoms", text: 'Serpentmen Tribe - Yellow Tail\nFearsome Reputation - Subtracts -1 from his rolls on the Archon of the Serpent Gods chart (to a minimum of 2).', stats: { health: 10 } },
];
const GOD_RELICS = [
  { name: "Kon'tii Scarab Pot", text: "Kon'tii Scarab Pot - Whenever a Hero or Ally is KO'd, move the Darkness marker forward 1 space on the Depth Track, and this Enemy Heals 2D6 Wounds.", stats: { health: 5 } },
  { name: "Scepter of Xu'xau", text: "Scepter of Xu'xau - During this Enemy's normal Melee Attacks, each Hero must Re-roll their first successful Defense roll." },
  { name: 'The First Fang', text: "The First Fang - This Enemy's Melee To Hit rolls of 6+ now ignore Defense.", stats: { combat: 1 } },
  { name: 'Jub Jub Malik', text: 'Jub Jub Malik - Whenever a Hero adjacent to this Enemy uses a Grit or Ability Token, they take 3 Wounds, ignoring Defense and Armor.' },
  { name: 'Eye of Tenib', text: 'Cover 5+ - Each Hit it would take is prevented on the D6 roll of 5+.' },
];
const GRAVE_GOODS = [
  { name: 'Crown of Feathers', text: 'Crown of Feathers - Whenever a Hero takes 1 or more Wounds from Children of the Mountain Combat Hits, they must also discard 1 Ability token or 1 Grit.' },
  { name: 'Tattered Ponchos', text: 'Endurance (2) - May not take more than 2 Wounds from any single Hit (extra Damage is wasted).' },
  { name: 'Cursed Bracelets', text: 'Cursed Bracelets - The Curse of the Mountain Ability now does 1 extra Corruption Hit. Whenever a Children of the Mountain model is killed, roll a D6 (no Grit). On the roll of 1 or 2, draw a Darkness card.' },
  { name: 'Jeweled Daggers', text: 'Jeweled Daggers - Heroes are -1 on their Defense rolls against Children of the Mountain Combat Hits.' },
  { name: 'Basket of Souls', text: 'Basket of Souls - Whenever a Hero assigns a Hit to a Children of the Mountain model, that Hero takes 1 Horror Hit (or 2 Horror Hits if Brutal).' },
];
const DROWNED_TRAITS = [
  { name: 'The Tower Guard', text: 'Golden Armor - Every successful Armor roll made by the Drowned Dead cancels 2 incoming Wounds.\nDefenders of the Keep - +1 Combat', stats: { combat: 1, xp: 5 } },
  { name: 'Hunger for Vengeance', text: 'Hunger for Vengeance - +1 Combat for every other Undead model adjacent to the target.' },
  { name: 'Watery Graves', text: 'Skeletal - +2 Move and +2 Initiative', stats: { move: 2, initiative: 2 } },
  { name: 'Dungeon Jailors', text: 'Dungeon Jailors - Their Attacks are +1 Damage for each Corruption Point the target currently has.' },
  { name: 'Trail of Kelp', text: 'Moves through other models.', stats: { health: 1, initiative: -1, xp: 5 } },
];
/** Joined to ENEMY_DECKS in fortressCards.js. */
export const VALLEY_ENEMY_DECKS = {
  serpentLegend: { name: 'Legendary Serpent King', cards: KINGS }, serpentRelic: { name: 'Serpent God Relic', cards: GOD_RELICS, auto: /^Warrior King/ },
  graveGoods: { name: 'Grave Goods', cards: GRAVE_GOODS, auto: /^Grave Goods/ }, drowned: { name: 'Drowned Dead Trait', cards: DROWNED_TRAITS },
};

/* ---- cards drawn during a Fight ---- */
export const ARCANE_MAGIK = [
  { id: 'arcane_dark_summoning', name: 'Dark Summoning', copies: 2, rules: [p("Add D3 Summoning Markers to the Spell Caster's sheet. At the end of the turn, if any model of its Enemy Group is alive and there are 3 or more markers, remove them all and reveal Low Threat cards until one has Demon or Undead Enemies. It is played as an Ambush. (Medium Threats if the Spell Caster is Brutal.)")] },
  { id: 'arcane_the_burning_hand', name: 'The Burning Hand', rules: [p("At the end of the turn, pick a Random Hero adjacent to at least one model of the Spell Caster's Enemy Group."), act('That Hero', 'Take 2D6 Hits that do 2 Damage each.'), act('Or if the Spell Caster is Brutal', 'Take 2D6 Hits that do 4 Damage each.')] },
  { id: 'arcane_energy_bolt', name: 'Arcane Energy Bolt', copies: 2, rules: [p("A Ranged Attack at a Random Hero within Range 8 and Line of Sight: Shots 2, Damage Peril Die, using the Spell Caster's Ranged To Hit. Ignores Defense."), act('For each Shot that Hits', 'Take Peril Die Wounds, ignoring Defense.')] },
  { id: 'arcane_cursed_pact', name: 'Cursed Pact', rules: [p("Every model in the Spell Caster's Enemy Group takes 1 Wound, ignoring Defense and abilities, and gains +2 Combat until the end of the turn.")] },
  { id: 'arcane_rokals_revenge', name: "Ro'Kal's Revenge", rules: [p('All Enemies Heal up to 2 Wounds each.'), act('For every 3 Wounds Healed in total: every Hero', 'Take 1 Corruption Hit.')] },
];
export const BATTLE_FORMATIONS = [
  { id: 'formation_full_fang', name: 'Full Fang', rules: [p('All Enemies are +2 Combat, but -1 Defense.')] },
  { id: 'formation_coiled_strike', name: 'Coiled Strike', rules: [p('All Enemies gain Retribution (1): whenever an adjacent Hero assigns a Hit to this Enemy, it deals 1 basic Hit back to that Hero (1 Damage each).')] },
  { id: 'formation_slither_twist', name: 'Slither Twist', rules: [p('All Enemies prevent the first 2 Wounds they would take from each Attack (after Defense, Armor, etc).')] },
  { id: 'formation_spearhead', name: 'Spearhead', rules: [p('All Enemies pick their targets by Hero Initiative, highest to lowest. Enemies with a Ranged Attack are +1 Initiative.')] },
];
const GONE = p('Discard at the end of a Fight (or if there are no Undead, Dread, or Corpse Tokens on the board).');
const NEAR = 'Start of each turn: Heroes on the same Map Tile as a Corpse Token, Undead, or Dread model';
/** The Dread Inquisitors' own Vile Plagues. The Scourge Dead of the Fortress keep theirs. */
export const DREAD_PLAGUES = [
  { id: 'plague_crimson_skull', name: 'The Crimson Skull', rules: [act(NEAR, 'Lore 6+.'), p('If failed, gain 1 Shaken marker: -1 Max Grit and -1 Max Ability Tokens (both min of 1). Spend 6 Move at once to remove one.'), GONE] },
  { id: 'plague_black_death', name: 'Black Death', rules: [act('Start of their Activation: for each Corpse Token on their Map Tile', 'Take 1 Corruption Hit.'), p('Whenever a Hero rolls for a Mutation, they may remove a Corpse Token from their Map Tile. Discard this card when the last Corpse Token is removed from the board.')] },
  { id: 'plague_noxious_vapors', name: 'Noxious Vapors', rules: [p('While on the same Map Tile with any Corpse Tokens, Undead, or Dread models:'), act('Each time a Hero fails a Willpower roll', 'Gain 1 Poison marker.'), GONE] },
  { id: 'plague_bilious_stench', name: 'Bilious Stench', rules: [p('Heroes may not Recover Grit or Ability Tokens while on the same Map Tile as a Corpse Token, Undead, or Dread model. Discard if there are none on the same or adjacent Map Tiles to a Hero.')] },
  { id: 'plague_bleeding_eyes', name: 'Bleeding Eyes', rules: [act(NEAR, 'Spirit 5+. If failed, gain 1 Bleeding marker.'), GONE] },
];

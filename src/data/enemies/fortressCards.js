// The small decks Forbidden Fortress Enemies draw from, read off Bryan's scans of 29 December 2026.
// Cards that stay on an Enemy are kept like Trait cards (see utils/enemyTraitCards.js).
// Cards drawn during a Fight use the spell deck format (see spellDecks.js).
import { VALLEY_ENEMY_DECKS } from './valleyCards.js';
import { HIDEOUS_MUTATIONS } from './scaffordCards.js';
import { RIVAL_DECKS } from './rivalCards.js';
import { TROLL_TRAITS } from './norseThreats.js';
import { MISSION_PACK_TRAITS } from './packTraits.js';
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });

/* ---- cards that stay on an Enemy ---- */
export const FORTRESS_TRAITS = {
  Oni: [
    { name: 'Guards', text: 'Stand Watch - Oni do not Ambush. Place each Oni as close as possible to a Random open Door on the Map Tile. If not possible, place normally.\nBlock - Oni are now Escape 5+ and are Immune to Critical Hits from adjacent Heroes.', stats: { move: -2, health: -3 } },
    { name: 'Mining Slavers', text: 'Anti-Magik - Immune to all the effects of Spells, and Keyword Magik Attacks.', stats: { combat: 2, meleeDamage: -2, xp: 5 } },
    { name: 'Born from Darkness', text: 'Pulverize - Oni Melee To Hit rolls of 6+ do double Damage.\nNo Bash - Oni lose their Bash ability.', loses: ['Bash'], stats: { defense: 1, combat: 1, xp: 10 } },
    { name: 'Brutish Terrors', text: 'Inspire Fear - Whenever a Hero takes 1 or more Sanity Damage from Oni Terror, that Hero needs to roll 1 higher than normal on their To Hit rolls during their next Activation (rolls of 6+ still count as Critical Hits).' },
    { name: 'Demonic Hate', text: 'Sweeping Club - Oni change targets each turn, and when making a Melee Attack, use their full Combat against each adjacent Hero.', stats: { combat: 3, set: { meleeToHit: '5+' }, xp: 5 } },
  ],
  Harionago: [
    { name: 'Harionago', text: 'Use the standard Harionago Enemy.' },
    { name: 'Yuki-Onna', text: 'Blizzard - (Weather) At the start of its Activation, every Hero on the same and adjacent Map Tiles takes a number of Hits equal to their Initiative.\nFrozen Kiss - (Spell) Yuki-Onna Melee To Hit rolls of 6+ ignore Defense.', loses: ['Animated Hair', 'Barbed Hooks'] },
    { name: 'Futakuchi-Onna', text: 'Pulled In - For each Wound a Hero takes from the Animated Hair ability, that model is moved 1 space along the shortest path toward the Futakuchi-Onna.\nVicious Second Mouth - While adjacent to the Futakuchi-Onna, Heroes take +1 Damage each from ANY Hits they take.', loses: ['Barbed Hooks', 'Spectral Horror'] },
    { name: 'Onryo', text: "Flowing Water - Its Move is a Peril Die.\nVengeful Water Spirit - The Onryo's Melee To Hit rolls of 6+ ignore Defense and Armor, and also cause 1 Corruption Hit to the target.", loses: ['Barbed Hooks'], stats: { combat: -1, meleeDamage: 1, keywords: ['Sinister'] } },
  ],
  'Living Statue': [
    { name: 'Stone', text: "Solid Stone (Tough) - Immune to Critical Hits, Burning Markers, and any Damage from an Attack using a Fire Item, Spell, or Ability.\nSmash - This Enemy's Melee To Hit rolls of 6+ ignore Defense (this replaces the Grab ability).", loses: ['Grab'] },
    { name: 'Wood', text: 'Flammable - Defense 0 against any Attack using a Fire Item, Spell, or Ability.\nRegeneration (3) - Heals 3 Wounds at the start of each turn.', stats: { initiative: 2, combat: 1, health: -10 } },
    { name: 'Metal', text: 'Iron Skin - Armor 5+.\nJagged Metal - For every full 5 Damage a Hero does to this Enemy while in an adjacent space (after Armor), place a Bleeding marker on that Hero.' },
  ],
  'Elemental Dragon': [
    { name: 'Earth Dragon', text: 'Acid Breath - Elemental Attack (from Dragon Magik): pick a Random Hero within 4 spaces and use the Flame Template. Every Hero touched takes 3 Hits that do 2 Damage each and ignore Armor.', stats: { health: 10, keywords: ['Earth'] } },
    { name: 'Water Dragon', text: 'Rushing Tide - +1 Damage on its Combat Hits against Heroes with Lore 2 or less.\nTsunami - Elemental Attack (from Dragon Magik): all Heroes within 3 spaces are swept back. Starting with those furthest away, move each one D3 spaces directly away. A Hero who would hit a wall or another model stops in the last open space and takes D3+1 Wounds, ignoring Defense.', stats: { keywords: ['Water'] } },
    { name: 'Wind Dragon', text: 'Typhoon - Elemental Attack (from Dragon Magik, Weather): during their next Activation, all Heroes starting on the same and adjacent Map Tiles are -2 Move and -1 on their To Hit rolls (natural rolls of 6+ may still count as Critical Hits).', stats: { initiative: 1, keywords: ['Wind'] } },
    { name: 'Fire Dragon', text: 'Fire Scales - Immune to Burning markers and to Damage from Spells and Attacks that are Keyword Fire.\nFire Breath - Elemental Attack (from Dragon Magik): pick a Random Hero within 4 spaces and use the Flame Template. Every Hero touched must pass an Agility 6+ test or gain D3 Burning markers.', stats: { keywords: ['Fire'] } },
    { name: 'Void Dragon', text: 'Void Magik Storm - Roll a D6 at the start of its Activation. On 1 or 2 it casts an additional Dragon Magik Spell this turn.\nVoid Lightning - Elemental Attack (from Dragon Magik): one Random Hero within 6 spaces takes D6 Wounds, ignoring Defense. All other Heroes within 2 spaces of them take 1 Wound, ignoring Defense.', stats: { keywords: ['Void'] } },
  ],
};
export const FEUDAL_GANGS = [
  { name: "The Spider's Legion", text: 'Venom Blades - Whenever a Hero takes 1 or more Wounds from Feudal Bandit Combat Hits, they also gain 1 Poison marker.', stats: { defense: 1, xp: 10, bounty: 25, keywords: ['Myth', 'Undead', 'Arachnus'] } },
  { name: 'Men of the Dragon', text: 'Burning Blades - Heroes may not Re-roll their Defense rolls for Combat Hits from Feudal Bandits.', stats: { health: 2, xp: 10, bounty: 15, keywords: ['Dragon Army'] } },
  { name: "The Shogun's Enforcers", text: 'Field Armor - Armor 6+.\nRegeneration (2) - Heals 2 Wounds at the start of each turn.\nBounty - 1 Dark Stone each. Add it by hand.', stats: { combat: 1, keywords: ['Takobake'] } },
  { name: 'Nobuhara Slavers', text: 'Tough - Immune to Critical Hits.\nFear (1) - A Hero starting their Activation adjacent takes 1 Horror Hit.', stats: { xp: 5, bounty: 30, keywords: ['Nobu'] } },
  { name: 'Swords of Black Bay', text: 'Pirate Blades - Feudal Bandit Combat Hits ignore Armor.\nThieves - Whenever a Hero takes 1 or more Wounds from Feudal Bandit Combat Hits, they must also lose D6 x $25.', stats: { initiative: 2, xp: 5, bounty: 25 } },
];
const STORM_LORDS = [
  { name: 'Wind', text: 'Whirlwind - (Spell) Adjacent Heroes are -1 on their To Hit rolls (natural rolls of 6+ may still count as Critical Hits). This replaces Lightning Bolts.', loses: ['Lightning Bolts'], stats: { health: 8, combat: 2 } },
  { name: 'Lightning', text: "Arcing Bolts - +2 Shots with its Lightning Bolts ability.\nElectrical Shock - Any Hero with an Item equipped that gives them Armor is -1 Defense against this Enemy's Attacks.", stats: { health: 6, initiative: 4, shots: 2 } },
  { name: 'Thunder', text: 'Thunder Armor - Armor 5+.\nThunder Clap - (Spell) At the start of its Activation, every Hero within 4 spaces takes 1 automatic Hit that does D8 Damage, and is moved 1 space directly away from this Enemy. A Hero may make a Strength 5+ test to avoid moving. This replaces Lightning Bolts.', loses: ['Lightning Bolts'], stats: { health: 12 } },
  { name: 'Rain', text: 'Endurance (3) - Cannot take more than 3 Wounds from any single Hit (extra Damage is wasted).\nRain Storm - (Weather) Heroes on the same Map Tile may not use Items, Abilities, or Spells that have Keyword Fire. All models on the same Map Tile are immune to Burning markers.', stats: { health: 4, combat: 1 } },
];
const MEMORIES = [
  { name: 'The Last Stand', text: 'Stand Against Time - The Hold Back the Darkness roll needs to be 1 higher to succeed.\nDesperate Fight - Any time the Hold Back the Darkness roll is failed (not on Depth Events), all Shadow Wraiths Activate twice during the current turn.', stats: { xp: 10 } },
  { name: 'Insatiable Greed', text: '"It\'s Mine!" - Any time a Hero takes 1 or more Wounds from Shadow Wraith Attacks during the turn, they must also discard $100 or 1 Dark Stone shard.\nAll That Glitters - Shadow Wraiths prioritize Targets based on the Hero with the most Gold (not including Item values).' },
  { name: 'Revenge', text: 'Bottomless Hate - Shadow Wraiths gain +1 Combat (or +1 Shot if armed with a Ranged Attack) at the start of each Fight round. This adds up from turn to turn.\nRegeneration (2) - Heals 2 Wounds at the start of each turn.', stats: { xp: 5 } },
  { name: 'Lust for Power', text: '"Only Now Do You Understand..." - Shadow Wraith Attacks are +X Damage where X is equal to the Target\'s Hero Level.\n"You\'re No Match" - Shadow Wraiths prioritize Targets based on the highest Hero Level. If tied, by which Hero has the most XP.', stats: { xp: 5 } },
  { name: 'Unfinished Business', text: '"Get Out of My Way!" - Shadow Wraiths change targets each turn.\n"It Must Be Here Somewhere!" - At the end of each Shadow Wraith\'s move, draw a Scavenge card for it. Chilling Dread or Emerging Darkness: draw the card it names. Something Shiny: that Wraith heals D6 Wounds, and all removed cards go back in the deck. Anything else: remove the card, and that Wraith does +3 Damage on all its Attacks this turn.' },
];
const RELICS = [
  { name: 'Shadow Blade', text: "Shadow Edge - This model's Combat Hits ignore Armor.", stats: { combat: 1 } },
  { name: "Death's Lantern", text: "Grim Light - Each Enemy on the same and adjacent Map Tiles as the Shadow Wraith has +1 Health.\nHold Back the Living - At the start of the Shadow Wraith's Activation each turn, roll 2D6. If the roll is equal to or greater than the number at the bottom of the Stage of the Depth Track the Darkness is in, every Hero takes 1 Corruption Hit. On doubles, trigger that Depth Event instead." },
  { name: "Deadman's Pistol", text: 'Shootout\nDeadman\'s Pistol - Ranged Attack: Range 8, Shots 2, Damage D6. Ranged To Hit rolls of 6+ ignore Defense. After attacking the main Target, makes an additional full Ranged Attack against one other Random Hero within Range (or D3 other Heroes if Brutal).', stats: { initiative: 1 }, ranged: { range: 8, shots: 2, damage: 'D6' } },
];
const memory = (name) => MEMORIES.find((c) => c.name === name), relic = (name) => RELICS.find((c) => c.name === name);
const SPECTRES = [
  { name: 'Valentina De La Rosa, Swashbuckler', with: [memory('Insatiable Greed')], text: 'Cutlass - Her Melee To Hit rolls of 6+ ignore Defense and Armor.\nPirate\'s Pistol - At the end of her Move, makes a free Ranged Attack at a Random Hero: Range 5, Shots 3, Damage 3.', loses: ['Relics of Death', 'Soul Drain'], stats: { xp: 5 } },
  { name: 'Shenmo Tanaka, The Headless Samurai', with: [memory('The Last Stand'), relic('Shadow Blade')], loses: ['Relics of Death'], text: 'Headless Fury - Gains 1 Fury Token for each of his Combat Hits that does 1 or more Wounds to a Hero. When he has 5 or more Fury, discards them and every Hero on his Map Tile takes D6 Wounds (or 2D6 if Brutal), ignoring Defense.', stats: { health: 12 } },
  { name: 'Hoki Anno, The Demon Sorceress', with: [], loses: ['Relics of Death', 'Fear'], text: 'Demon Magik - Roll a D6 at the start of her Activation each turn. 1-3 Demon Bolt (Spell): at the end of her move, a free Ranged Attack at a Random Hero, Range 8, Shots 2, Damage 3, ignores Defense. 4-5 Burning Eyes (Spell): draw a Darkness card. 6 Void Burn (Spell): every Hero takes D3 Corruption Hits.' },
  { name: 'Constable Ludlow, The Night Watchman', with: [memory('Unfinished Business'), relic("Death's Lantern")], loses: ['Relics of Death', 'Fear'], text: 'Terror (2) - A Hero starting their Activation on the same Map Tile takes 2 Horror Hits.\nLondon Fog - When Constable Ludlow enters play, immediately play the Forest of the Dead Encounter A Cold Fog. It is removed from play when he is defeated.', stats: { xp: 5 } },
  { name: 'Rami Ka, Tainted High Priest', with: [memory('Lust for Power')], loses: ['Relics of Death', 'Soul Drain'], text: 'Dark Stone Khopesh Blades - His Melee To Hit rolls of 6+ add a Bleeding marker to the Target if not saved, in addition to the normal Damage.', stats: { combat: 2, initiative: -1, perHero: 2 } },
  { name: 'Irasmus Bane, Betrayed Gunfighter', with: [memory('Revenge'), relic("Deadman's Pistol")], loses: ['Relics of Death'], text: "Aces High - Starts the Fight with 6 Deadman's Shot Tokens. Any time he rolls a 1 on a Ranged To Hit roll, he discards a token and changes that roll to a 6 instead.", stats: { initiative: 2, xp: 5 } },
];
const BANNERS = [
  { name: 'Banner of the Damned', text: 'Army of the Damned - Any time an Enemy model takes 4 or more Wounds from a single Hit (after any Defense and Armor), roll a D6. On the roll of 1, draw a Growing Dread card. On the roll of 2 or 3, draw a Darkness card.' },
  { name: 'Banner of Despair', text: 'Bottomless Despair - All Heroes are -1 on their Willpower tests (natural rolls of 6+ always succeed).' },
  { name: 'Banner of Unyielding Fury', text: 'Endless Ranks of the Dead - At the start of each turn of the Fight, add D3-1 Dishonored Dead Enemies to the Fight, in Ambush. For each new model that cannot be placed, move the Darkness 1 space forward on the Depth Track instead.' },
  { name: 'Banner of Gahari Sen', text: 'Wrath of the Dragon King - All Enemies are +1 Combat, +5 XP and gain Keyword Dragon Army. Change the other groups by hand.', stats: { combat: 1, xp: 5, keywords: ['Dragon Army'] } },
];
const DEATH_RELICS = [
  { name: 'The Undying Urn', text: 'The Undying Urn - At the start of its Activation each turn, the Oni Warlord casts a Shadow Magik Spell. This is in addition to its normal Attack.' },
  { name: 'Bottomless Sack', text: 'Bottomless Sack - Whenever a Hero takes 1 or more Wounds from Oni Warlord Combat Hits, roll a D6. On 1 or 2 they must choose an Item or Side Bag Token to place on this card. It cannot be used while here. At the end of the Fight everything here is returned. If the Mission is failed during the Fight, first roll a D6 for each (no Grit): on a 1 it is discarded instead.' },
  { name: "Shiro's Clay Pot", text: "Shiro's Clay Pot - Heroes starting their Activation inside the Clay Pot (Slave Cage) take a Bleeding marker.", stats: { initiative: -2, health: 10 } },
  { name: 'Soul Net', text: 'Soul Net - Adjacent Heroes need to roll 1 higher than normal on their To Hit rolls (6+ may still count as Critical Hits).' },
];
const ONI_LEGENDS = [
  { name: 'Yurei Oni', with: ['deathRelic'], text: 'Regeneration (2) - Heals 2 Wounds at the start of each turn.', stats: { keywords: ['Soulless'] } },
  { name: 'To Dai', loses: ['Slave Cage'], text: 'Death Cage - (Replaces Slave Cage) Whenever the Hold Back the Darkness roll is failed, draw a Low Threat to add to the Fight. These new Enemies gain Keyword Undead and are +1 Combat and +2 Health.', stats: { defense: 1, combat: 2, damage: -2, health: -10, xp: 5 } },
  { name: 'Akuma-Oki', text: 'Ruthless Slave Master - Heroes must use Cunning instead of Agility to avoid being thrown into the Slave Cage.\nNobu Slave Army - Comes into play with D3 Low Threats. All non-Oni Enemies gain Keyword Nobu, and are +1 Combat and +2 Damage, but are -1 Defense. Add them by hand.', stats: { perHero: 10, combat: 1, keywords: ['Ancient', 'Nobu'] } },
];
export const TAKOBAKE_TRAITS = [
  { name: 'Fierce Loyalty', text: 'Fierce Loyalty - Whenever a Takobake Enemy model is killed, cancel all remaining Hits and Damage that have yet to be resolved from that Attack.' },
  { name: 'Dark Stone Enhanced', text: 'Dark Stone Enhanced - Every Takobake Enemy Group comes into play with a Peril Die of Dark Stone shards on their Enemy Record Sheet. Whenever a Takobake Enemy would take any amount of Damage from a Hit, remove 1 Dark Stone from their Record Sheet and reduce the Damage by 3.' },
  { name: "Shogun's Power", text: 'Fear (1) - A Hero starting their Activation adjacent takes 1 Horror Hit.\nCrushing Will - While on the same Map Tile as one or more Takobake Enemies, a Hero is -1 to their Willpower rolls.' },
  { name: 'Mutated Legions', text: 'Mutated Legions - At the start of each Turn, roll a D3+1. Every Takobake Enemy in play immediately Heals that much Damage and adds that much Damage to all of their Attacks this Turn.' },
  { name: 'Ruthless Ambition', text: 'Ruthless Ambition - Once per Attack, Takobake Enemies Re-roll all of their To Hit rolls of 1, adding +1 to the rolls.' },
];

/** The decks a Threat card or an Enemy sheet tells you to draw from. `auto` finds them by the sheet's own ability. */
export const ENEMY_DECKS = {
  ...VALLEY_ENEMY_DECKS, ...RIVAL_DECKS, troll: { name: 'Troll Trait', cards: TROLL_TRAITS }, hideous: { name: 'Hideous Mutation', cards: HIDEOUS_MUTATIONS },
  cobarri: { name: 'Cobarri Trait', cards: MISSION_PACK_TRAITS['Cobarri Headhunters'] }, prometheon: { name: 'Prometheon Trait', cards: MISSION_PACK_TRAITS['Prometheon Defenders'] }, monarchy: { name: 'Iron Swords Trait', cards: MISSION_PACK_TRAITS['Monarchy Iron Swords'] },
  gang: { name: 'Infamous Feudal Bandit Gangs', cards: FEUDAL_GANGS }, storm: { name: 'Raijin Storm Lord', cards: STORM_LORDS },
  memory: { name: 'Haunted Memory', cards: MEMORIES }, relic: { name: 'Wraith Relic', cards: RELICS, auto: /^Relics of Death/ }, spectre: { name: 'Legendary Spectre', cards: SPECTRES },
  banner: { name: 'Banner of the Dead', cards: BANNERS, auto: /^Banner of the Dead/ }, deathRelic: { name: 'Oni Death Relic', cards: DEATH_RELICS }, oniLegend: { name: 'Legendary Oni Warlord', cards: ONI_LEGENDS },
  harionago: { name: 'Harionago Trait', cards: FORTRESS_TRAITS.Harionago }, statue: { name: 'Living Statue Trait', cards: FORTRESS_TRAITS['Living Statue'] }, dragon: { name: 'Elemental Dragon Trait', cards: FORTRESS_TRAITS['Elemental Dragon'] },
};

/* ---- cards drawn during a Fight ---- */
export const CONJURED_SPIRITS = [
  { id: 'spirit_blind_beggar', name: 'The Blind Beggar', rules: [p('Every Hero on the same Map Tile as a Summoner chooses one.'), act('Pay in Gold', 'Lose D3 x $100.'), act('Pay in Dark Stone', 'Lose 1 Dark Stone.')], mastery: 'D6 x $100 or D3 Dark Stone instead.', masteryRules: [p('Every Hero on the same Map Tile as a Summoner chooses one.'), act('Pay in Gold', 'Lose D6 x $100.'), act('Pay in Dark Stone', 'Lose D3 Dark Stone.')] },
  { id: 'spirit_hateful_imp', name: 'Hateful Imp', rules: [p('Place this card on one Random Hero. While it is attached that Hero may not use Grit. At the start of their Activation each turn they may make a Spirit 6+ test to discard it. Discard it when there are no Summoners on the board, if KO\'d, or at the end of the Adventure.')], mastery: 'The Hero with the Imp may not Heal Wounds or Sanity either.' },
  { id: 'spirit_mischievous_spectres', name: 'Mischievous Spectres', rules: [act('Heroes on the same Map Tile as a Summoner', 'Cunning 4+.'), p('If failed, discard one Side Bag Token, or a Gear or Artifact card.')], mastery: 'This is now a Cunning 5+ test.', masteryRules: [act('Heroes on the same Map Tile as a Summoner', 'Cunning 5+.'), p('If failed, discard one Side Bag Token, or a Gear or Artifact card.')] },
  { id: 'spirit_countless_dead', name: 'Countless Dead', rules: [p('Every Hero within 4 spaces of a Summoner takes 1 Hit for each point of Health they have left. Tap once for each.'), act('For each Health left', 'Take 1 Hit.')], mastery: 'They also take 1 Horror Hit for each point of Sanity they have left.', masteryRules: [p('Every Hero within 4 spaces of a Summoner takes 1 Hit for each point of Health they have left.'), act('For each Health left', 'Take 1 Hit.'), act('The same Heroes', 'Take Horror Hits equal to your current Sanity.')] },
  { id: 'spirit_formless_hate', name: 'Formless Hate', rules: ['Draw a Darkness card.'], mastery: 'In addition, draw a Growing Dread card and play it immediately.', masteryRules: ['Draw a Darkness card. Draw a Growing Dread card.', p('Play that Growing Dread card immediately.')] },
  { id: 'spirit_bound_by_evil', name: 'Bound by Evil', rules: [p('At the end of this turn, if at least one Summoner is still on the board, draw a Low Threat card to Ambush Attack. No Loot is drawn for this new Threat card at the end of the Fight.')], mastery: 'Draw a Med Threat card instead.' },
  { id: 'spirit_crying_child', name: 'The Crying Child', rules: [p('All Heroes on the same Map Tile as a Summoner are -1 on their To Hit rolls during their next Activation, and cannot get Critical Hits (natural rolls of 6+ always Hit).')], mastery: 'Now -2 To Hit instead.' },
  { id: 'spirit_shadowman', name: 'The Shadowman', rules: [p('Every Hero takes a number of Hits equal to their Lore Skill.'), act('For each point of Lore', 'Take 1 Hit that does 2 Damage.')], mastery: 'These Hits are -1 Defense and ignore Armor.', masteryRules: [p('Every Hero takes a number of Hits equal to their Lore Skill. They are -1 on the Defense rolls.'), act('For each point of Lore', 'Take 1 Hit that does 2 Damage, ignoring Armor.')] },
];
export const SPIDER_MAGIK = [
  { id: 'spider_web', name: "The Spider's Web", copies: 2, rules: [act('For each Webbed marker you have', 'Take 1 Wound, ignoring Defense.'), act('Heroes with no Webbed markers', 'Gain 1 Webbed marker.')], mastery: 'Also take 1 Sanity Damage for each Webbed marker, ignoring Willpower.', masteryRules: [act('For each Webbed marker you have', 'Take 1 Wound, ignoring Defense. Take 1 Sanity Damage, ignoring Willpower.'), act('Heroes with no Webbed markers', 'Gain 1 Webbed marker.')] },
  { id: 'spider_hatchlings', name: 'Hatchlings', rules: [p('Add D6 Void Spider Enemies to the Fight, in Ambush. These new Enemies do not Activate this turn.')], mastery: 'D6+3 Void Spiders instead.' },
  { id: 'spider_scurry', name: 'Scurry', rules: [p('The Spellcaster immediately heals D6 Wounds.')], mastery: 'D6+3 Wounds instead.' },
  { id: 'spider_mesmerize', name: 'Mesmerize', rules: [p("Until the start of the Spellcaster's next Activation, all Heroes are -1 on their To Hit rolls assigned to this model (natural rolls of 6+ may still count as Critical Hits).")], mastery: 'Now -2 instead.' },
  { id: 'spider_black_widow', name: 'Black Widow', rules: [p("Until the end of the turn, all of the Spellcaster's Attacks are +2 Damage each.")], mastery: '+3 Damage each instead.' },
  { id: 'spider_bewitched', name: 'Bewitched', rules: ['Random Hero: Spirit 6+.', p('If failed, that Hero loses their next Activation.')], mastery: 'This now targets all Heroes instead.', masteryRules: ['Each Hero: Spirit 6+.', p('Each Hero who failed loses their next Activation.')] },
  { id: 'spider_venom_blast', name: 'Venom Blast', rules: [p('A Ranged Attack at a Random Hero within Line of Sight: Range 8, Shots 1. If it Hits, use the buttons below.'), act('Hit', 'Take 1 Hit that does D8 Damage.'), act('Took 1 or more Wounds from it', 'Gain D3 Poison markers.')], mastery: 'Now Shots 2.' },
];
export const DRAGON_MAGIK = [
  { id: 'dragon_whipping_winds', name: 'Whipping Winds', rules: [p("(Weather) Every Hero on the same and adjacent Map Tiles as the caster is -1 Agility and -1 Initiative until the start of the caster's next Activation.")] },
  { id: 'dragon_death_touch', name: 'Death Touch', rules: [p('One Random Hero within 3 spaces takes 1 Hit that does Damage equal to 4 times their Hero Level (Level 3 takes 12).')] },
  { id: 'dragon_elemental_attack', name: 'Elemental Attack', copies: 2, rules: [p("The caster immediately makes a Free Attack using the Elemental Attack on its Trait card. Sho-Riu draws a Random Elemental Dragon Trait and uses that one.")] },
  { id: 'dragon_iron_scales', name: 'Iron Scales', rules: [p("Until the start of the caster's next Activation, it gains Armor 5+.")] },
  { id: 'dragon_terror_from_the_sky', name: 'Terror from the Sky', rules: [p("Every Hero adjacent to the caster takes 1 Hit with Damage equal to the caster's current Initiative.")] },
];
export const RED_RONIN_TACTICS = [
  { id: 'ronin_1_taunt', name: 'Taunt (1 Fury)', rules: [act('The target Hero', 'Take 3 Horror Hits.')], mastery: 'These Horror Hits do 2 Sanity Damage each.', masteryRules: [act('The target Hero', 'Take 3 Horror Hits that do 2 Sanity Damage each.')] },
  { id: 'ronin_2_slice', name: 'Ronin Slice (2 Fury)', rules: [p('The target takes D3 extra Combat Hits that are +1 Damage each. The Red Ronin gains no Fury from these Hits.')], mastery: 'D6 Hits instead.' },
  { id: 'ronin_3_thunder_smash', name: 'Thunder Smash (3 Fury)', rules: [act('Every Hero within 3 spaces of the Red Ronin', 'Take 2 Hits.'), p('Each Hit does Damage equal to the Hero Party Level.')], mastery: '3 Hits instead.', masteryRules: [act('Every Hero within 3 spaces of the Red Ronin', 'Take 3 Hits.'), p('Each Hit does Damage equal to the Hero Party Level.')] },
  { id: 'ronin_4_red_rage', name: 'Red Rage (4 Fury)', rules: [p('The Red Ronin Heals 2 Wounds and is +2 Combat during his next Activation.')], mastery: 'Heals D6 Wounds and is +D6 Combat instead.' },
  { id: 'ronin_5_brutal_cut', name: 'Brutal Cut (5 Fury)', rules: [p('The target takes 1 more Combat Hit. If it would do 1 or more Wounds, use the button instead.'), act('The target Hero', 'Roll once on the Injury chart.')], mastery: 'The Hero rolls only a single D8 on the Injury chart instead of 2D6.' },
];
export const TAKOBAKE_TACTICS = [
  { id: 'samurai_swirling_slash', name: 'Swirling Slash', rules: [p('Replaces the initial Hit. Every Hero adjacent to the Attacker takes 1 Combat Hit, and is -1 on the Defense roll.')], mastery: '-2 on the Defense rolls instead.' },
  { id: 'samurai_tentacle_choke', name: 'Tentacle Choke', rules: [p('Replaces the initial Hit. The Hero makes a Strength 6+ or Agility 6+ test (their choice).'), act('Failed', 'Take Peril Die Wounds, ignoring Defense and Armor.'), p('Failed: they also lose their next Activation.')], mastery: '2 Peril Dice Wounds instead.', masteryRules: [p('Replaces the initial Hit. The Hero makes a Strength 6+ or Agility 6+ test (their choice).'), act('Failed', 'Take Peril Die Wounds, ignoring Defense and Armor. Take Peril Die Wounds, ignoring Defense and Armor.'), p('Failed: they also lose their next Activation.')] },
  { id: 'samurai_chop', name: 'Chop, Chop, Chop', rules: [p('The Hero takes an extra D3 Combat Hits on top of the initial Hit. If a natural 6 is rolled for the number of extra Hits, play this Battle Tactic again.')], mastery: 'D6 extra Combat Hits instead.' },
  { id: 'samurai_unstoppable_slice', name: 'Unstoppable Slice', rules: [p('This Hit ignores Defense, Armor, Cover, and Endurance, and is +2 Damage for each Elite ability the attacker has.')], mastery: 'The target Hero also gains a Bleeding marker.', masteryRules: [p('This Hit ignores Defense, Armor, Cover, and Endurance, and is +2 Damage for each Elite ability the attacker has.'), act('The target Hero', 'Gain 1 Bleeding marker.')] },
  { id: 'samurai_hand_of_the_shogun', name: 'Hand of the Shogun', rules: [p('Replaces the initial Hit. Every Takobake Enemy Heals Wounds equal to its Regeneration ability.'), act('The target Hero does not discard a Dark Stone', 'Draw a Growing Dread card.'), act('The target Hero cancels it', 'Lose 1 Dark Stone.')], mastery: 'All Takobake Enemies on the board also gain +2 Health until the end of the Fight.' },
  { id: 'samurai_powerful_kick', name: 'Powerful Kick', rules: [p('On top of the initial Hit, the target is knocked back D3 spaces directly away.'), act('They hit another model or a Wall', 'Take D8 Wounds, ignoring Defense.')], mastery: 'Knocked back D6 spaces instead.' },
  { id: 'samurai_deadly_slice', name: 'Deadly Slice', rules: [p('If this Hit would do 1 or more Wounds, it does no Damage. Instead the Hero rolls once on the Injury chart using D6+3. That Injury lasts until the end of the Adventure.')], mastery: 'The Injury roll is D6+1 instead. If the Hero is killed by this, they are dead.' },
  { id: 'samurai_dark_stone_rage', name: 'Dark Stone Rage', rules: [p('This Hit does double the normal Damage. If the target has Strength 2 or less, triple instead.')], mastery: 'Triple Damage if the target has Strength 4 or less.' },
];
export const TASKMASTER_COMMANDS = [
  { id: 'command_pile_on', name: '"Pile On!"', rules: [p('All Enemies are +2 Move and may move through other models during their next Activation.')] },
  { id: 'command_whip_lash', name: 'Whip Lash', rules: [p('One other Random Large size or smaller Enemy within 3 spaces of the Taskmaster takes D3 Wounds, ignoring Defense. Then all Enemies are +1 Combat/Shot during their next Activation.')] },
  { id: 'command_fight_you_dogs', name: '"Fight, You Dogs!"', rules: [p('All Enemies are +2 Damage on their Attacks during their next Activation.')] },
  { id: 'command_no_retreat', name: '"No Retreat!"', rules: [p('Every Enemy Heals a number of Wounds equal to the Hero Party Level.')] },
  { id: 'command_get_up', name: '"Get Up!"', rules: [p('Pick one other Random Enemy Group that is Large size or smaller and not Legendary. Place D3 new models of it (or just 1 if Large) in empty spaces adjacent to the Taskmaster. They Activate normally with their group.'), act('A model could not be placed, or there is no group to pick', 'Move the Darkness 1 space forward.')] },
];
export const VILE_PLAGUES = [
  { id: 'plague_blistering_skin', name: 'Blistering Skin', rules: [act('Start of each turn: Heroes with an Undead model or Corpse Token on their Map Tile', 'Take D3 Wounds, ignoring Defense and Armor.'), p('Discard if there are no Undead or Corpse Tokens on the board.')] },
  { id: 'plague_withering_madness', name: 'Withering Madness', rules: [p('When drawn, every Hero with an Undead model or Corpse Token on the same or an adjacent Map Tile rolls once on the Madness chart using D6+3. Allies take D8 Sanity Damage instead, ignoring Willpower. When there are no Undead or Corpse Tokens left, discard this card and remove any Madness it caused.')] },
  { id: 'plague_void_pox', name: 'Void Pox', rules: [p('At the start of each turn, every Hero rolls a D6 for every Undead or Void model and every Corpse Token on their Map Tile.'), act('For each roll of 1', 'Take 1 Wound, ignoring Defense and Armor. Take 1 Sanity Damage, ignoring Willpower.'), p('Discard if there are no Undead, Void or Corpse Tokens on the board.')] },
  { id: 'plague_burning_blindness', name: 'Burning Blindness', rules: [p('Every Hero with an Undead model or Corpse Token on their Map Tile is -1 on all To Hit rolls (natural rolls of 6+ may still count as Critical Hits). Discard if there are no Undead or Corpse Tokens on the board.')] },
  { id: 'plague_wretched_rust', name: 'Wretched Rust', rules: [p('At the start of each turn, every Hero with a Corpse Token within 2 spaces chooses one Item they carry that has 1 or more Weight and rolls a D6. On a 1, discard that Item. Discard if there are no Undead or Corpse Tokens on the board.')] },
];
export const BLADE_MASTER_TACTICS = [
  { id: 'blade_disarm', name: 'Disarm', rules: [p("Every Hero that takes 1 or more Wounds from the Blade Master's Attacks this turn chooses one Item they hold in one or two hands. It is un-equipped, and may not be equipped again until the Hero starts their Activation not adjacent to the Blade Master.")] },
  { id: 'blade_master_stroke', name: 'Master Stroke', rules: [p("Heroes are -1 to their Defense rolls against the Blade Master's Attacks this turn.")] },
  { id: 'blade_spiral_strike', name: 'Spiral Strike', rules: [act('Every Hero adjacent to the Blade Master', 'Cunning 5+. If passed, gain 5 XP. If failed, take D8 Hits that do 2 Damage each.')] },
  { id: 'blade_swirling_shield', name: 'Swirling Shield', rules: [p("Until the start of the Blade Master's next Activation, he gains Cover 4+ (each Hit he would take is prevented on the D6 roll of 4+).")] },
  { id: 'blade_four_armed_slice', name: 'Four-Armed Slice', rules: [act('One Random Hero adjacent to the Blade Master', 'Agility 6+. If passed, gain 10 XP. If failed, take D8 Wounds, ignoring Defense and Armor.'), p('Cover does not help against it.')] },
];
export const COURT_VOID_MAGIK = [
  { id: 'void_building_energy', name: 'Building Energy', copies: 2, text: 'Remains in Play. Discard this card when the next non-Chant Void Spell is cast. That Spell is cast at D3 Spell Levels higher than normal.\nIf that would be higher than the max Spell Level, use the max, and every Keyword Magik model on the board also takes D6 Wounds, ignoring Defense.' },
  { id: 'void_arcing_void_blast', name: 'Arcing Void Blast', text: 'Level 1: The closest Hero takes 3 Hits that do 2 Damage each. All other Heroes within 2 spaces of them take 1 Hit that does 2 Damage.\nLevel 2: The first target takes a Peril Die of Hits and the other Heroes 2 Hits each.\nLevel 3: These Hits do 3 Damage each instead.\nLevel 4: These Hits do 4 Damage each instead.' },
  { id: 'void_ghostly_form', name: 'Ghostly Form', text: 'Level 1: All Enemies have Armor 6+ for the rest of this turn, and until the end of next turn.\nLevel 2: Armor 5+ instead.\nLevel 3: Armor 4+ instead.\nLevel 4: Armor 3+ instead.' },
  { id: 'void_peeling_flesh', name: 'Peeling Flesh', text: 'Level 1: Every Hero on the same Map Tile as the Spellcaster gains a Bleeding marker.\nLevel 2: They also take D3 Corruption Hits.\nLevel 3: D3 Bleeding markers and D3 Corruption Hits instead.\nLevel 4: D3 Bleeding markers and D6 Corruption Hits instead.' },
  { id: 'void_courts_judgment', name: "The Court's Judgment", text: "Until the start of the Spellcaster's next Activation:\nLevel 1: Heroes may not use Ability Tokens (Ki, Fury, etc.).\nLevel 2: Also may not use Side Bag Tokens.\nLevel 3: Also may not use Grit.\nLevel 4: Also may not Heal in any way." },
  { id: 'void_eldritch_light', name: 'Eldritch Light', text: 'Level 1: All Heroes are -1 on their To Hit rolls during their next Activation (natural rolls of 6+ may still count as Critical Hits).\nLevel 2: Heroes also may not get Critical Hits.\nLevel 3: -2 on To Hit rolls and no Critical Hits.\nLevel 4: Only Hit on natural rolls of 6+, and no Critical Hits.' },
  { id: 'void_void_eruption', name: 'Void Eruption', text: 'Level 1: Pick a Random Hero within Line of Sight and draw a straight line to them. Every non-Void model in a space touched by the line takes 3 Hits that do D6 Damage each.\nLevel 2: D6+2 Damage each instead.\nLevel 3: 5 Hits each instead.\nLevel 4: 10 Hits each instead, and the Spellcaster takes a Peril Die of Wounds, ignoring Defense.' },
];
export const ONI_SHADOW_MAGIK = [
  { id: 'shadow_rampage', name: 'Rampage', rules: [p('The Spellcaster doubles its Move and Combat this turn. For each To Hit roll of 1, cancel one of its other successful Hits on the target (starting with the lowest rolls that Hit).')] },
  { id: 'shadow_boiling_blood', name: 'Boiling Blood', rules: [p('Every Hero within D6 spaces of the Spellcaster chooses one.'), act('Discard a Grit', 'Lose 1 Grit.'), p('That Hero is +1 Combat during their next Activation.'), act('Take the Hits: for each Health left', 'Take 1 Hit.')] },
  { id: 'shadow_army_of_shadows', name: 'Army of Shadows', rules: ['Each Hero: Strength 5+. If passed, gain 10 XP.', p('If failed: -1 Damage on all of your Attacks during your next Activation.')] },
  { id: 'shadow_consume_soul', name: 'Consume Soul', rules: [act("Heroes on the Spellcaster's Map Tile", 'Spirit 5+. If passed, remove 1 Corruption Point.'), p('If failed, for each die that does not show a 5+, take Wounds equal to your Hero Level, ignoring Defense.')] },
];

// The small decks some Enemies draw from in a Fight, read off Bryan's scans.
//   rules    carried out by CardActions (see encounters/encounterRules.js)
//   mastery  the red box at the foot of a Serpent Magik card, and its own rules
//   text     cards that are only read out
import { BLADE_MASTER_TACTICS, CONJURED_SPIRITS, COURT_VOID_MAGIK, DRAGON_MAGIK, ONI_SHADOW_MAGIK, RED_RONIN_TACTICS, SPIDER_MAGIK, TAKOBAKE_TACTICS, TASKMASTER_COMMANDS, VILE_PLAGUES } from './fortressCards.js';
import { ARCANE_MAGIK, BATTLE_FORMATIONS, DREAD_PLAGUES } from './valleyCards.js';
import { DARK_SERMONS, MUTATION_DRAWS, unholyFaith } from './scaffordCards.js';
import { PACK_DECKS } from './packDecks.js';
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });

export const SHADOW_MAGIK = [
  { id: 'shadow_grip_of_destruction', name: 'Grip of Destruction', rules: [act("Heroes on the Spellcaster's Map Tile", 'Strength 5+.'), p('If failed: -2 Initiative until the end of the turn, and no moving during your next Activation.')] },
  { id: 'shadow_vicious_shredding', name: 'Vicious Shredding', rules: [act("Heroes on the Spellcaster's Map Tile", 'Agility 5+. If failed, take D6 Hits that do Damage equal to your Hero Level.')] },
  { id: 'shadow_tendrils_of_darkness', name: 'Tendrils of Darkness', rules: [p('Roll dice equal to the current position of the Darkness on the Depth Track. Any Hero may discard a Grit to cancel one of the Growing Dread cards.'), act('A die rolled a 1 (once for each)', 'Draw a Growing Dread card.')] },
  { id: 'shadow_wave_of_death', name: 'Wave of Death', rules: [p("Pick a Random Hero within 5 spaces of the Spellcaster. Place a Hellfire marker in every space on the shortest path to that Hero, including the Hero's own space."), act('Heroes in or next to a space with one of these markers', 'Gain 1 Burning marker.')] },
  { id: 'shadow_flames_of_temptation', name: 'Flames of Temptation', rules: [p('Every Hero places Hellfire markers next to them, one for each Corruption Point they have (1 per space). Then each marker Bounces once, like Dynamite, and erupts.')] },
  { id: 'shadow_dark_betrayal', name: 'Dark Betrayal', rules: [act("Heroes on the Spellcaster's Map Tile or an adjacent one", 'Lore 5+. If passed, remove 1 Corruption Point. If failed, take 1 Corruption Point, ignoring Willpower.')] },
  ...ONI_SHADOW_MAGIK, // from the Oni Warlord box
];

const hexBolt = (mastery) => [act('Random Hero in Line of Sight', `Hex Hits equal to ${mastery ? 'double ' : ''}their current Luck. Each one does D6 Wounds. Save with Willpower, not Defense.`)];
export const SERPENT_MAGIK = [
  { id: 'serpent_savage_assault', name: 'Savage Assault', rules: [p('All Serpentmen gain +2 Combat during their next Activation.')], mastery: 'All Serpentmen gain +3 Combat instead.', masteryRules: [p('All Serpentmen gain +3 Combat during their next Activation.')] },
  { id: 'serpent_puppet_master', name: 'Puppet Master', rules: ['Random Hero: Strength 6+.', p('If failed, that Hero must Attack another Random Hero in Range and Line of Sight with whatever they have equipped (normal To Hit, Damage and Defense). If they have not Activated yet this turn, they lose their Activation.')], mastery: 'That Hero is -1 Strength (minimum 1) for the test.' },
  { id: 'serpent_rapid_regeneration', name: 'Rapid Regeneration', rules: [p('All Serpentmen Heal 3 Wounds each. If Juju Trinkets were Knocked Away, the Shaman gets a Random one back on a D6 roll of 4+.')], mastery: 'All Serpentmen Heal 5 Wounds each instead.', masteryRules: [p('All Serpentmen Heal 5 Wounds each. If Juju Trinkets were Knocked Away, the Shaman gets a Random one back on a D6 roll of 4+.')] },
  { id: 'serpent_maelstrom', name: 'Maelstrom', rules: ['Each Hero: Agility 5+. If failed, take D6 Wounds, ignoring Defense.', p('Each Hero who failed is also Bounced 3 times, like Dynamite.')], mastery: 'The test is Agility 6+.', masteryRules: ['Each Hero: Agility 6+. If failed, take D6 Wounds, ignoring Defense.', p('Each Hero who failed is also Bounced 3 times, like Dynamite.')] },
  { id: 'serpent_ghost_bite', name: 'Ghost Bite', rules: ['Random Hero: Spirit 6+. If failed, take 2D6 Wounds, ignoring Defense.'], mastery: 'If the test is failed, 2 Peril Dice Wounds instead.', masteryRules: ['Random Hero: Spirit 6+.', act('Failed', 'Take Peril Die Wounds, ignoring Defense. Take Peril Die Wounds, ignoring Defense.')] },
  { id: 'serpent_hex_trap', name: 'Hex Trap', rules: [p("Until the Shaman's next Activation, every Hit a Hero does to a Serpentmen model also does 1 Hex Hit to that Hero: 2 Wounds, saved with Willpower instead of Defense.")], mastery: 'These Hex Hits do 3 Wounds each.' },
  { id: 'serpent_hex_bolt', name: 'Hex Bolt', copies: 2, rules: hexBolt(false), mastery: 'Hex Hits equal to double their current Luck.', masteryRules: hexBolt(true) },
];

export const DEADMANS_SHOTS = [
  { id: 'shot_devils_calling', name: "The Devil's Calling", rules: [act('The Hero who was shot', 'Take 1 Hit that does 12 Damage, ignoring Armor.')] },
  { id: 'shot_terror_shot', name: 'Terror Shot', rules: [act('The Hero who was shot', 'Take 2D6 Horror Hits.'), p('This Shot does no Damage.')] },
  { id: 'shot_grip_of_death', name: 'Grip of Death', rules: [act('The Hero who was shot', 'Take D6 Wounds, ignoring Defense.'), p('That Hero is -1 Initiative for their next Activation, or -2 if they are Law, Outlaw or Holy.')] },
  { id: 'shot_rapid_fire', name: 'Rapid Fire', rules: [act('The Hero who was shot', 'Take D6 Hits that do Damage equal to your Hero Level.'), p('These replace the normal Damage.')] },
  { id: 'shot_cursed_bullet', name: 'Cursed Bullet', rules: [p('The Hero who was shot rolls Defense first.'), act('Defense failed', 'Take 3 Wounds. Take 3 Corruption Points, ignoring Willpower.')] },
  { id: 'shot_revenge_from_the_grave', name: 'Revenge From the Grave', rules: [act('The Hero who was shot, and Heroes next to them', 'Take 3 Wounds, ignoring Defense.')] },
];

export const VOID_MAGIK = [
  {"id": "void_void_chant", "name": "Void Chant", "text": "Swaying back and forth, the sorcerer chants in a rhythmic tone of void speech, building in intensity and pitch towards something sinister!\nRemains in Play. Discard this card when the next non-Chant Void Spell is cast - that Spell is cast at 1 higher Spell Level than normal.\nIf the Spell would already be cast at max Spell Level, then an additional Spell is cast with it at its normal Spell Level."},
  {"id": "void_persecution", "name": "Persecution", "text": "Level 1: Every Hero immediately takes 1 Wound for each Corruption Point they have and 2 Wounds for each Mutation they have, ignoring Defense.\nLevel 2: Every Hero also takes 3 Horror Hits.\nLevel 3: Instead, 2 Wounds for each Corruption Point and 3 for each Mutation. Every Hero also takes 3 Horror Hits.\nLevel 4: Instead, 2 Wounds for each Corruption Point and 3 for each Mutation. Every Hero also takes D6 Horror Hits."},
  {"id": "void_disintegration", "name": "Disintegration", "text": "Level 1: One Random Hero must instantly discard 1 Dark Stone, a Side Bag Token, or an Item of their choice.\nLevel 2: Instead, that Hero must choose all Side Bag Tokens or an Item.\nLevel 3: Instead, that Hero must choose an Item that has 1 Weight or a Dark Stone attached.\nLevel 4: Instead, that Hero must choose any Item."},
  {"id": "void_wave_of_mutation", "name": "Wave of Mutation", "text": "Level 1: Every Hero on a Map Tile with one or more Void Spellcasters immediately takes D3 Corruption Hits.\nLevel 2: D6 Corruption Hits instead.\nLevel 3: Peril Die Corruption Hits instead.\nLevel 4: D3 Corruption Points instead, ignoring Willpower."},
  {"id": "void_summoning_ritual", "name": "Summoning Ritual", "text": "Level 1: Immediately add D3 Tentacles to the Fight as an Ambush. These new Enemies gain the Initiative bonus for Ambush, but do not Activate until next turn. This does NOT end the current turn.\nLevel 2: Add Peril Die Tentacles instead.\nLevel 3: Add 6 Tentacles instead.\nLevel 4: Add a Threat Card instead."},
  {"id": "void_regeneration_aura", "name": "Regeneration Aura", "text": "Level 1: All Enemies immediately Heal 2 Wounds.\nLevel 2: Enemies Heal 3 Wounds instead.\nLevel 3: Enemies Heal 5 Wounds instead.\nLevel 4: Enemies Heal 5 Wounds instead, and all Enemies currently in play gain +2 to their Health."},
  {"id": "void_reading_from_the_book_of_tarn", "name": "Reading From the Book of Tarn", "text": "Level 1: Every Hero must instantly roll a D6 for each Grit they currently have, discarding it on the roll of 1 or 2 (Grit may not be used to Re-roll this).\nLevel 2: Also, draw a Growing Dread card and add it to the stack.\nLevel 3: Grit is now discarded on rolls of 1, 2, or 3 instead, and draw a Growing Dread card.\nLevel 4: Grit is now discarded on rolls of 1, 2, or 3 instead, and draw a Growing Dread card and a Darkness card."},
  {"id": "void_torment", "name": "Torment", "text": "Level 1: All Heroes immediately take D6 Horror Hits.\nLevel 2: D8 Horror Hits instead.\nLevel 3: One Random Hero takes 2D6 Horror Hits instead.\nLevel 4: All Heroes take 2D6 Horror Hits instead."},
  {"id": "void_shimmering_aura", "name": "Shimmering Aura", "text": "Level 1: All Enemies are +1 Defense for the rest of this turn, and until the end of next turn.\nLevel 2: +2 Defense instead.\nLevel 3: +3 Defense instead.\nLevel 4: +4 Defense instead."},
  {"id": "void_voice_of_hate", "name": "Voice of Hate", "text": "Level 1: All Enemy Ranged and Melee Attacks are +1 Damage during their next Activation.\nLevel 2: +2 Damage instead.\nLevel 3: +3 Damage instead.\nLevel 4: +4 Damage instead."},
  ...COURT_VOID_MAGIK, // from the Court of the Fallen Shogun box
];

export const WAR_CHANTS = [
  {"id": "chant_the_hunter_s_call", "name": "The Hunter's Call", "text": "Immediately add D3-1 Black Fang Tribe to the Fight, in Ambush.\n\nFor every model that can't be added, move the Darkness 1 space forward on the Depth Track instead."},
  {"id": "chant_blood_rain", "name": "Blood Rain", "text": "Select a Random Hero. That Hero, and every other Hero within 2 spaces of him, immediately takes 2D6 Horror Hits and are -1 on all of their To Hit rolls during their next Activation (To Hit rolls of 6+ still count as Critical Hits)."},
  {"id": "chant_void_frenzy", "name": "Void Frenzy", "text": "All Black Fang Tribe are +1 Combat this turn, and their Melee Attacks are +1 Damage for each Dark Stone in the Pool at the start of their Attack (max +5)."},
  {"id": "chant_celestial_lore", "name": "Celestial Lore", "text": "Every Hero must make a Lore 5+ test.\n\nIf successful, gain 25 XP.\n\nFor every die rolled that did not get a 5+, the Hero takes 3 Wounds (or Peril Die Wounds if Brutal), ignoring Defense."},
  {"id": "chant_dream_storm", "name": "Dream Storm", "text": "Every Hero immediately takes D6 Horror Hits.\n\nThese Horror Hits each do Damage equal to the Hero's Spirit."},
  {"id": "chant_push_qua_s_wrath", "name": "Push'Qua's Wrath", "text": "Until the end of the turn, all Enemies are +3 Combat."},
];

export const SPELL_DECKS = [
  { id: 'shadow', name: 'Shadow Magik', draw: 'Cast a Shadow Magik Spell', cards: SHADOW_MAGIK, uses: /shadow magik/i },
  { id: 'serpent', name: 'Serpent Magik', draw: 'Cast a Serpent Magik Spell', cards: SERPENT_MAGIK, uses: /serpent magik/i, masters: /cast with mastery|cast at mastery/i },
  { id: 'shots', name: "Deadman's Shots", draw: "Draw a Deadman's Shot", cards: DEADMANS_SHOTS, uses: /deadman's shot card/i },
  { id: 'void', name: 'Void Magik', draw: 'Cast a Void Magik Spell', cards: VOID_MAGIK, uses: /void magik (?:deck|spells)/i },
  { id: 'chants', name: 'War Chants', draw: 'Cast a War Chant', cards: WAR_CHANTS, uses: /random war chant/i },
  // Forbidden Fortress. `brutal`: the Brutal Enemy line at the foot of the card counts for a Brutal group.
  { id: 'spirits', name: 'Conjured Spirits', draw: 'Draw a Conjured Spirit', cards: CONJURED_SPIRITS, uses: /conjured spirit card/i, word: 'If Enhanced' },
  { id: 'spider', name: 'Spider Magik', draw: 'Cast a Spider Magik Spell', cards: SPIDER_MAGIK, uses: /spider magik deck/i, masters: /gain any enhanced effects/i, word: 'Enhanced' },
  { id: 'dragon', name: 'Dragon Magik', draw: 'Cast a Dragon Magik Spell', cards: DRAGON_MAGIK, uses: /dragon magik deck/i },
  { id: 'ronin', name: 'Red Ronin Battle Tactics', draw: 'Random Battle Tactic', cards: RED_RONIN_TACTICS, uses: /battle tactic card with that fury cost/i, brutal: true, word: 'Brutal Enemy' },
  { id: 'samurai', name: 'Takobake Samurai Battle Tactics', draw: 'Draw a Battle Tactic', cards: TAKOBAKE_TACTICS, uses: /takobake samurai battle tactic card/i, brutal: true, word: 'Brutal Enemy' },
  { id: 'taskmaster', name: 'Taskmaster Commands', draw: 'Draw a Taskmaster Command', cards: TASKMASTER_COMMANDS, uses: /taskmaster command card/i },
  { id: 'plague', name: 'Vile Plagues', draw: 'Draw a Vile Plague', cards: VILE_PLAGUES, uses: /^(?![\s\S]*rotten corpse)[\s\S]*vile plague card/i },
  // Valley of the Serpent Kings and Spanish Fort.
  { id: 'dreadPlague', name: 'Vile Plagues', draw: 'Draw a Vile Plague', cards: DREAD_PLAGUES, uses: /^(?=[\s\S]*rotten corpse)[\s\S]*vile plague card/i },
  { id: 'arcane', name: 'Arcane Magik', draw: 'Cast an Arcane Magik Spell', cards: ARCANE_MAGIK, uses: /arcane magik spell/i },
  { id: 'formation', name: 'Battle Formations', draw: 'Draw a Battle Formation', cards: BATTLE_FORMATIONS, uses: /battle formation card/i },
  { id: 'blade', name: 'Blade Master Tactics', draw: 'Draw a Blade Master Tactic', cards: BLADE_MASTER_TACTICS, uses: /blade master tactics cards?/i },
  // `pool`: cast one after another until the next one costs more than what is left.
  { id: 'sermon', name: 'Dark Sermons', draw: 'Cast Dark Sermons', cards: DARK_SERMONS, uses: /dark sermons/i, pool: unholyFaith, poolName: 'Unholy Faith' },
  { id: 'mutation', name: 'Hideous Mutations', draw: 'Draw a Hideous Mutation', cards: MUTATION_DRAWS, uses: /draw a hideous mutation card/i },
  ...PACK_DECKS,
];

/** The decks this group draws from, going by its own abilities, Elites and Traits. */
export function spellDecksFor(group) {
  const stats = group?.modifiedStats || group?.baseStats || {};
  const text = [...[].concat(stats.abilities || []), ...(group?.eliteAbilityList || [])].map((a) => a?.text ?? a).join('\n');
  return SPELL_DECKS.filter((d) => d.uses.test(text)).map((d) => ({ ...d, mastery: d.brutal ? !!stats.brutal : !!d.masters?.test(text), ...(d.pool && { points: d.pool(text) }) }));
}
/** The next card of a turn's casting. `left` is what remains after paying for it, or `tooMuch` when it is canceled and the casting is over. */
export function castNext(deck, before = null, random = Math.random) {
  const used = before?.used || [], have = before ? before.left : deck.points;
  const cards = deck.cards.filter((c) => !used.includes(c.id));
  const card = cards[Math.floor(random() * cards.length)];
  return card ? spend(card, have, used) : null;
}
export const spend = (card, have, used = []) => ({ card: card.id, used: [...used, card.id], left: card.cost > have ? 0 : have - card.cost, ...(card.cost > have && { tooMuch: have }) });
export function drawSpell(deck, random = Math.random) {
  const cards = deck.cards.flatMap((c) => Array(c.copies || 1).fill(c));
  return cards[Math.floor(random() * cards.length)];
}

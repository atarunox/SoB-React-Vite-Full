// The Trederran Camp: five Location cards, the Camp card and the D36 Daily Events, from Bryan's scans of 30 December 2026.
// Every entry: { id, name, at, tab, kind, cost, ... }
//   kind   token, item, upgrade, tech (Weapon of War), boost (next Adventure), ability (for good), honor, camp (Camp Upgrade), service
//   cost   { gold, darkStone, grit }, each: true = for every Hero in the Hero Party
//   level  the Location Level it needs. only: Factions. role: Strike Team class. limit: 'day', 'stay' or a number per stay. shared: the limit is for all Heroes.
//   effects: numbers that count on the Hero. start: what the Hero gains when an Adventure starts.
const U = 'The Union', C = 'Shintaro Core', F = 'Royal Foundry', K = 'Kharkarus Konfederacy', R = 'Republic of Tar-Kon', L = 'Liberation Army';
const make = (at, tab, kind) => (id, name, cost, text, more = {}) => ({ id: 'camp_' + id, name, at, tab, kind, cost: typeof cost === 'number' ? { gold: cost } : cost, text: [].concat(text), ...more });
const G = (gold, darkStone) => ({ gold, darkStone }), S = (darkStone) => ({ darkStone }), FREE = {}, GRIT = { grit: 1 };

const token = (at, tab) => (id, type, cost, more) => make(at, tab, 'token')(id, type + ' Token', cost, `Gain 1 ${type} Token.`, { token: type, ...more });
const goods = (at, tab) => (id, name, cost, slot, tags, weight, upgradeSlots, effects, more = {}) => {
  const { stone = 0, twoHanded = false, ...rest } = more;
  return make(at, tab, 'item')(id, name, cost, effects, { ...rest, item: { id: 'camp_' + id, name, type: 'gear', slot, tags: ['Trederra', ...tags], weight, upgradeSlots, twoHanded, darkStone: stone, value: cost.gold ?? cost, effects: [].concat(effects) } });
};
const forge = (at, tab, kind = 'upgrade') => (id, name, cost, attachTo, slotsNeeded, effects, more = {}) => {
  const { stone = 0, mods, oncePerItem = kind === 'upgrade', tags = [kind === 'tech' ? 'Tech' : 'Dark Stone'], ...rest } = more;
  return make(at, tab, kind)(id, name, cost, effects, { ...rest, upgrade: { id: 'camp_' + id, name, type: 'upgrade', tags: ['Upgrade', ...tags], attachTo, slotsNeeded, darkStone: stone, effects: [].concat(effects), ...(mods && { mods }), ...(oncePerItem ? {} : { stacks: true }), ...(kind === 'tech' && { tech: true }) } });
};

/* Campfire */
const heal = make('campfire', 'Healing and War Stories', 'service'), honor = make('campfire', 'Campaign Honors', 'honor'), recruit = make('campfire', 'Recruit Trederran Allies', 'ally'), play = make('campfire', 'Gambling and Music', 'service');
/* Command Post */
const plan = (id, name, cost, text, more) => make('commandPost', 'Strategic Command', 'boost')(id, name, cost, text, { limit: 'stay', ...more });
const cult = (id, name, stone, text, more) => plan(id, name, S(stone), text, { role: 'Engineer', group: 'cult', ...more });
const uniform = goods('commandPost', 'Trench Gear'), weapon = goods('commandPost', 'War Gear');
/* Expedition Supplies */
const sup = token('expeditionSupplies', 'Side Bag Supplies'), build = make('expeditionSupplies', 'Camp Construction', 'camp'), learn = make('expeditionSupplies', 'Expedition Logistics', 'ability');
/* Field Hospital */
const med = token('fieldHospital', 'Healing and Side Bag Tokens'), aid = (kind) => make('fieldHospital', 'Strategic Support', kind);
const filter = (id, name, gold, text, more) => forge('fieldHospital', 'Mask Filters and Stimms')('filter_' + id, name, gold, ['Face'], 0, text, { tags: ['Tech'], ...more });
const stimm = (id, name, cost, text, more) => make('fieldHospital', 'Mask Filters and Stimms', 'boost')('stimm_' + id, name, cost, text, { stimm: true, ...more });
/* War Depot */
const dark = forge('warDepot', 'Dark Stone Armory'), tech = (id, name, cost, on, slots, text, more) => forge('warDepot', 'Weapon of War Tech', 'tech')('tech_' + id, name, cost, on, slots, text, more);
const COMM = ['XR5 Comm Unit'], SHIELD = ['X-92 Shield Generator'], GL = ['Mk 3 Grenade Launcher'], BLADE = ['Piranha Chain Blade'], LMG = ['DSC-4 Light Machine Gun'], FIRE = ['K-2 Dragon Firethrower'], WAR = ['Weapons of War'];
const ARMS = ['Gun', 'Bow', 'Hand Weapon'];

const GOLD_LEVELS = { 2: { gold: 400 }, 3: { gold: 800 }, 4: { gold: 1200 } };
export const CAMP_LOCATIONS = [
  { id: 'campfire', name: 'Campfire', about: 'Heal Madness, tell stories, hire Allies, gamble.', levels: GOLD_LEVELS,
    bonus: { 2: ['Each Camp Stay starts on the 00 space of the Dark of Night Track.'], 3: ['Each Camp Stay starts on the 000 space of the Dark of Night Track.'], 4: ['Exorcising Madness rolls here are +1.', 'Ignore the first failed Hold Back the Darkness roll in each Adventure.'] } },
  { id: 'expeditionSupplies', name: 'Expedition Supplies', about: 'Side Bag Tokens, guard duty, and building up the Camp.', levels: GOLD_LEVELS,
    bonus: { 2: ['Roll up to 8 dice to Stand Watch. With 5 or more and none of them your number, the Dark of Night Track does not move today.'], 3: ['At the start of every Adventure, each Hero Recovers a Grit on the D6 roll of 5+.', 'Side Bag Tokens here cost $10 less.'], 4: ['Every other Location Level costs $150 less for each Hero.', 'A Location that would be Destroyed is safe on the D6 roll of 4+ (no Grit).'] } },
  { id: 'fieldHospital', name: 'Field Hospital', about: 'Surgery, Filters, Stimms, and Faction support.', levels: GOLD_LEVELS,
    bonus: { 2: ['All Heroes are +1 Health and +1 Sanity.'], 3: ['Battlefield Surgery has no limit per Day.', 'All Heroes are +2 Health.'], 4: ['Battlefield Surgery rolls here are +1.', 'All Heroes are +1 Corruption Resistance.'] } },
  { id: 'commandPost', name: 'Command Post', locked: true, about: 'Uniforms, weapons, and support for the next Adventure.', levels: GOLD_LEVELS,
    bonus: { 2: ['Strike Team Heroes start each Adventure with 1 extra Strike.', 'All Trederran Heroes are +1 Sanity.'], 3: ['Mission Briefing gives both the Strike and the Grit roll for each Clue.', 'All Trederran Heroes are +1 Max Strike.'], 4: ['Heroes start each Adventure and Camp Stay with 1 extra Grit.', 'All Trederran Heroes are +1 Max Grit.'] } },
  { id: 'warDepot', name: 'War Depot', locked: true, about: 'Sell and forge Dark Stone. Tech for Weapons of War.', levels: { 2: { darkStone: 4 }, 3: { darkStone: 8 }, 4: { darkStone: 12 } },
    bonus: { 2: ['All Heroes are +1 Corruption Resistance.', 'Once per Camp Stay, a Hero here may remove 1 Corruption Point.'], 3: ['All Heroes are +2 Health.', 'Once per Camp Stay, a Hero here may take an Enemy Briefing.'], 4: ['All Heroes are +1 Max Grit.', 'Once per Camp Stay, a Hero here may take a Stimm Injector.'] } },
];
export const campLocation = (id) => CAMP_LOCATIONS.find((l) => l.id === id) || null;

export const CAMP_ENTRIES = [
  heal('exorcise', 'Exorcising Madness', 250, ['Choose a Madness and roll a D6.', '0: Dead. 1: not Healed, and lose 1 Sanity permanently. 2-3: not Healed. 4-5: Healed. 6+: Healed, and gain +1 Sanity.'], { limit: 'day', run: 'exorcise' }),
  heal('war_story', 'Tell a War Story', FREE, ['Lore 5+ test. Gain 5 XP for every 5 rolled and 10 XP for every 6+. If failed, lose 10 XP.', 'With any Injury, Madness or Mutation, one of your dice is a D8.'], { limit: 'day', run: 'story' }),
  heal('letter', 'Write a Letter Home', FREE, ['Heal D6 Sanity, or roll a D6 and remove 1 Corruption Point on 4+. If anything was Healed or removed, gain 10 XP.'], { limit: 'stay', run: 'letter' }),
  honor('dark_stone_wars', 'Veteran of the Dark Stone Wars', 400, ['+1 Sanity', 'Once per Adventure, gain D3 Strike.'], { effects: { Sanity: 1 } }),
  honor('kraken', 'Veteran of the Kraken Offensive', 750, ['+2 Health', 'Once per Fight, add +2 Damage to one of your Critical Hits.'], { effects: { Health: 2 } }),
  honor('gul_crater', 'Veteran of the Gul Crater Offensive', 900, ['+1 Max Strike', 'Once per Fight, choose one of your Damage rolls to double (before rolling).'], { effects: { 'Max Strike': 1 }, only: [K, C] }),
  honor('vengeance', 'Vengeance Factor Assault', 2100, ['+1 Combat', 'Once per turn, when you kill an Enemy, Heal 1 Wound and 1 Sanity.'], { effects: { Combat: 1 }, only: [L] }),
  honor('gorgon', 'Veteran of the Gorgon Campaign', 1600, ['+2 Health', 'Once per Adventure, use 1 Grit to add or subtract 1 to any single die roll.'], { effects: { Health: 2 }, only: [U, R] }),
  honor('hydra', 'Survivor of the Hydra Bomb', 500, ['+1 Strength', '+1 Initiative', '-1 Corruption Resistance', 'Roll 3 times on the Mutation Chart and choose one to keep. It can never be removed.'], { effects: { Strength: 1, Initiative: 1, 'Max Corruption': -1 }, only: [F, K], run: 'hydra' }),
  honor('cold_front', 'Soldiers of the Cold Front', 1300, ['+1 Max Grit', 'Once per Adventure, use 1 Grit to gain D6 Strike.'], { effects: { Grit: 1 }, only: [U, K] }),
  honor('imperialist', 'Imperialist Expansion', 1850, ['+2 Sanity', 'Once per turn, when you Re-roll one of your To Hit rolls, use the D8 for that roll.'], { effects: { Sanity: 2 }, only: [C, R, F] }),
  recruit('trench_soldier', 'Trench Soldier', 150, 'Joins you until killed or discharged. Use the printed Ally card.'),
  recruit('raider', 'Raider', 200, 'Joins you until killed or discharged. Use the printed Ally card.', { level: 2 }),
  recruit('grenadier', 'Z-4 Grenadier', 300, 'Joins you until killed or discharged. Use the printed Ally card.', { level: 3 }),
  recruit('mutant', 'Trench Mutant', 100, 'Must roll twice on the Trench Soldier Mutation Chart (unless it is a Basic Ally). Use the printed Ally card.', { only: [F] }),
  play('glory_dice', 'Throw Glory Dice', S(1), ['Roll 3 dice, then more, one at a time. Get close to 18 without going over. Never Re-rolled.', '15 or less: lose. 16: 1 Dark Stone. 17: 2. 18: 6. Three 6s on the first roll: 2D6.', 'Trench Fool: with 7 or more dice and no Bust, you may stop for D6 Dark Stone.'], { limit: 3, run: 'glory' }),
  play('five_finger', 'Trederran 5 Finger Fillet', FREE, ['Bet $25 to $200. Played on the table with 16 dice and a 30 second timer: one hand flat, roll dice one at a time with the other, and place them between your fingers in order from 1 to 6.', 'You lose with 4 of a kind in one finger slot, or 3 of a kind in two adjacent slots.', 'Win: double your Bet and gain 10 XP. Lose: lose your Bet, take D3 Wounds (ignoring Defense and Armor) and gain 5 XP.'], { limit: 4, run: 'fillet' }),
  goods('campfire', 'Gambling and Music')('ukulele', 'Trederran Ukulele', 450, 'Misc', ['Music'], 1, 0, ['Gain the Keyword Performer.', 'Once per Camp Stay for all Heroes, it may be played to Heal D6 Wounds from every Hero.', 'During an Adventure, all Heroes are +1 to their rolls to Catch Your Breath.'], { level: 2, unique: true }),
  play('play_ukulele', 'Play the Ukulele', FREE, 'Heal D6 Wounds from every Hero.', { limit: 'stay', shared: true, needs: 'Trederran Ukulele', run: 'ukulele' }),

  sup('whiskey', 'Whiskey', 50), sup('tonic', 'Tonic', 150), sup('bandages', 'Bandages', 50), sup('shatter', 'Shatter', 150),
  make('expeditionSupplies', 'Camp Duties', 'service')('watch', 'Stand Watch', FREE, ['Choose a number from 1 to 6 and roll up to 5 dice (no Grit).', 'Each die that is not your number: gain $25. Each die that is: take D6 Wounds, ignoring Defense.'], { limit: 'stay', run: 'watch' }),
  build('war_depot', 'Build War Depot', { darkStone: 3, each: true }, 'Unlocks the War Depot.', { unlocks: 'warDepot' }),
  build('command_post', 'Build Command Post', FREE, 'Unlocks the Command Post. Needs one Location at Level II or higher.', { unlocks: 'commandPost', needsLevel: ['any', 2] }),
  build('vigilant', 'Vigilant Watch', { grit: 12 }, 'When you Stand Watch, ignore the first die that rolls your number.'),
  build('reclamation', 'Reclamation Tools', { gold: 200, each: true }, 'When a Trederran Hero draws a Nothing Here Scavenge card, they gain 1 Dark Stone on the D6 roll of 4+.'),
  build('distillery', 'Field Distillery', { darkStone: 3 }, 'Whiskey Tokens in Camp cost only $25.'),
  build('belt_clips', 'Mk 3 Belt Clips', { gold: 150, each: true }, 'All Heroes are +1 Side Bag Capacity.', { level: 3 }),
  build('perimeter', 'Enhanced Perimeter', { gold: 500 }, 'Prevent the first 3 Wounds any Hero would take while Standing Watch or from an Attack Event in Camp.', { level: 4 }),
  build('growing', 'Growing Camp', FREE, ['Ignore the first doubles rolled for the Dark of Night in each Camp Stay.', 'All Heroes are +2 Sanity.', 'Needs every Location at Level II or higher.'], { level: 2, needsLevel: ['all', 2] }),
  build('thriving', 'Thriving Camp', FREE, ['Ignore the first 1 rolled for the Dark of Night in each Camp Stay.', 'All Heroes are +2 Health.', 'Needs every Location at Level III or higher.'], { level: 3, needsLevel: ['all', 3] }),
  build('legendary', 'Legendary Camp', FREE, ['Ignore the first 1 rolled for the Dark of Night each Day.', 'All Heroes are +1 Max Grit, and start each Adventure and Camp Stay with 1 extra Grit.', 'Needs every Location at Level IV.'], { level: 4, needsLevel: ['all', 4] }),
  learn('dragon', 'Requisition: K-2 Dragon Firethrower', 500, 'You may now choose it as your Weapon of War.', { role: 'Specialist', weapon: 'K-2 Dragon Firethrower' }),
  learn('shield', 'Requisition: X-92 Shield Generator', S(5), 'You may now choose it as your Weapon of War.', { role: 'Specialist', weapon: 'X-92 Shield Generator' }),
  learn('comm', 'Requisition: XR5 Comm Unit', FREE, 'You may now choose it as your Weapon of War.', { role: 'Specialist', weapon: 'XR5 Comm Unit', level: 2 }),
  learn('cover', 'Laying Down Cover', 500, 'With the Mk 3 Grenade Launcher, at the start of each Fight you may fire it once for free, using only the Smoke Shell.', { role: 'Specialist', level: 2 }),
  learn('shadow', 'Thrives in Shadow', 850, 'At the end of each turn during a Fight, if no Enemies are targeting you, Heal 1 Wound and 1 Sanity, or gain 1 Strike on the D6 roll of 4+.', { role: 'Engineer' }),
  learn('blazing', 'Guns Blazing', 1250, 'Once per Fight, use 2 Strike to roll 1 extra Shot with a Gun at every Enemy that you assigned 1 or more Hits to with that Gun during this Attack.', { role: 'Legionnaire' }),
  learn('presence', 'Commanding Presence', 1600, 'At the start of your Activation each turn during a Fight, choose another Hero within 2 spaces. They Recover a Grit on the D6 roll of 4+. If they do, gain 15 XP.', { role: 'Sergeant' }),
  goods('expeditionSupplies', 'Expedition Logistics')('recon_gear', 'Expeditionary Recon Gear', 625, 'Misc', [], 1, 0, 'Whenever an End Cap is placed on a Map Tile you are standing on, gain 1 Strike.', { level: 3, unique: true }),

  make('fieldHospital', 'Healing and Side Bag Tokens', 'service')('surgery', 'Battlefield Surgery', 250, ['Choose an Injury or Mutation and roll a D6.', '0: Dead. 1: not Healed, and lose 1 Health permanently. 2-3: not Healed. 4-5: Healed. 6+: Healed, and gain +1 Health.'], { limit: 'day', run: 'surgery' }),
  make('fieldHospital', 'Healing and Side Bag Tokens', 'service')('resurrection', 'Resurrection', { rolled: '3 Dark Stone x the dead Hero’s Level' }, 'Bring back any dead Hero. That Hero is -1 Max Grit (minimum 1).', { run: 'resurrect' }),
  med('h_bandages', 'Bandages', 50), med('h_tonic', 'Tonic', 150), med('h_whiskey', 'Whiskey', 50), med('h_antirad', 'Anti-Rad', 200),
  filter('bio', 'Bio Filter', 750, 'You are immune to Poison markers and Damage from Poison Hits.'),
  filter('atomic', 'Atomic Filter', 500, 'You are immune to Radiation markers and Radiation Spaces on the board.', { level: 2 }),
  filter('rebreather', 'Rebreather Filter', 500, 'Once per turn, use 2 Strike to discard a Status Effect marker from yourself.', { level: 3 }),
  filter('infrared', 'Infrared Filtered Lenses', 250, 'You may ignore the Line of Sight and To Hit penalties for Smoke (the Move penalty still applies).'),
  stimm('trench', 'Trench Stimm', 100, '+1 Initiative.', { effects: { Initiative: 1 } }),
  stimm('mist', 'Dark Stone Mist', G(50, 2), 'You may carry 2 more Weight.'),
  stimm('phoenix', 'Phoenix Fire', 400, 'The first time you Recover from being KO’d, you do not roll for Injury or Madness.', { level: 2 }),
  stimm('no_mans', "No Man's Land", 50, '+1 Move. You automatically pass all Escape tests.', { effects: { Move: 1 }, level: 3 }),
  stimm('foothold', "Foothold's Friend", 200, 'Roll 1 extra die on all Skill tests.', { level: 4 }),
  aid('boost')('drills', 'Training Drills', GRIT, 'Once, Re-roll any number of dice you just rolled (unless Grit could not be used on that roll).', { only: [U], limit: 'stay' }),
  aid('ability')('prepared', 'Always Prepared', 600, 'Once per Adventure, use 1 Grit to cancel a Darkness card on the D6 roll of 4+.', { only: [U] }),
  aid('boost')('polish', 'Polish Boots and Gun', FREE, 'Start with 1 extra Grit.', { only: [R], limit: 'stay', start: { grit: 1 } }),
  aid('ability')('hell_march', 'Hell March', 350, 'Whenever you roll a 1 for Move, all Heroes on your Map Tile may immediately Move 1 space, outside of the normal turn sequence.', { only: [R] }),
  aid('service')('ancestors', 'Honor the Ancestors', GRIT, 'Gain 10 XP, Heal D3 Sanity, and remove 1 Corruption Point.', { only: [C], limit: 'stay', run: 'ancestors' }),
  aid('ability')('adrenaline', 'Adrenaline Rush', 1250, 'When you roll a natural 6+ for Move, you are +1 on all of your To Hit rolls until the end of the turn.', { only: [C] }),
  aid('service')('load', 'Help Carry the Load', GRIT, 'Add D3 x $100 toward upgrading a Camp Location of your choice.', { only: [K], limit: 'stay', run: 'load' }),
  aid('ability')('iron_guard', 'Iron Guard', 725, 'If you do not move during your Activation, you may Re-roll one of your Defense rolls before the start of your next Activation.', { only: [K] }),
  aid('service')('chain', 'Add to Your Vengeance Chain', GRIT, 'Roll a D8. If it is lower than the number of Enemies you killed during the last Adventure, add 1 Trophy to your Vengeance Chain. You are +1 Sanity for every Trophy on it.', { only: [L], limit: 'stay', run: 'chain' }),
  aid('ability')('to_the_death', 'To the Death', 500, ['Once per Fight, if KO’d at the start of a turn, you automatically Recover. Roll for Healing and Injury/Madness as normal.', 'You may pay the cost again to remove this Ability.'], { only: [L], removable: true }),
  aid('service')('tinker', 'Tinker', FREE, ['Roll a D6 for each of your Dark Stone (at most 8). For each 6+, discard it and draw a Scavenge card.', 'Any Darkness, Growing Dread or Depth Event waits for the start of the next Adventure.'], { only: [F], limit: 'stay', run: 'tinker' }),
  aid('ability')('mastery', 'Tech Mastery', 1000, 'All Guns, Hand Weapons and Weapons of War you carry count as having 1 extra Upgrade Slot. Once it is filled, only a Hero with Tech Mastery can use that Item.', { only: [F] }),

  plan('briefing', 'Mission Briefing', FREE, 'Cunning 4+ test. If passed, for each Clue found in the next Adventure, gain 1 Strike or Recover a Grit on the D6 roll of 4+.', { run: 'briefing' }),
  plan('bombardment', 'Preparatory Bombardment', 500, 'Every Enemy placed while the Heroes are in the top Stage of the Depth Track comes into play with D6-2 Wounds on it.', { shared: true }),
  plan('field_maps', 'Examine Field Maps', 50, 'At the start, look at the top D3 cards of the Map Deck. You may discard 1, and put the rest back in any order. Gain 10 XP for each one put back.', { role: 'Sergeant' }),
  make('commandPost', 'Strategic Command', 'ability')('command_chain', 'Chain of Command', 350, 'At the start of each Adventure, gain 2 Strike. Then choose another Hero to gain 1 Strike.', { role: 'Sergeant', level: 2, start: { strike: 2 } }),
  plan('clean_gun', 'Strip and Clean Your Gun', FREE, 'The first Attack you make with this Gun is +1 Damage on all of its Hits.', { role: 'Legionnaire', run: 'cleanGun' }),
  make('commandPost', 'Strategic Command', 'ability')('armed', 'Armed to the Teeth', 250, 'You may carry an extra 4 Weight of Guns and Hand Weapons.', { role: 'Legionnaire', level: 2 }),
  cult('thunder', 'Cult of Gears: Thunder Arc', 1, 'Once, your Arc Light Pistol gains +2 Shots for one Attack.'),
  cult('sniper', 'Cult of Gears: Ungolian Sniper', 2, 'Once, choose an Enemy in Line of Sight. It takes 1 Hit for 3D6 Damage.'),
  cult('mortar', 'Cult of Gears: Mortar Strike', 3, 'Once, place a Shatter Grenade in 3 different spaces within Line of Sight, all adjacent to one another. Each Bounces D6-3 times and explodes.'),
  cult('support', 'Cult of Gears: Tech Support', 1, 'Once, at any time, roll 3 extra dice on a Skill test.', { level: 3 }),
  cult('catalyst', 'Cult of Gears: Catalyst Dart', 2, 'Once, choose an Enemy within 3 spaces. It takes 1 Hit for 2D6 Damage. If killed, it explodes: every adjacent model takes Wounds equal to its Defense, ignoring Defense.', { only: [R] }),
  make('commandPost', 'Strategic Command', 'ability')('gear_head', 'Gear Head', 500, 'You may use Support from the Cult of Gears as many times each Camp Stay as the Level of the Command Post. Only one can be triggered per turn.', { role: 'Engineer', level: 2 }),
  token('commandPost', 'Trench Gear')('flash', 'Flash', 100),
  make('commandPost', 'Trench Gear', 'service')('requisition', 'Special Requisition', FREE, ['Draw a Trederran Artifact. You may buy it for double its Gold value ($100 if it has none).', 'Union Supplies: with 2 or more Union Heroes, draw 2.'], { level: 3, limit: 'stay', shared: true, run: 'requisition' }),
  uniform('boots', 'Marching Boots', 100, 'Boots', ['Clothing', 'Boots'], 1, 1, 'When using Strike to add to your Move, add +3 Move instead.'),
  uniform('vest', 'Armored Vest', 875, 'Torso', ['Clothing', 'Torso'], 1, 0, 'Once per turn, prevent 1 Wound that you would take.'),
  uniform('strike_pants', 'Strike Pants', 550, 'Pants', ['Clothing', 'Pants'], 1, 1, 'Whenever you roll a natural 6+ for Move, gain 1 Strike.'),
  uniform('trousers', 'Trench Trousers', 1350, 'Pants', ['Clothing', 'Pants'], 1, 2, 'Spirit Armor 5+', { level: 2 }),
  uniform('short_coat', 'Short Coat', 500, 'Coat', ['Clothing', 'Coat'], 1, 2, '+2 Health'),
  uniform('winter_coat', 'Void Winter Long Coat', 2200, 'Coat', ['Clothing', 'Coat'], 1, 2, ['Armor 5+', 'Immune to Weather effects.'], { level: 3 }),
  uniform('back_banner', 'Shintaro Back Banner', 1650, 'Shoulders', ['Clothing', 'Banner'], 1, 0, ['+2 Sanity', '-1 Initiative', 'Once per turn, Re-roll all of your To Hit rolls of 1 just rolled.'], { level: 2, only: [C] }),
  uniform('battle_hymn', 'Battle Hymn of the Revolution', 1800, 'Misc', ['Song'], 0, 0, 'Once per Adventure, sing to Recover 1 Grit. Every other Kharkarus Konfederacy Hero may also Recover a Grit on the D6 roll of 4+.', { level: 2, only: [K], unique: true }),
  weapon('sidearm', "Soldier's Sidearm", 250, 'Gun', ['Gun', 'Pistol'], 1, 1, ['Range 6', 'Shots 2', 'Critical Hits with this Gun do +1 Damage.']),
  weapon('trench_pistol', 'Trench Pistol', 850, 'Gun', ['Gun', 'Pistol'], 1, 1, ['Range 5', 'Shots 3', '+1 Damage.', 'Take 1 Corruption Hit to fire.'], { stone: 1 }),
  weapon('carbine', "Soldier's Carbine", 1250, 'Gun', ['Gun', 'Shotgun'], 1, 1, ['Range 10', 'Shots 2', 'Uses the D8 for Damage.', 'Take 1 Corruption Hit to fire.'], { stone: 1, twoHanded: true }),
  weapon('raiding_sabre', 'Raiding Sabre', 1400, 'Hand Weapon', ['Hand Weapon', 'Blade'], 1, 2, ['Once per turn, you may Re-roll one of your To Hit rolls (Melee or Ranged).', 'While equipped, gain $5 for each Scavenge card you draw.'], { stone: 1, unique: true }),
  weapon('field_knife', 'Field Knife', 600, 'Hand Weapon', ['Hand Weapon', 'Blade', 'NoHandSlot'], 1, 0, 'Once per turn, use 2 Strike to add +D3 Damage to one of your Hits on an adjacent Enemy.', { unique: true }),
  weapon('dark_bullets', 'Refined Dark Stone Bullets', S(2), 'Ammo', ['Dark Stone', 'Ammo'], 0, 0, ['Lasts for one Adventure (when used, it replaces any current Ammo).', 'All of your Gun Hits are +1 Damage.'], { stone: 1 }),
  weapon('terror_gun', 'Terror Gun', 2200, 'Gun', ['Gun', 'Shotgun'], 2, 1, ['Range 10', 'Shots 2', 'Uses the Peril Die for Damage.', 'Use 1 Strike to add +1 Damage to a Hit from this Gun (limit +3 per Hit).'], { stone: 2, twoHanded: true, level: 3, only: [R] }),
  weapon('twin_blades', "Twin Blades of Je'faab", 1250, 'Hand Weapon', ['Hand Weapon', 'Blade'], 1, 2, ['+1 Combat', 'Once per turn, when one of your Critical Hits wounds an Enemy, add a Bleeding marker to that Enemy.'], { twoHanded: true, level: 4, only: [L] }),

  make('warDepot', 'Trederran Forgesmith', 'service')('sell_stone', 'Sell Dark Stone', FREE, 'Each shard sells for D6 x $25.', { run: 'sellStone' }),
  goods('warDepot', 'Trederran Forgesmith')('war_chest', 'War Chest', 600, 'Container', ['Container'], 1, 0, 'Holds up to 8 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.'),
  make('warDepot', 'Trederran Forgesmith', 'service')('cleanse', 'Remove Corruption', FREE, 'Remove 1 Corruption Point.', { level: 2, limit: 'stay', run: 'cleanse' }),
  make('warDepot', 'Trederran Forgesmith', 'boost')('enemy_briefing', 'Enemy Briefing', FREE, 'Once per turn, use 4 Strike to ignore all Damage from a single Hit.', { level: 3, limit: 'stay' }),
  make('warDepot', 'Trederran Forgesmith', 'boost')('injector', 'Stimm Injector', FREE, 'Once per Adventure, you may Recover a Grit.', { level: 4, limit: 'stay' }),
  dark('inlay', 'Dark Stone Inlay', G(700, 3), ARMS, 1, 'Once per Attack with this Weapon, you may Re-roll a single To Hit roll.', { stone: 1 }),
  dark('grip', 'Dark Stone Grip', G(1200, 8), ARMS, 2, '+1 Shot (Bow or Gun) or +1 Combat (Hand Weapon).', { stone: 1, grip: true }),
  dark('mesh', 'Dark Stone Mesh', G(500, 6), ['Clothing'], 1, 'You may Heal 1 Wound at the start of each turn.', { stone: 2, unique: true }),
  dark('construction', 'Dark Stone Construction', S(4), ['Any'], 1, '+1 Health', { stone: 1, mods: { Health: 1 } }),
  tech('suspensor', 'Suspensor Harness', 400, WAR, 1, 'Removes 1 Weight from this Item.'),
  tech('shielding', 'Armored Shielding', 600, WAR, 1, 'While equipped, you are +2 Health.', { mods: { Health: 2 } }),
  tech('training', 'Tech Training', 500, WAR, 2, 'While equipped, you are +1 Max Strike.', { mods: { 'Max Strike': 1 } }),
  tech('assault', 'Tech Assault', 1000, WAR, 3, 'While equipped, gain 1 Strike at the start of each turn.'),
  tech('tuner', 'Radial Tuner', 900, COMM, 1, 'Now cancels cards on the D6 roll of 3+ instead.'),
  tech('booster', 'Signal Booster', 1500, COMM, 1, 'Whenever the Hero Party marker moves onto a Blood Spatter or Growing Dread space of the Depth Track, use 4 Strike to draw a Team Ability card.'),
  tech('shutoff', 'Safety Shutoff', 400, SHIELD, 1, 'You may use 2 Strike to prevent the Shield Generator from overloading when using Dark Stone to Ready it.'),
  tech('battery', 'Dark Stone Battery Pack', G(600, 4), SHIELD, 1, 'Once per turn, use 4 Strike to trigger the Shield Generator effect outside of a Fight.', { stone: 1 }),
  tech('stock', 'Assault Stock', 300, GL, 1, 'Removes the minimum Range.'),
  tech('recoil', 'Recoil Shunt', G(1800, 8), GL, 1, 'Once per turn, use 4 Strike to fire the Grenade Launcher a second time during your Attack.', { stone: 1, oncePerItem: true }),
  tech('tri_blades', 'Tri-Blades', 1200, BLADE, 1, '+1 Combat', { mods: { Combat: 1 } }),
  tech('kraken_teeth', 'Kraken Teeth', 1850, BLADE, 2, 'Uses 2D6 for Damage instead of the D8. To Hit rolls need to be 1 higher than normal.', { only: [C] }),
  tech('ammo_drum', 'Extra Ammo Drum', 1000, LMG, 1, '+1 Shot'),
  tech('belt_fed', 'Belt-Fed Backpack', 2400, LMG, 2, '+3 Shots', { only: [R] }),
  tech('kyridium', 'Kyridium Tipped Bullets', S(8), LMG, 1, 'Hits are +1 Damage and ignore Armor and Cover. Limit 1 Ammo.', { stone: 1, oncePerItem: true }),
  tech('fuel_tank', 'Extra Fuel Tank', 600, FIRE, 1, 'Starts each Adventure with +1 Fuel Token.'),
  tech('flame_burst', 'Flame Burst', 2200, FIRE, 1, 'Once per Adventure, use 1 extra Fuel Token to fire. After placing the Flame Template, move it D3 spaces forward in a straight line, Hitting every model it moves over (limit 1 Hit each).', { oncePerItem: true }),
  tech('sludge', 'Sludge Napalm', G(800, 4), FIRE, 1, 'Your Firethrower Hits now ignore Armor, and each target Hit also gains a Burning marker.', { stone: 1, only: [F] }),
  tech('acid', 'Acid Spray', 2800, FIRE, 2, 'Loses the Keyword Fire. Every target affected takes D3 Hits instead of 1. No longer ignores Cover.', { stone: 1, only: [L] }),
];
export const campEntry = (id) => CAMP_ENTRIES.find((e) => e.id === id) || null;
/** Everything that can be owned, for the item search. */
export const CAMP_GOODS = CAMP_ENTRIES.map((e) => e.item || e.upgrade).filter(Boolean);

/** What an Advanced Trederran Ally gets from the Faction of the Hero that brings it. */
export const ALLY_FACTIONS = {
  [U]: { all: '+1 Corruption Resistance.' },
  [K]: { all: '-1 on To Hit rolls. Costs $100 less, and you may hire 1 more.' },
  [F]: { all: '-1 on Willpower rolls. A double Mutation does not kill it: it loses 2 Health instead.' },
  [C]: { all: 'Armor 5+ and -1 Initiative. Its Shatter Grenades are Rad Grenades, and Thermal Charges leave 2 Radiation markers in any space affected.' },
  [R]: { all: '+1 Damage on its Attacks.', 'Trench Soldier': 'Ranged To Hit rolls of 6+ are Critical Hits.', Raider: 'Ranged To Hit rolls of 6+ are Critical Hits.', 'Z-4 Grenadier': 'Thermal Charges use 2 Peril Dice for Damage instead of 2D6.' },
  [L]: { 'Trench Soldier': 'Shatter Grenades and Thermal Charges are Toxic Charges.', 'Z-4 Grenadier': 'Shatter Grenades and Thermal Charges are Toxic Charges.', Raider: '+1 Damage on Hits against adjacent targets. Gains double Gold and Dark Stone from Scavenging.' },
};

const day = (roll, name, flavor, effect, run) => ({ roll, name, flavor, effect, ...run });
const quiet = (roll) => day(roll, 'Uneventful Day in Camp', 'One more cold morning on the front lines.', 'No Effect.');
export const CAMP_DAILY = [
  day(11, 'Void Burrower', 'A massive worm erupts from the ground under the Camp, drawn by the Dark Stone.', 'Every Hero rolls dice equal to their Corruption Points and Mutations. For every 1, take D6 Horror Hits that do 2 Sanity Damage each. If more 1s were rolled than there are Heroes, 1 Random Camp Location is Destroyed. Either way, the Camp Stay ends.', { run: 'burrower' }),
  day(12, 'Overworked Surgeons', 'Casualties keep pouring in, and there is little time for each case.', 'Battlefield Surgery during this Camp Stay is -2 to the roll (minimum 0).', { stay: { surgery: -2 } }),
  day(13, 'Fire!', 'A fire races through the tents toward the ammo storage.', 'Every Hero may make a Cunning 6+ or Strength 6+ test. Every 6+ is 10 XP and helps fight the fire. Every 1 is D3 Wounds, ignoring Defense and Armor. If there are more 6s than the space of the Dark of Night Track, it is put out. If not, every Hero rolls a D6 for each Side Bag Token and discards it on 1 or 2, and 1 Random Camp Location is Wrecked.', { run: 'fire' }),
  day(14, 'Comms Blackout', 'Nothing but static from Strategic Command.', 'The Command Post may not be visited for the rest of the Camp Stay. If it has not been built, no Locations may be Unlocked or Leveled up instead.', { run: 'blackout' }),
  quiet(15),
  day(16, 'Fallout Auroras', 'Colored lights glow across the sky, a sign of good fortune.', 'Every Hero may roll a D6 for each Injury and Madness. On 6+, remove it.', { run: 'auroras' }),
  day(21, 'Trench Spider Nests', 'The rubble around the Camp is crawling with Trench Spiders.', 'Move the Dark of Night Track D3 spaces forward.', { track: 'D3' }),
  day(22, 'Gremian Mischief', 'Tiny demons, drawn by the Dark Stone, make trouble in the shadows.', 'Every Hero must roll once on this chart.', { run: 'mischief' }),
  day(23, 'Distant Roar', 'Something out in the ruins roars, too close for comfort.', 'Every Hero loses 1 Grit.', { rules: ['Lose 1 Grit.'] }),
  day(24, 'Fluttering Flags', 'The flags of your Nation fly high over the Camp.', 'Every Hero may Recover a Grit.', { rules: ['Recover 1 Grit.'] }),
  quiet(25),
  day(26, 'Beautiful Evening', 'A clear sky full of stars.', 'Every Hero may Heal D6 Sanity Damage.', { heal: 'Sanity' }),
  day(31, 'Ion Storm', 'An electrical storm makes the equipment arc and catch fire.', 'Each Camp Location takes 1 Damage.', { damageAll: 1 }),
  day(32, 'Whispers from the Shadows', 'Dark thoughts drift in from beyond the light of the fire.', 'Exorcising Madness during this Camp Stay is -1 to the roll (minimum 0).', { stay: { exorcise: -1 } }),
  day(33, 'Collapsing Ruins', 'A ruined building comes down on the Camp.', '2 Random Camp Locations take 2 Damage each.', { damageRandom: [2, 2] }),
  day(34, 'Stay Quiet', 'Lights out: enemy planes have been seen nearby.', 'Nothing in the Strategic Support section of the Field Hospital may be used for the rest of this Camp Stay.', { stay: { noSupport: true } }),
  quiet(35),
  day(36, 'Side Bets', 'The Trench Soldiers are eager to gamble.', 'A Hero that wins at Glory Dice or 5 Finger Fillet today gains an extra $100.', { today: { sideBets: true } }),
  day(41, 'Unrelenting Acid Rain', 'The fire has gone out, and nothing will light it again.', 'The Campfire may not be visited for the rest of this Camp Stay. Move the Dark of Night Track 1 step forward.', { stay: { shut_campfire: true }, track: 1 }),
  day(42, 'Land Mine', 'A click under your boot: a “Void Phase” Land Mine.', 'One Random Hero makes a Luck 6+ or a Cunning 6+ test. Luck: draw D3 Loot cards if passed, or roll once on the Injury Chart if failed. Cunning: gain D6 x 10 XP if passed. If failed, every Camp Location takes 1 Damage.', { run: 'mine' }),
  day(43, 'Circling Grinthor Hounds', 'A hungry pack circles just beyond the light.', 'Until the end of the Camp Stay, any Hero that visits a Camp Location alone must make a Cunning 5+ test. If failed, take 2D6 Hits that do 1 Wound each.', { stay: { hounds: true } }),
  day(44, 'Toxic Storm', 'Toxic wind and radioactive debris beat down on the Camp.', '(Weather) For the rest of this Camp Stay, every Hero takes 1 Wound, ignoring Defense and Armor, and 1 Corruption Hit at the start of each Day in Camp.', { stay: { toxic: true } }),
  quiet(45),
  day(46, 'Dreams of Glory', 'You wake with a new sense of purpose.', 'Every Camp Location removes 1 Damage. Each one with no Damage gets $100 toward its next Level instead.', { run: 'dreams' }),
  day(51, 'Raider Ambush', 'Rival Raiders pour out of a Gate in the middle of the Camp.', 'Every Hero must make a Cunning 5+ test. Each 5+ is 10 XP. If failed, take D6 Wounds, ignoring Defense, and add D3 Damage to a Random Camp Location.', { run: 'ambush' }),
  day(52, 'Doc in Training', 'The only surgeon left has shaking hands.', 'Battlefield Surgery during this Camp Stay is -1 to the roll (minimum 0).', { stay: { surgery: -1 } }),
  day(53, 'Camp Prices Up', 'Supplies have been hard to find.', 'All Gold prices in Camp today are +$50 (not Location Levels or Repairs).', { today: { price: 50 } }),
  day(54, 'Camp Prices Down', 'Supplies are plentiful today.', 'All Gold prices in Camp today are -$50 (minimum $25, not Location Levels).', { today: { price: -50 } }),
  quiet(55),
  day(56, 'Depot Resupply', 'A shipment has reached the War Depot.', 'All Item Upgrades and Tech Upgrades at the War Depot cost $200 less today.', { today: { depot: -200 } }),
  day(61, 'Haunted by the Dead', 'The dead of No Man’s Land are watching.', 'When rolling for the Dark of Night today, a 1 also counts as double 1s for the Camp Hazard Chart.', { today: { haunted: true } }),
  day(62, 'Ambushed Patrol', 'You find what is left of last night’s patrol.', 'Every Hero may make a Cunning 5+ test. For each 5+, gain D6 x $25. With at least one 6+, also draw a Loot card. A Hero that rolls any 1s must take 2D6 Sanity Damage, ignoring Willpower, or move the Dark of Night Track forward 1 space.', { run: 'patrol' }),
  day(63, 'Ash Snow', 'Falling ash brightens even the darkest night.', 'Move the Dark of Night Track back 1 space.', { track: -1 }),
  day(64, 'Restful Day', 'The shelling has slowed. A good day.', 'Every Hero may Heal D6 Wounds.', { heal: 'Health' }),
  quiet(65),
  day(66, 'A Stranger in Camp', 'Someone has wandered into Camp, battered and bloody.', 'Cannot be Re-rolled or canceled. Roll a D6. 1-2: Lone Survivor. 3-5: Courier from Command. 6: Shadowy Soldier.', { run: 'stranger' }),
];
export const CAMP_HAZARDS = {
  1: { name: 'Attacked in the Night', effect: 'A horde of zombies attacks. Every Hero must make a Cunning 5+ test. If passed, gain 25 XP and take D6 Wounds, ignoring Defense. If failed, roll once on the Injury Chart. Either way, the Camp Stay is over.' },
  2: { name: 'Corrosive Storm', effect: 'Wind and acid rain tear at the Camp. The Camp Stay is over.' },
  3: { name: 'Toxic Gas Clouds', effect: 'Every Hero starts the next Adventure with D6-2 Poison markers.' },
  4: { name: 'Living Darkness', effect: 'Every Hero takes D6 Horror Hits that do 2 Sanity Damage each.' },
  5: { name: 'Cannons in the Distance', effect: 'Move the Dark of Night Track 1 extra space forward.' },
  6: { name: 'National Pride', effect: 'During the next Adventure, all Trederran Heroes are +1 Max Strike.' },
};

// The Forbidden Fortress Gear deck (cards with the red flower), read off Bryan's scans of
// 29 December 2026: 90 cards, 80 different. It is its own deck. See drawGear in DeckRegistryContext.
const gear = (id, name, slot, tags, value, effects, rest = {}) => ({
  id: 'ff_' + id, name, slot, tags: ['Gear', 'Feudal', ...tags], effects, value, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], feudal: true, noDraw: true, ...rest,
});
const free = { weight: 0 }, two = { twoHanded: true }, blade = ['Hand Weapon', 'Blade'], hand = ['Hand Weapon'];
const slots = (n, rest) => ({ upgradeSlots: n, ...rest });
const needs = (what) => ({ restrictions: [`Requires ${what} or higher to use`] });
const only = (who) => ({ restrictions: [`${who} Only`] });
const token = (id, name, tag, line, copies) => gear(id, name, 'Consumable', [tag, 'Tokens'], 0, [line], { weight: 0, restrictions: ['Discard this Card'], ...(copies && { copies }) });
/** Costs Dark Stone and fills one circle. */
const marked = (id, name, tags, value, cost, effects, rest = {}) => gear(id, name, 'Mark', ['Upgrade', ...tags], value, [`Use ${cost} Dark Stone to Attach to any Item.`, ...effects],
  { weight: 0, darkStone: true, isAttachment: true, ...rest, restrictions: [`Attach to Item — costs ${cost} Dark Stone`, ...(rest.restrictions || [])] });
const upgrade = (id, name, tags, value, to, effects, rest = {}) => gear(id, name, 'Upgrade', ['Upgrade', ...tags], value, effects, { weight: 0, attachTo: 'Any', ...(to && { attachTo: to }), ...rest });
const ally = (id, name, line) => gear('ally_' + id, 'Ally: ' + name, 'None', ['Ally'], 0, [`Gain ${line} to use for the rest of this Adventure (choose Basic or Advanced).`,
  `If you already have an Advanced ${name}, you may instead give it D3 Ally XP.`, `If you chose Advanced, at the start of the next Adventure you may pay half its normal cost (rounding up to the nearest $5) to keep it.`], { weight: 0, restrictions: ['Discard this Card'] });

export const FEUDAL_GEAR = [
  gear('shoulder_armor', 'Shoulder Armor', 'Shoulders', ['Clothing', 'Shoulders'], 225, ['Once per turn, gain Armor 4+ against a single Hit.'], slots(2)),
  gear('tekko_kagi_claws', 'Tekko-Kagi Claws', 'Gloves', ['Clothing', 'Gloves'], 425, ['You may Move through Barriers.', 'Your Combat Hits are +1 Damage.']),
  gear('advisors_fan', "Advisor's Fan", 'None', ['Fan'], 325, ['+1 Cunning', 'Once per Adventure, Travel, or Town Stay, you may cause any number of unsuccessful dice just rolled for a Skill test to be Re-rolled.'], free),
  gear('fallen_banner', 'Fallen Banner', 'None', ['Clothing', 'Banner'], 225, ['Once per Adventure, cancel a Darkness card or Depth Event. After each use, move the Darkness marker forward 1 space on the Depth Track.']),
  gear('healing_salve', 'Healing Salve', 'None', ['Holy'], 225, ['Discard to Heal 2D6 Wounds. If doubles are rolled, you may also Heal one Injury or Mutation.'], { ...free, copies: 2 }),
  gear('high_court_robes', 'High Court Robes', 'Torso', ['Clothing', 'Torso', 'Pants'], 450, ['Spirit Armor 6+', '+2 Corruption Resistance', 'Also takes the place of Pants.'], slots(3, { copies: 2, ...needs('Lore 3') })),
  gear('straw_hat', 'Straw Hat', 'Hat', ['Clothing', 'Hat'], 300, ['+2 Sanity', 'If you have the Keyword Traveler, it is 3 instead of 2.'], slots(1)),
  gear('akuma_mask', 'Akuma Mask', 'Face', ['Clothing', 'Face', 'Mask'], 650, ['+2 Sanity', 'You are immune to the Enemy abilities Fear and Terror.'], { ...free, ...only('Samurai or Outlaw') }),
  gear('cracked_helmet', 'Cracked Helmet', 'Hat', ['Clothing', 'Hat'], 100, ['Once per Fight, prevent up to D6 Wounds you are about to take. After each use, discard this on the D6 roll of 1 or 2.']),
  gear('dragon_helmet', 'Dragon Helmet', 'Hat', ['Clothing', 'Hat'], 250, ['+1 Max Grit'], slots(1)),
  gear('plague_mask', 'Plague Mask', 'Face', ['Clothing', 'Face'], 325, ['+1 Corruption Resistance', 'You may ignore the effects of Keyword Plague cards.'], slots(1, free)),
  gear('watchmans_bow', "Watchman's Bow", 'Bow', ['Bow'], 550, ['+1 Initiative', 'Range 8, Shots 1.', 'Critical Hit on 5 or 6.', 'Once per Fight, at the start of a turn, cancel the bonus Initiative one Enemy Group would gain from an Ambush Attack.'], slots(2, two)),
  gear('heros_kimono', "Hero's Kimono", 'Coat', ['Clothing', 'Coat', 'Pants'], 450, ['+1 Max Grit', '+2 Sanity', 'Also takes the place of Pants.']),
  marked('water_emblem', 'Water Emblem', ['Magik', 'Emblem'], 300, 3, ['Bonus: Once per turn, you may Re-roll your Move roll.']),
  marked('fire_emblem', 'Fire Emblem', ['Magik', 'Emblem'], 350, 3, ['Bonus: Once per turn, you may Re-roll one of your Damage rolls.']),
  marked('earth_emblem', 'Earth Emblem', ['Magik', 'Emblem'], 375, 3, ['Bonus: Once per turn, you may Re-roll one of your Defense rolls.']),
  marked('wind_emblem', 'Wind Emblem', ['Magik', 'Emblem'], 400, 3, ['Bonus: Once per turn, you may Re-roll one of your To Hit rolls.']),
  token('potion', 'Potion', 'Potion', 'Gain 2 Potion Tokens'),
  upgrade('tengu_feather', 'Tengu Feather', [], 450, null, ['+1 Agility', 'Once per Fight, you may Re-roll one of your To Hit rolls just rolled.', 'Attach to any Item. Requires 1 Upgrade Slot.'], { mods: { Agility: 1 } }),
  gear('smoke_bombs', 'Smoke Bombs', 'None', [], 225, ['Discard at any time to immediately move D6 spaces, ignoring other models and Escape tests.'], { ...free, copies: 2 }),
  marked('rune_of_the_yamabushi', 'Rune of the Yamabushi', ['Rune', 'Holy'], 175, 2, ['Bonus: Your Attacks are +1 Damage against Myth Enemies.']),
  marked('mark_of_the_oni', 'Mark of the Oni', ['Mark'], 250, 2, ['Bonus: Your Attacks are +1 Damage against any Large Size or bigger Enemies.']),
  marked('mark_of_the_takobake', 'Mark of the Takobake', ['Mark', 'Takobake'], 200, 2, ['Bonus: Your Attacks are +1 Damage against Mutant or Soldier Enemies.']),
  marked('mark_of_justice', 'Mark of Justice', ['Mark'], 450, 2, ['Bonus: Whenever an Enemy rolls an unmodified To Hit roll of 1 against you, you may Heal 1 Wound.']),
  marked('mark_of_the_dragon', 'Mark of the Dragon', ['Mark', 'Dragon'], 250, 2, ['+2 Health', '+2 Sanity'], { mods: { Health: 2, Sanity: 2 } }),
  marked('mark_of_fury', 'Mark of Fury', ['Mark'], 300, 2, ['Bonus: Once per turn, when gaining Fury, you may gain 1 extra.'], only('Samurai')),
  marked('rune_of_vengeance', 'Rune of Vengeance', ['Rune'], 500, 3, ['Bonus: Once per Adventure, when an Enemy does Damage to you, do 1 Wound to it (ignoring Defense and Armor) for each Wound it just did to you.']),
  marked('rune_of_stealth', 'Rune of Stealth', ['Rune'], 650, 2, ['Bonus: You gain the Keyword Stealth. If you already had it, your Move is 1 higher and once per turn you may force an Enemy to Re-roll one of its Hits against you.'], { darkStone: 2 }),
  marked('rune_of_the_elements', 'Rune of the Elements', ['Rune', 'Magik'], 225, 3, ['Bonus: Once per Adventure, gain 2 Mana until the end of the turn or Fight.'], only('Magik')),
  gear('walking_stick', 'Walking Stick', 'None', [], 550, ['+1 Move', 'If you have the Keyword Traveler, it is 2 instead of 1.', 'When drawing one or more Scavenge cards, you may draw 1 extra.']),
  gear('ally_ashigaru', 'Ally: Ashigaru', 'None', ['Ally'], 0, ['Gain D3 Ashigaru Conscript Allies to use for the rest of this Adventure (choose Basic or Advanced).', 'If you choose Advanced, you may roll a D6 for each. On 5 or 6, that Ashigaru draws a Random Ashigaru Ally Specialty.'], { weight: 0, restrictions: ['Discard this Card'], copies: 2 }),
  ally('banner_bearer', 'Banner Bearer', '1 Banner Bearer Ally'),
  ally('ronin_bodyguard', 'Ronin Bodyguard', '1 Ronin Bodyguard Ally'),
  ally('curious_monkey', 'Curious Monkey', '1 Curious Monkey Ally'),
  gear('flintlock_pistol', 'Flintlock Pistol', 'Gun', ['Gun', 'Pistol'], 400, ['Free Attack (Once per Fight): Range 5, Shots 1.', 'Critical Hit on 5 or 6.', 'You may use 1 Grit to Ready this Item.'], slots(1)),
  gear('kataginu', 'Kataginu', 'Coat', ['Clothing', 'Coat', 'Shoulders'], 450, ['+3 Health', 'Also takes the place of Shoulders.'], slots(1)),
  upgrade('weapon_poison', 'Weapon Poison', [], 250, ['Hand Weapon'], ['Your Melee Critical Hits do +1 Damage each (except to Undead, Construct, or Robot Enemies).', 'Attach to any Hand Weapon. Requires 1 Upgrade Slot.'], only('Performer or Outlaw')),
  gear('travelers_pack', "Traveler's Pack", 'Container', ['Container'], 450, ['Holds up to 2 Side Bag Tokens.', 'At the start of each Adventure, you may gain 2 free Side Bag Tokens from these: Bandages, Sake, Potion, Flash (limit 1 each).'], { copies: 2 }),
  gear('followers_banner', "Follower's Banner", 'None', ['Clothing', 'Banner'], 200, ['+1 Health', 'If an Ally carries it, it is 2 instead of 1.']),
  gear('splintered_spear', 'Splintered Spear', 'Hand Weapon', hand, 50, ['Discard this while Equipped to add D6 Damage to one of your Combat Hits.']),
  gear('water_flask', 'Water Flask', 'None', ['Container'], 75, ['Once per Adventure, Heal 2D6 Wounds.']),
  token('bandages', 'Bandages', 'Bandages', 'Gain 2 Bandages Tokens'),
  gear('sacred_robes', 'Sacred Robes', 'Coat', ['Holy', 'Clothing', 'Coat', 'Pants'], 675, ['+2 Health', 'Once per Fight, spend 1 Ability Token (Ki, Mana and so on) to Heal D3 Wounds.', 'Also takes the place of Pants.'], slots(1, only('Holy or Magik'))),
  gear('elegant_fan', 'Elegant Fan', 'Hand Weapon', ['Hand Weapon', 'Fan'], 400, ['Once per turn, you may add +2 Damage to one of your Combat Hits or Re-roll a single Defense roll.'], slots(1, needs('Agility 3'))),
  token('bomb', 'Bomb', 'Explosive', 'Gain 1 Bomb Token'),
  gear('sword_of_defiance', 'Sword of Defiance', 'Hand Weapon', blade, 525, ['Your Combat Hits are +1 Damage.', 'Any time you kill an Enemy, every other Enemy adjacent to it takes 1 Wound, ignoring Defense.'], slots(1)),
  gear('bone_bag', 'Bone Bag', 'None', ['Container'], 450, ['Whenever you kill an Enemy, place a Sanity marker here. You may discard 3 markers to Recover a Grit. Discard all markers at the end of each Adventure.']),
  token('salt', 'Salt', 'Salt', 'Gain 2 Salt Tokens'),
  gear('tattered_kimono', 'Tattered Kimono', 'Coat', ['Clothing', 'Coat', 'Pants'], 250, ['Whenever you would take 1 or more Sanity Damage, you may place it here instead. Each time you do, roll a Peril Die. If it is less than the total Sanity here, discard this Item.', 'Remove any Sanity here at the start of each Adventure.', 'Also takes the place of Pants.']),
  gear('tansu_chest', 'Tansu Chest', 'Container', ['Container'], 500, ['Holds up to 8 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.']),
  gear('yamabushi_charm', 'Yamabushi Charm', 'None', ['Charm', 'Holy'], 225, ['Discard to cancel a Darkness card, or to immediately gain D3+1 Ability Tokens of your Hero Class.'], { ...free, copies: 2 }),
  gear('katana', 'Katana', 'Hand Weapon', blade, 200, ['+1 Combat', 'If held in both hands, your Initiative is 1 higher.'], slots(1)),
  gear('grappling_hook', 'Grappling Hook', 'None', ['Rope'], 450, ['+1 Cunning', '+2 Move', 'Use 1 Grit to be able to move through other models (including Barriers) until the end of the turn.']),
  gear('zen_bow', 'Zen Bow', 'Bow', ['Bow', 'Holy'], 550, ['Range 10, Shots 1.', 'Critical Hit on 5 or 6.', 'If you did not move this turn, it ignores Endurance and Armor.'], slots(1, two)),
  upgrade('shadow_ribbon', 'Shadow Ribbon', ['Charm'], 500, null, ['+1 Corruption Resistance', 'Attach to any Item. Requires 1 Upgrade Slot.'], { mods: { 'Max Corruption': 1 } }),
  gear('naginata', 'Naginata', 'Hand Weapon', blade, 350, ['You may assign your Combat Hits to models up to 3 spaces away (even with Enemies adjacent to you).', 'Your Combat Hits are +2 Damage against Enemies that are not adjacent to you.'], slots(2, two)),
  gear('jingama', 'Jingama', 'Hand Weapon', hand, 200, ['Once per turn, you may add +2 Damage to one of your Combat Hits.'], slots(2)),
  gear('temple_defenders_banner', "Temple Defender's Banner", 'None', ['Holy', 'Clothing', 'Banner'], 850, ['Once per Fight, Heal 2 Wounds from every Hero on your Map Tile.'], only('Holy or Soldier')),
  gear('tonfa', 'Tonfa', 'Hand Weapon', hand, 550, ['You take 1 less Damage from all Combat Hits (minimum of 1).', 'If you have Agility 4 or higher, you also roll 1 extra Combat die.'], slots(1)),
  gear('burning_shot', 'Burning Shot', 'Ammo', ['Ammo', 'Fire'], 250, ['Discard during a Fight to use. Until the end of the Fight, all of your Gun and Bow Hits that do one or more Wounds also add a Burning marker.'], { ...free, restrictions: ['Limit 1 Ammo at a time'] }),
  gear('kasurigama', 'Kasurigama', 'Hand Weapon', hand, 675, ['+2 Initiative', "Once per turn, add Damage to one of your Combat Hits equal to the difference between your Initiative and the target's Initiative."], slots(2, { ...two, ...needs('Agility 3') })),
  gear('arquebus', 'Arquebus', 'Gun', ['Gun', 'Rifle'], 400, ['Range 8, Shots 1.', 'Use the D8 for Damage.'], slots(2, two)),
  token('magik_tonic', 'Magik Tonic', 'Tonic', 'Gain 1 Magik Tonic Token'),
  token('exotic_herbs', 'Exotic Herbs', 'Herbs', 'Gain 1 Exotic Herbs Token'),
  token('tonic', 'Tonic', 'Tonic', 'Gain 1 Tonic Token'),
  token('tea', 'Tea', 'Tea', 'Gain 1 Tea Token'),
  token('void_sake', 'Void Sake', 'Void Sake', 'Gain 2 Void Sake Tokens'),
  token('lantern_oil', 'Lantern Oil', 'Oil', 'Gain 2 Lantern Oil Tokens'),
  token('sake', 'Sake', 'Sake', 'Gain 2 Sake Tokens (or 1 Fire Sake Token)'),
  upgrade('horse_hair_mustache', 'Horse Hair Mustache', [], 250, ['Hat', 'Face'], ['+1 Max Grit', 'Whenever you use a Grit, Recover a Grit on the D6 roll of 6+.', 'Attach to any Hat or Face Item. Requires 1 Upgrade Slot.'], { mods: { 'Max Grit': 1 }, copies: 2 }),
  upgrade('lotus_pattern', 'Lotus Pattern', [], 325, ['Clothing'], ['At the start of each turn, Heal 1 Wound.', 'Attach to any Clothing Item. Requires 1 Upgrade Slot.'], { copies: 2 }),
  upgrade('oni_tooth', 'Oni Tooth', [], 150, null, ['Once per Adventure, remove all Status Effect markers you currently have.', 'Attach to any Item. Requires 1 Upgrade Slot.'], { copies: 2 }),
  gear('nunchaku', 'Nunchaku', 'Hand Weapon', hand, 400, ['+1 Combat', 'If held in both hands, you roll 1 more Combat die.'], slots(3, { ...free, copies: 2, ...needs('Agility 3') })),
  gear('fortress_lantern', 'Fortress Lantern', 'Light Source', ['Light Source', 'Fire'], 650, ['Whenever the Hero carrying this Lantern Looks Through a Door, if a Passage Map card is drawn, every Hero may Recover a Grit on the D6 roll of 5+ each.'], { ...free, restrictions: ['Limit one Light Source in the Hero Party'] }),
  upgrade('blood_of_a_fallen_ally', 'Blood of a Fallen Ally', [], 100, null, ['On a Hand Weapon, Gun, or Bow: the first Hit you do each turn with it is +2 Damage.', 'On a Clothing Item: you may Heal 1 Sanity Damage at the start of each turn during a Fight.', 'On any other Item: your Health is 3 higher.', 'Attach to any Item. Requires 2 Upgrade Slots.']),
  upgrade('climbing_claws', 'Climbing Claws', [], 200, ['Gloves', 'Boots', 'Feet'], ['Whenever you roll an unmodified 4 or higher for Move, you may automatically pass Escape tests and move through other models until the end of the turn.', 'Attach to any Gloves or Boots. Requires 1 Upgrade Slot.'], needs('Agility 3')),
  upgrade('dragon_scales', 'Dragon Scales', [], 550, null, ['Any time you prevent one or more Wounds using Armor, you may prevent one extra.', 'Attach to any Item that grants Armor. Requires 1 Upgrade Slot.']),
  gear('bandit_sword', 'Bandit Sword', 'Hand Weapon', blade, 250, ['+1 Combat', 'Once per turn, take D3 Corruption Hits to roll 1 more Combat die.']),
  gear('sword_cane', 'Sword Cane', 'Hand Weapon', blade, 550, ['+1 Move', 'Your Combat Hits are +1 Damage.', 'Once per turn, you may Re-roll one of your Defense rolls and one of your Melee To Hit rolls.'], slots(2, two)),
  gear('honorable_frog', 'Honorable Frog', 'Charm', ['Charm', 'Frog'], 400, ['Discard to allow every Hero to immediately Recover D3 Grit each.'], free),
];

/** Two Frontier Gear cards that were on the same pages (no flower on the card). */
const west = (id, name, slot, tags, value, effects, rest = {}) => ({ id, name, slot, tags: ['Gear', ...tags], effects, value, weight: 0, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], ...rest });
export const DEC29_GEAR = [
  west('war_paint', 'War Paint', 'None', ['Tribal'], 250, ['Discard during a Fight. Until the end of that Fight, you roll 1 more Combat die and your Initiative is 1 higher.', 'If you have the Keyword Tribal, all of your Attacks also do 1 more Damage until the end of that Fight.']),
  west('vulture_feather', 'Vulture Feather', 'Upgrade', ['Upgrade', 'Tribal'], 150, ['Whenever you kill an Enemy, you may roll a D6. On the roll of 4+, draw a Scavenge card.', 'Attach to any Item. Requires 1 Upgrade Slot.'], { attachTo: 'Any', restrictions: ['Tribal, Traveler, or Frontier Only'] }),
];

const own = (id, name, tags, effects, rest = {}) => ({ id: 'personal_ff_' + id, name, slot: 'Misc', tags: ['Personal', 'Feudal', ...tags], effects, personal: true, ...rest });
/** Personal Items for Heroes of the Forbidden Fortress. */
export const FEUDAL_PERSONAL = [
  own('takobake_house_sigil', 'Takobake House Sigil', ['Charm'], ['+1 Lore', '+3 Corruption Resistance', 'You are +1 Damage on all Attacks from and against Takobake Enemies.']),
  own('traditional_face_makeup', 'Traditional Face Makeup', [], ['Once per Adventure, you may remove all Status Effect markers you currently have and Recover 1 Grit.']),
  own('scribes_ink', "Scribe's Ink", [], ['+1 Lore', 'Once per Adventure, when a Hero rolls on the Injury or Madness Chart, you may allow them to Re-roll one of the dice.']),
  own('lotus_flower', 'Lotus Flower', [], ['+1 Agility', 'Once per Adventure, Fully Heal your Health.']),
  own('ornate_comb', 'Ornate Comb', [], ['+2 Sanity', 'At the end of each turn, you may Heal 1 Sanity from yourself or an adjacent Hero.']),
  own('lucky_sash', 'Lucky Sash', ['Clothing', 'Belt'], ['+1 Luck', 'Once per Adventure, cancel 1 Hit you have taken, even after Defense rolls are made.'], { slot: 'Belt' }),
  own('tarnished_coin', 'Tarnished Coin', [], ['Once per Adventure, Fully Heal your Sanity and Recover 1 Grit.']),
  own('family_crest', 'Family Crest', ['Icon'], ['+1 Spirit', 'Once per Adventure, cancel a Darkness card.']),
  own('worn_ribbon', 'Worn Ribbon', [], ['+1 Initiative', 'At the end of each Adventure, you may remove 1 Corruption Point from yourself.']),
  own('banner_of_a_fallen_house', 'Banner of a Fallen House', ['Banner'], ['+1 Strength', '+2 Corruption Resistance']),
  own('lock_of_hair', 'Lock of Hair', [], ['+2 Health', '+2 Sanity']),
  own('letter_from_the_emperor', 'Letter from the Emperor', [], ['+1 Max Grit', 'Once per Travel, you may cancel a Travel Hazard on the D6 roll of 3+.']),
  own('battle_gloves', 'Battle Gloves', ['Clothing', 'Gloves'], ['+1 Cunning', 'Once per Adventure, add +3 Damage to one of your Hits.'], { slot: 'Gloves' }),
  own('sacred_flower', 'Sacred Flower', [], ['+1 Corruption Resistance', 'Until you take your first Wound each Adventure, you save Wounds on 3+ as if with Armor.']),
  own('jagged_scar', 'Jagged Scar', ['Scar'], ['+1 Max Grit', 'Start each Adventure and Travel with 1 extra Grit.']),
  own('secret_blade', 'Secret Blade', [], ['Free Attack (Once per Fight): 1 Combat. Does D6 Wounds, ignoring Defense and Armor.']),
  own('worn_sandals', 'Worn Sandals', ['Clothing', 'Boots'], ['+1 Move', 'Whenever you have a Move of 6 or more, Heal 1 Wound or Sanity.'], { slot: 'Feet' }),
  own('dragon_tattoo', 'Dragon Tattoo', ['Tattoo'], ['+2 Health', 'Once per Adventure, use 2 Grit to take an extra Activation at Initiative Level 1.']),
  own('weathered_eye_patch', 'Weathered Eye Patch', [], ['+1 Lore', 'Once per Adventure, Recover Grit up to your Max Grit.']),
];

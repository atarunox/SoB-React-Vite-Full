// Feudal Village: the six Locations of the Forbidden Fortress core box. From Bryan's scans of 29 December 2026.
import { ev, forge, good, horse, svc, tab, token } from './build.js';
const W1 = { weight: 1 }, two = { twoHanded: true };
const slots = (upgradeSlots, rest = {}) => ({ weight: 1, upgradeSlots, ...rest });

export const villageMarket = {
  id: 'villageMarket', name: 'Village Market', description: 'Clothes, Side Bag Tokens, equipment and Magik from the street vendors.',
  events: [
    ev(2, 'Sinister Sorcery', 'In a smoke-filled back room, a dark sorcerer looks up from his gruesome work.', 'Either back out and run, which ends your Day in Town, or stand your ground: Spirit 6+. If passed, gain 25 XP and D6 x $50. If failed, your Location Visit is over and you must discard an Artifact of your choice.'),
    ev(3, 'Tentacles from the Deep', 'A mass of writhing tentacles bursts from the water near the fishing piers.', 'Every Hero in the Village Market must pass a Lore 5+ or Strength 6+ test, or roll once on the Injury Chart. The Village Market is destroyed for the rest of this Town Stay.'),
    ev(4, 'Rival Swordsmen', 'Two armored swordsmen block the back street.', 'Pay them D6 x $100, or D6 Dark Stone, or fight them off: roll 2D6. If the result is equal to or less than your Initiative, gain 50 XP. If not, take 2D6 Wounds, ignoring Defense.'),
    ev(5, 'Market Prices Up', 'Prices are high, and nobody wants to budge.', 'All prices at the Village Market today are +$50.'),
    ev([6, 8], 'Hanging Fish and Desperation', 'The merchants stink of fish and filth. Smells like home.'),
    ev(9, 'Market Prices Down', 'Everyone is ready to make a deal!', 'All prices at the Village Market today are -$50 (minimum $25).'),
    ev(10, 'Winds of Magik', 'You feel a strong flow of elemental magik in the air.', 'Gain 1 Potion Token. When doing Arcane Research today, if you roll at least one 6+, you may gain 1 extra Arcane Research marker.'),
    ev(11, 'Famous Theater Troupe', 'A famous Kabuki troupe performs for one night only!', 'The Theater Performance today costs an extra $50, but you gain 15 XP for each 4+ rolled and automatically Recover a Grit.'),
    ev(12, 'Rare Deal', 'Something on a high shelf at the back of a market stall catches your eye.', 'Draw a World card and then an Artifact from that World. You may purchase it for half its listed price.'),
  ],
  tabs: [
    tab('tokens', 'Side Bag Tokens', [token('vm_sake', 'Sake', 50), token('vm_tonic', 'Tonic', 150), token('vm_bandages', 'Bandages', 50), token('vm_bomb', 'Bomb', 200), token('vm_potion', 'Potion', 50, 'Mystic Potion'), token('vm_salt', 'Salt', 25)]),
    tab('vendors', 'Street Vendors', [
      svc('bath_house', 'Bath House', 50, 'Limit Once per Visit', ['Heal Peril Die Wounds/Sanity (any mix) and gain 10 XP.', 'You may also spend 1 Grit to roll 2D6 for each Parasite you have: on 10+ it is removed.']),
      svc('vm_sell_stone', 'Sell Dark Stone', 'Free', '', 'Sell Dark Stone shards for Peril Die x $20 each. Rolled for each shard.', { sells: { die: 'P', each: 20 } }),
      svc('theater', 'Theater Performance', 50, 'Limit Once per Town Stay', 'Lore 4+. Gain 5 XP for each 4+ rolled. If at least one 6+ was rolled, also Recover a Grit.'),
    ]),
    tab('items', 'Items and Equipment', [
      good('face_powder', 'Face Powder', 'None', [], 100, 'Discard to use. Until the end of the Adventure, once per turn, when gaining XP from Healing, gain 5 XP extra.', { max: 1 }),
      good('rope', 'Rope', 'None', ['Rope'], 250, 'Once per turn, you may roll 2 extra dice for a Skill test. After each use, discard this on the D6 roll of 1 or 2.', { max: 1 }),
      good('walking_sandals', 'Walking Sandals', 'Feet', ['Clothing', 'Boots'], 400, 'Whenever you roll a natural 6 for Move, you may Heal 1 Wound/Sanity (your choice).', W1),
      good('kimono', 'Kimono', 'Coat', ['Clothing', 'Coat', 'Pants'], 550, ['+1 Health', '+1 Sanity', 'Also takes the place of Pants.'], slots(2)),
      good('kataginu', 'Kataginu', 'Coat', ['Clothing', 'Coat', 'Shoulders'], 900, ['+3 Health', 'Also takes the place of Shoulders.'], slots(1)),
      good('samurai_kataginu', 'Samurai Kataginu', 'Coat', ['Clothing', 'Coat', 'Shoulders'], 1450, ['+1 Sanity', 'Whenever the Darkness moves 1 or more spaces forward on the Depth Track, gain 1 Fury.', 'Also takes the place of Shoulders.'], slots(1, { only: ['Samurai'] })),
      good('silk_kimono', 'Silk Kimono', 'Coat', ['Clothing', 'Coat', 'Pants'], 2275, ['+1 Max Grit', '+2 Sanity', 'Whenever a Depth Event is rolled, Recover a Grit.', 'Also takes the place of Pants.'], slots(2, { only: ['Performer', 'Showman'] })),
    ]),
    tab('alley', 'Back Alley Shops (Magik Only)', [
      good('mortar_and_pestle', 'Mortar and Pestle', 'None', ['Magik'], 650, 'Start each Adventure with 1 extra Arcane Powder Token.', { weight: 1, max: 1, only: ['Magik'] }),
      good('potion_belt', 'Potion Belt', 'Belt', ['Container', 'Clothing', 'Belt'], 1225, ['Holds up to 4 extra Potion and Tonic Tokens (any mix).', 'At the start of each Adventure, roll a D6. On 1-4, gain a free Potion Token here. On 5-6, gain a free Tonic Token here.'], { weight: 1, only: ['Magik'] }),
      good('sack_of_infinite_holding', 'Sack of Infinite Holding', 'Container', ['Container', 'Magik'], 3250, ['Holds any number of Items. They are Hidden and have no weight, but may not be used.', 'At the start of your Activation, or of a Day in Town, make a Lore 5+ test. For each 5+ rolled, you may take one Item out.'], { weight: 2, only: ['Magik'] }),
      svc('arcane_research', 'Arcane Research', 'Free', 'Limit Once per Town Stay', 'Lore 5+. If passed, gain 15 XP and 1 Arcane Research marker.', { only: ['Magik'] }),
      svc('arcane_spend', 'Spend Arcane Research', 'Free', '', ['1 marker: remove 1 Corruption Point.', '3 markers: +1 Sanity.', '4 markers: +1 Health.', '9 markers: a new Elemental Magik Spell.', '12 markers: +1 Spirit, Lore, or Cunning (max 6).'], { only: ['Magik'] }),
    ]),
  ],
};

export const swordsmith = {
  id: 'swordsmith', name: 'Swordsmith', description: 'Horses, weapons, armor, and the Dark Stone forge.',
  events: [
    ev(2, 'Dark Stone Poisoning', 'Too long with Dark Stone has driven the swordsmith mad. He comes at you with a hot poker!', 'Strength 5+ or Agility 5+. If failed, lose D6 Health permanently. Either way, the Swordsmith may not be visited for the rest of this Town Stay.'),
    ev(3, 'Wild Horse', 'A horse has broken out of the stables.', 'Strength 5+. If passed, gain $100. If failed, a Random building in Town is destroyed for the rest of this Town Stay. Any Heroes in that building must pass Agility 4+ or roll once on the Injury Chart.'),
    ev([4, 5], 'Cost Increase', 'There is more work than one swordsmith can handle!', 'All purchase prices are +$100. Cancels out ‘Forging Sale!’.'),
    ev([6, 8], 'Black Smoke and a Hammer on Steel', 'Makes you feel alive!'),
    ev([9, 10], 'Forging Sale!', 'Business is slow since the creatures attacked the other night.', 'All purchase prices are -$50 (minimum $10). Cancels out ‘Cost Increase’.'),
    ev(11, 'Rare Find', 'The swordsmith has an Artifact he will trade for Dark Stone.', 'Draw a Fortress Artifact card. You may purchase it for D6+1 Dark Stone.'),
    ev(12, 'Unique Forging', 'He believes you are the ‘Chosen’ Hero, and offers to forge an ancient Rune onto one of your Items.', 'Choose one of your Items with an empty Upgrade slot. It is filled with: Free Attack (Once per Adventure): do D6 Damage to every adjacent Enemy, ignoring Defense.'),
  ],
  tabs: [
    tab('weapons', 'Weapons', [
      good('light_sword', 'Light Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 100, 'Once per turn, you may Re-roll a single Melee To Hit roll.', W1),
      good('yari_spear', 'Yari Spear', 'Hand Weapon', ['Hand Weapon'], 600, ['You may assign Combat Hits to models up to 2 spaces away.', 'Use the D8 for Damage.'], slots(2, two)),
      good('katana', 'Katana', 'Hand Weapon', ['Hand Weapon', 'Blade'], 800, ['+1 Combat', 'If held in both hands, your Initiative is 1 higher.'], slots(1)),
      good('naginata', 'Naginata', 'Hand Weapon', ['Hand Weapon', 'Blade'], 1800, ['You may assign Combat Hits to models up to 3 spaces away.', 'Your Combat Hits are +2 Damage against Enemies that are not adjacent to you.'], slots(2, two)),
      good('feudal_bow', 'Feudal Bow', 'Bow', ['Bow'], 500, ['+1 Initiative', 'Range 8, Shots 1.', 'Critical Hit on 5 or 6.'], slots(2, two)),
      good('samurai_bow', 'Samurai Bow', 'Bow', ['Bow'], 1550, ['+1 Initiative', 'Range 9, Shots 2.', 'Critical Hit on 5 or 6.'], slots(2, { ...two, only: ['Samurai'] })),
      good('dark_stone_shot', 'Dark Stone Shot', 'Ammo', ['Dark Stone', 'Ammo', 'Arrow'], { gold: 200, darkStone: 1 }, ['Lasts one Adventure (replaces current Ammo or Arrow).', 'All of your Gun or Bow Hits are +1 Damage.'], { stone: true }),
      token('sw_flash', 'Flash', 100, 'Flash Powder'),
    ]),
    tab('armor', 'Armor and Equipment', [
      good('tansu_chest', 'Tansu Chest', 'Container', ['Container'], 600, 'Holds up to 8 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.', W1),
      good('house_back_banner', 'House Back Banner', 'None', ['Clothing', 'Banner'], 800, 'Once per Adventure, you and every other Hero on your Map Tile may Recover a Grit.', { weight: 1, only: ['Soldier', 'Samurai'] }),
      good('tent', 'Tent', 'None', ['Survival'], 1200, 'You gain +1 on all Camp Site Hazard rolls.', { max: 1 }),
      good('flute', 'Flute', 'None', ['Music'], 400, 'Use 1 Grit to Heal 1 Sanity from every Hero.', { only: ['Traveler'] }),
      good('field_hat', 'Field Hat', 'Hat', ['Clothing', 'Hat'], 350, ['+1 Health', '+1 Sanity'], slots(1)),
      good('helmet', 'Helmet', 'Hat', ['Clothing', 'Hat'], 400, '+2 Health', slots(1)),
      good('chest_plate', 'Chest Plate', 'Torso', ['Clothing', 'Torso'], 900, 'Armor 6+', W1),
      good('forged_armor', 'Forged Armor', 'Torso', ['Clothing', 'Torso', 'Shoulders'], 2200, ['Armor 5+', 'Gain 1 Fury at the start of each Fight.', 'Also takes the place of Shoulders.'], slots(1, { only: ['Samurai'] })),
    ]),
    tab('upgrades', 'Dark Stone Forge — Upgrades', [
      forge('dark_stone_inlay', 'Dark Stone Inlay', { gold: 700, darkStone: 3 }, ['Gun', 'Bow', 'Hand Weapon'], 1, 'Once per Attack with this Weapon, you may Re-roll one To Hit roll.', { darkStone: true }),
      forge('dark_stone_edge', 'Dark Stone Edge', { gold: 1000, darkStone: 15 }, ['Blade'], 2, 'Your Melee Attacks are now Critical Hits on To Hit rolls of 5 or 6.', { darkStone: 2 }),
      forge('dark_stone_grip', 'Dark Stone Grip', { gold: 1200, darkStone: 8 }, ['Gun', 'Bow', 'Hand Weapon'], 2, ['Gun or Bow: +1 Shot.', 'Hand Weapon: +1 Combat.'], { darkStone: true }),
      forge('dark_stone_bindings', 'Dark Stone Bindings', { gold: 600, darkStone: 12 }, ['Clothing'], 2, ['For Clothing that gives you Armor.', 'Once per turn, when you prevent a Wound with this Armor, prevent 1 extra Wound.'], { darkStone: true }),
      forge('void_core', 'Void Core', { gold: 800, darkStone: 12 }, ['Hand Weapon'], 1, 'Your Combat Hits are +1 Damage.', { darkStone: true, tags: ['Dark Stone', 'Void'] }),
      forge('shadow_ribbon', 'Shadow Ribbon', { gold: 800, darkStone: 6 }, ['Any'], 1, '+1 Corruption Resistance', { tags: ['Charm'], mods: { 'Max Corruption': 1 } }),
    ]),
    tab('transport', 'Transports', [
      horse('fast_horse', 'Feudal Fast Horse', 200, ['Gain 5 XP each time you roll on the Travel Hazard Chart.', 'You have 1 more Agility while Traveling.']),
      horse('cavalry_horse', 'Feudal Cavalry Horse', 200, ['Gain 5 XP each time you roll on the Travel Hazard Chart.', 'You have 1 more Strength while Traveling.']),
      horse('assassins_horse', "Assassin's Horse", 550, 'Once per Travel, you may Re-roll one of your Travel Hazard rolls.', { only: ['Stealth'] }),
      horse('fancy_horse', 'Fancy Horse', 750, 'Whenever you roll doubles on your dice for the Travel Hazard Chart, Recover a Grit.', { only: ['Performer', 'Showman'] }),
      horse('samurai_horse', 'Samurai Horse', 1200, ['Gain 10 XP each time you roll on the Travel Hazard Chart.', 'Start each Travel with 1 extra Grit.'], { only: ['Samurai'] }),
      good('horse_cart', 'Horse Cart', 'Transport', ['Animal', 'Cart', 'Transport', 'Stage Coach'], 3200, ['Can carry up to 6 Heroes. When your Hero Party Travels, each Hero in the Horse Cart gains 15 XP.', 'Once per Travel, you may cancel a result just rolled on the Travel Hazard Chart (before resolving it).', 'Limit 1 per Hero Party.'], { transport: { type: 'StageCoach' }, limit: 'One per posse' }),
    ]),
  ],
};

const CHART = (name, dead, never, extra) => ({ 0: `Dead! ${dead}`, 1: `${never}`, '2-3': `Failed. ${name} is not Healed, and half your money is refunded.`, '4-5': `Success! ${name} is Healed.`, '6+': extra });
export const houseOfHealing = {
  id: 'houseOfHealing', name: 'House of Healing', description: 'Surgery, blood letting, herbs, and Healing Rune Stones.',
  events: [
    ev(2, '“I must feed the Beast!”', 'You catch the Healer feeding the wounded to a demon in the woods, and he runs off.', 'Medical Attention is not available to any Hero for the rest of this Town Stay.'),
    ev(3, 'Dead Inside', 'The fatally wounded rise back up as Dishonored Dead Samurai!', 'Each Hero at the House of Healing: Strength 5+. If passed, gain 20 XP. If failed, take D6 Wounds, ignoring Defense. The House of Healing is closed for the rest of today.'),
    ev([4, 5], 'Too Many Wounded', 'Carts of wounded soldiers fill the streets.', 'All Surgery today is -1 to the roll on the chart (minimum of 0), and all Blood Letting rolls of 4 also do 4 Wounds to the Hero, ignoring Defense.'),
    ev([6, 8], 'The Stench of Death', 'All too familiar on the battlefields and villages of late.'),
    ev([9, 10], 'Warlord’s Surgeon', 'The Healer is an expert surgeon in the service of the local warlord.', 'All Surgery today is +1 to the roll on the chart, and all Blood Letting rolls of 4 also remove a Corruption Point.'),
    ev(11, 'Special Mission', 'The Healer asks you to bring back a sample from another world.', 'Gain a free Specimen Jar.'),
    ev(12, 'Healing Protector', 'The Healer is really a Kitsune guardian spirit.', 'You may roll a D6 for any number of your Injuries, Mutations, and Parasites. On 3+, it is removed. For each 1, take a Corruption Point, with no Willpower save.'),
  ],
  tabs: [
    tab('medical', 'Medical Attention', [
      svc('surgery', 'Surgery', 'D6 x $50', 'Limit One Surgery attempt per Injury/Mutation', 'If you can afford the cost, choose one Injury or Mutation to remove, and roll on the chart.', { resultTable: CHART('It', 'Your Hero dies on the table.', 'Botched. It can never be Healed through Surgery here.', 'Impressive Scar: it is Healed, and you gain +2 Health.') }),
      svc('blood_letting', 'Blood Letting', 50, 'Limit Once per Town Stay', ['Roll up to 3 dice.', 'Each 1, 2, or 3: take that many Wounds, ignoring Defense.', 'Each 4: no effect.', 'Each 5 or 6: remove 1 Corruption Point.']),
      svc('sell_specimen', 'Sell a filled Specimen Jar', 'Free', '', 'The Healers pay D6 x $100 for a filled Specimen Jar.'),
    ]),
    tab('supplies', 'Healing Supplies', [
      token('hh_bandages', 'Bandages', 50), token('hh_herbs', 'Herbs', 125, 'Healing Herbs'), token('hh_tonic', 'Tonic', 150),
      good('specimen_jar', 'Specimen Jar', 'None', ['Glass', 'Science'], 150, 'While in any OtherWorld, you may give up your Move to make a Cunning 5+ test. If passed, the jar is filled. Sell a filled jar at a House of Healing for D6 x $100.', { max: 1 }),
      good('dissection_blade', 'Dissection Blade', 'Hand Weapon', ['Hand Weapon'], 850, "Once per turn, you may add Damage equal to the target's Defense to one of your Melee Critical Hits. No effect if it is Immune to Critical Hits.", { max: 1, restrictions: ['Requires Cunning 4 or higher to use'] }),
      good('healers_gloves', "Healer's Gloves", 'Gloves', ['Clothing', 'Gloves'], 400, 'Once per turn, when you Heal one or more Wounds from a model (including yourself), you may Heal 1 extra.', slots(2)),
      good('warding_talisman', 'Warding Talisman', 'Necklace', ['Amulet', 'Magik'], 250, 'Discard at any time to move every Demon, Ghost, Vampire, and Undead Enemy adjacent to you 1 space in any direction and do 1 Wound to each, ignoring Defense and Armor. A model may only be affected by one Warding Talisman per turn.', { max: 3 }),
      good('toge_crab', 'Togé Crab', 'None', ['Creature'], 925, 'Once per Adventure, take D3 Wounds, ignoring Defense and Armor, to immediately remove up to 2 Status Effect markers.', { max: 1 }),
      good('void_heart', 'Void Heart', 'Necklace', ['Dark Stone', 'Amulet'], { gold: 300, darkStone: 6 }, "Once per Adventure, when KO'd by Wounds, roll a D6. On 5 or 6, you are restored to D3+1 Health instead.", { weight: 1, max: 1, stone: 2 }),
    ]),
    tab('runes', 'Healing Rune Stones', [
      forge('earth_stone', 'Earth Stone', { darkStone: 4 }, ['Clothing'], 1, 'While at full Health, once per turn you may Re-roll a Defense roll. Only one Rune Stone per Item.', { darkStone: true, tags: ['Rune', 'Rune Stone'] }),
      forge('fire_stone', 'Fire Stone', { darkStone: 6 }, ['Clothing'], 2, 'Whenever you Heal or take 5 or more Wounds from a single source, you may Recover a Grit on the D6 roll of 5+. Only one Rune Stone per Item.', { darkStone: true, tags: ['Rune', 'Rune Stone'] }),
      forge('wind_stone', 'Wind Stone', { darkStone: 8 }, ['Clothing'], 1, 'Once per Adventure, Heal Wounds equal to your Move this turn. Only one Rune Stone per Item.', { darkStone: true, tags: ['Rune', 'Rune Stone'] }),
      forge('water_stone', 'Water Stone', { darkStone: 10 }, ['Clothing'], 2, 'Whenever you roll 5 or 6 for Move, Heal 1 Wound. Only one Rune Stone per Item.', { darkStone: true, tags: ['Rune', 'Rune Stone'] }),
    ]),
  ],
};

export const tavern = {
  id: 'tavern', name: 'Tavern', description: 'Sake, gambling, and trouble. A back room for Outlaws, and an upstairs for Stealth Heroes.',
  events: [
    ev(2, 'Assassination Attempt', 'A Ninja Assassin has been hired to kill you. When you step outside for some fresh air, he makes his move!', 'Cunning 5+ (2 rolls of 5+ are needed at Hero Level 3 or higher, 3 at Level 5 or higher). If passed, gain 25 XP. If failed, roll once on the Injury Chart using a single D8 (instead of 2D6).'),
    ev(3, '“You have no Honor!”', 'A drunken gangster insults you, and his friends prepare for a fight.', 'Cunning 6+ to calm things down, or Agility 4+ to escape (leaving the Tavern). If failed, roll once on the Injury Chart, adding +1 to the roll, and your Location Visit is over.'),
    ev(4, 'Tavern Brawl', 'A nasty bar fight has broken out.', 'Strength 5+. If failed, take D6 Wounds, ignoring Defense.'),
    ev([5, 6], 'Dark Tidings', 'A gloomy patron tells of the local garrison, torn to pieces by a brutal Oni.', 'Start the next Adventure with one less Grit than normal.'),
    ev(7, 'A Good Time', 'A round of drinks makes you forget the dark world outside.', 'You may pay $10 to Recover 1 Grit for use in Town.'),
    ev([8, 9], 'A Tall Tale', 'The other patrons inspire you to tell a story of your own.', 'Lore 5+. Gain 10 XP for every 5+ rolled.'),
    ev(10, 'Feeling Mighty', 'You feel like you could take on the world tonight!', 'You are +2 Luck and +2 Strength during this Location Visit. You also gain $25 for each 4 rolled during Test Your Might.'),
    ev(11, 'A Drinking Song', 'A cheerful, drunken chorus fills the tavern.', 'Start the next Adventure with Max Grit.'),
    ev(12, 'Hero of the People', 'The locals recognize you as a true hero.', 'All of your Gambling winnings are doubled during this Location Visit. Gain 2 Sake Tokens.'),
  ],
  tabs: [
    tab('entertainment', 'Entertainment', [
      svc('karuta', 'Samurai Karuta', 50, 'Limit Once per Visit', 'Gambling. Luck 5+. Gain $50 for every 5+ rolled.', { gambling: true }),
      svc('test_might', 'Test Your Might', 'Free', 'Limit Once per Visit', ['Roll dice equal to your Strength.', 'Each 1: take D6 Wounds, ignoring Defense. Each 2: take 2 Wounds, ignoring Defense.', 'Each 5: gain $50.', 'Each 6: gain $200, and you may push your luck and roll another 2 dice.']),
      svc('cho_han', 'Dragon Chō-Han Dice', '$25 - $250', 'Limit Three per Visit', ['Gambling. Choose a Bet and call Chō (Even), Han (Odd), or Ryū (Dragon). Roll 2 white dice and 1 red die.', 'If the red die is higher than both white dice, Ryū wins. Otherwise an Even total of the white dice is Chō, an Odd total is Han.', 'Double your Bet if you chose correctly, or triple it on Ryū.'], { gambling: true }),
      svc('drink_stupor', 'Drink Yourself into a Stupor', 'D6 x $10', 'Limit Once per Town Stay', ['Roll 2D6 (no Grit). Heal Sanity Damage equal to the roll.', 'Doubles: you may also Heal one Madness. Double 6s: or remove a Parasite instead. Double 1s: also lose D3 Sanity permanently.']),
    ]),
    tab('tokens', 'Purchase Items', [token('tv_sake', 'Sake', 50), token('tv_fire_sake', 'Fire Sake', 100), token('tv_strong_sake', 'Strong Sake', 125), token('tv_salt', 'Salt', 25),
      good('sake_cask', 'Sake Cask', 'Container', ['Container'], 300, 'Holds up to 3 Sake Tokens (any Token with ‘Sake’ in its name).', W1)]),
    tab('back', 'The Back Room (Outlaw Only)', [
      svc('tattoo', 'Tattoos', 300, 'Limit One per Town Stay', ['Choose a Tattoo Slot (limit 1 Tattoo in each). While no Equipped Clothing covers it, you gain +2 Health.'], { only: ['Outlaw'] }),
      good('poisoned_dagger', 'Poisoned Dagger', 'Hand Weapon', ['Hand Weapon', 'Poison'], 600, 'Any time you add 1 or more Wound markers to a model from a Combat Hit, add 1 extra (ignoring Armor).', { max: 1, only: ['Outlaw'] }),
      good('pirates_blade', "Pirate's Blade", 'Hand Weapon', ['Hand Weapon', 'Blade'], 1250, ['+1 Combat', '+1 Initiative', 'Your Melee Critical Hits do +1 Damage.'], slots(1, { only: ['Outlaw'] })),
    ]),
    tab('upstairs', 'Upstairs (Stealth Only)', [
      svc('assassination', 'Assassination Contract', 'Free', '', ['Limit one Contract in the Hero Party at a time.', 'Draw a Low Threat card (or Epic at Hero Level 4 or higher). The Enemy with the highest Health on it is your Target.', 'Until completed, at the start of each Fight roll dice equal to the Clues found on this Mission. On any 5+, add 1 model of the Target to the Fight, with +10 Health, +2 Damage, and worth +10 XP.', 'When it is killed, gain $500 (or D6 x $250 and an Artifact from a Random World if Epic). If you are not an Outlaw, take D3 Corruption Hits.'], { only: ['Stealth'] }),
      good('stealth_gi', 'Stealth Gi', 'Torso', ['Clothing', 'Pants', 'Torso'], 1800, ['+2 Health', 'Once per turn, you may Re-roll a single failed Defense roll.', 'Also takes the place of Pants.'], slots(1, { only: ['Stealth'] })),
      good('blow_darts', 'Blow Darts', 'None', ['Dart', 'Poison'], 800, 'Free Attack (Once per Fight): Range 6, Shots 1. Does no Damage, but a target Hit is reduced to Ranged and Melee To Hit 6+ on its next Activation.', { weight: 1, only: ['Stealth'] }),
    ]),
  ],
};

const AURA = 'Limit One Blessed Aura at a time';
export const shrine = {
  id: 'shrine', name: 'Shrine', description: 'Monk Rituals against Madness and Corruption, Blessed Auras, and the Yamabushi Sect.',
  events: [
    ev(2, 'Dragon Worshippers', 'These Monks are not of the Brotherhood at all, but the Order of the Crimson Hand!', 'Strength 6+. If passed, draw a Fortress Artifact card. If failed, choose one Artifact you are carrying and discard it. Either way, the Shrine is destroyed for the rest of this Town Stay.'),
    ev(3, 'Possession', 'One of the Monks rises with a terrible voice, then explodes in a shower of gore.', 'Take 3 Horror Hits. Any Sanity lost is permanent.'),
    ev([4, 5], 'Dark Stone Altar', 'The sacred altar here is inlaid with Dark Stone gems.', 'For the rest of this Town Stay, all Rituals at the Shrine cost 1 Dark Stone in addition to their normal cost.'),
    ev([6, 8], 'The Eternal Fight', 'The Monks sway in unison as they pray for the champions of order.'),
    ev([9, 10], 'A Gift of Blessing', 'The Monks recognize you as a champion of light.', 'Choose any Blessed Aura from the Shrine to gain for free.'),
    ev(11, 'Protective Shield', 'Your mind is steeled against the dread of what lies before you.', 'During the next Adventure, you may cancel one Darkness or Growing Dread card for free.'),
    ev(12, 'Divine Fortitude', 'In quiet reflection, your soul is fortified.', 'Gain D3 Sanity.'),
  ],
  tabs: [
    tab('rituals', 'Monk Rituals', [
      svc('exorcism', 'Exorcism of Madness', 'D6 x $50', 'Limit One Exorcism attempt per Madness', 'If you can afford the cost, choose one Madness to remove, and roll on the chart.', { ritual: true, resultTable: CHART('The Madness', 'A demon consumes your Hero from within.', 'Too Far Gone. It can never be Healed through Exorcism here.', 'Mental Resolve: the Madness is Healed, and you gain +2 Sanity.') }),
      svc('banish', 'Banish Corruption', 100, '', 'Remove D6-2 Corruption Points. If none are removed, take D6 Sanity Damage, ignoring Willpower.', { ritual: true }),
      svc('resurrection', 'Resurrection', '$500 x Hero Level', '', 'Bring any Dead Hero back to life. That Hero is now -1 Max Grit (minimum 1).', { ritual: true }),
    ]),
    tab('auras', 'Blessed Auras', [
      svc('aura_shadows', 'Aura of Shadows', { darkStone: 1 }, AURA, 'For the next Adventure, you pass all Escape tests on the roll of 2+ each.', { group: 'aura', boost: true }),
      svc('aura_fortitude', 'Aura of Fortitude', { darkStone: 2 }, AURA, 'For the next Adventure, you gain Spirit Armor 5+.', { group: 'aura', boost: true, mods: { 'Spirit Armor': '5+' } }),
      svc('aura_yamabushi', 'Aura of the Yamabushi', { darkStone: 2 }, AURA, 'Once during the next Adventure, prevent all Damage you would take from a single Hit. Then, Recover a Grit on the D6 roll of 3+.', { group: 'aura', boost: true }),
      svc('aura_wrath', 'Aura of Wrath', { darkStone: 3 }, AURA, 'Once during the next Adventure, you may add D6 Damage to a single one of your Hits.', { group: 'aura', boost: true }),
      svc('aura_divine_light', 'Aura of Divine Light', { darkStone: 3 }, AURA, 'Once during the next Adventure, you may gain a Cover 4+ save against each Damage Source until the end of the turn.', { group: 'aura', boost: true }),
      svc('aura_guardian', 'Aura of the Guardian', { darkStone: 3 }, AURA, 'For the next Adventure, any time you would gain a Status Effect marker, cancel it on the D6 roll of 5+.', { group: 'aura', boost: true }),
    ]),
    tab('items', 'Purchase Items', [
      good('banishment_scroll', 'Banishment Scroll', 'None', ['Magik', 'Scroll'], 300, 'Free Attack: discard to choose a single Demon or Ghost Enemy on your Map Tile. It takes D6 Wounds, ignoring Defense and Armor (Peril Die Wounds if you are Holy).', { max: 2 }),
      svc('folklore', 'Folklore Tales', 'Free', 'Limit Once per Town Stay', 'Lore 6+. For each 6+ rolled, you may add an extra die to one of your Skill tests during the next Adventure.'),
    ]),
    tab('yamabushi', 'Yamabushi Sect (Holy Only)', [
      good('yamabushi_hat', 'Yamabushi Hat', 'Hat', ['Clothing', 'Hat', 'Holy'], 800, 'Any time you roll a 5 or higher for Move, also gain 1 Ki Token.', slots(1, { only: ['Holy'] })),
      good('balanced_ki_staff', 'Balanced Ki Staff', 'Hand Weapon', ['Hand Weapon', 'Holy'], 1200, ['+1 Max Ki', 'At the end of each turn, you may Heal 1 Wound from each other Hero on your Map Tile.'], slots(1, { max: 1, only: ['Holy'] })),
      good('divine_guardian_staff', 'Divine Guardian Staff', 'Hand Weapon', ['Hand Weapon', 'Holy'], { gold: 4850, darkStone: 12 }, ['+2 Max Ki', 'Your Melee Attacks use the D8 for Damage.', 'Ki Tokens spent to increase Damage on one of your Combat Hits increase the Damage of ALL of your Combat Hits instead, until the end of the turn.'], slots(2, { ...two, stone: true, only: ['Holy'] })),
      good('ki_centered_wrap', 'Ki Centered Wrap', 'Belt', ['Holy', 'Clothing', 'Belt'], 450, ['+2 Health', 'Once per turn, you may spend 1 Ki to Heal 1 Sanity Damage (not enhanced with more Ki).'], slots(1, { only: ['Holy'] })),
      svc('old_texts', 'Consult the Old Texts', 'Free', 'Limit Once per Town Stay (Party)', ['Lore 5+. For each 5+ rolled, choose a specific Enemy Type. During the next Adventure, you are +1 Damage on all of your Attacks against it.', 'If at least one 6 was rolled, once during the next Adventure, when drawing a Threat card, you may search that Threat Deck and choose a card instead.'], { only: ['Holy'] }),
    ]),
  ],
};

export const guardHouse = {
  id: 'guardHouse', name: 'Guard House', description: 'Sell Dark Stone at the Vault, train with the soldiers, and buy armor and weapons.',
  events: [
    ev(2, 'Mad with Power', 'The Lieutenant in command has been driven mad by the Dark Stone.', 'At the start of each Day in Town, each Hero must pass an Agility 5+ or Cunning 5+ test. If failed, leave Town immediately or pay D6 x $50.'),
    ev(3, 'Dark Stone Explosion', 'The Vault explodes, and masses of tentacles reach through a portal!', 'Strength 5+. If passed, gain 20 XP. If failed, lose D6 Dark Stone. Either way, the Guard House is destroyed for the rest of this Town Stay.'),
    ev(4, 'Besieged Village', 'Few guards remain to protect the Village.', 'All rolls on the Town Event and Camp Site Hazard charts are -1 for the rest of this Town Stay.'),
    ev(5, 'Dark Stone Glut', 'The market for Dark Stone has fallen.', 'Dark Stone sold to the Vault is only worth D6 x $10 per shard today.'),
    ev(6, 'Beheading', 'A soldier who ran off in the night is being executed this morning.', 'Discard 1 Grit.'),
    ev(7, 'Farmer’s Find', 'A local farmer has unearthed a strange Artifact in his fields.', 'Draw a World card, then an Artifact from that World. It may be purchased for 2D6 x $100.'),
    ev(8, 'Banners of Honor', 'The banners of several Samurai Clans flutter over the Guard House.', 'Recover 1 Grit and Fully Heal your Health and Sanity.'),
    ev(9, 'Dark Stone Shortage', 'The Vault will pay top dollar!', 'You may sell your Dark Stone shards for D6 x $50 each today.'),
    ev(10, 'Fortification', 'The Samurai reinforce the walls for the next demon attack.', 'Do not roll for a Town Event at the end of this Day in Town.'),
    ev(11, 'War Stories', 'You trade stories of battling unspeakable creatures.', 'Once during the next Adventure, you may Re-roll a Damage roll for one of your Hits.'),
    ev(12, 'Recognition of Honor', 'The Samurai Lieutenant offers you a military standing!', 'You gain the Keyword Soldier. If you already have it, gain +2 Health instead.'),
  ],
  tabs: [
    tab('vault', 'Guard House Vault', [
      svc('gh_sell_stone', 'Sell Dark Stone', 'Free', '', 'Sell Dark Stone shards for D6 x $25 each. Rolled for each shard.', { sells: { die: 6, each: 25 } }),
      svc('train_soldiers', 'Train with Soldiers', 500, 'Limit Once per Town Stay', 'Gain D6 x 25 XP.'),
      svc('rob_vault', 'Rob the Vault', 'Free', 'Limit Once per Town Stay', ['Agility 5+. Gain D6 x $50 for each 5+ rolled. If at least two 6s were rolled, you may draw an Artifact from a Random World instead.', 'For each 1 rolled, take D6 Hits.', 'If failed, make a Cunning 3+ test to escape the jail (gain 20 XP) and flee Town. If that fails, you are executed: your Hero is killed.'], { only: ['Outlaw'] }),
    ]),
    tab('tokens', 'Purchase Items', [token('gh_bomb', 'Bomb', 200), token('gh_flash', 'Flash', 100, 'Flash Powder')]),
    tab('armory', 'Armory', [
      good('marching_boots', 'Marching Boots', 'Feet', ['Clothing', 'Boots'], 150, ['+1 Move', 'Also, add an extra 2 to your Move when you use 1 or more Grit to add to it.'], slots(1)),
      good('armored_boots', 'Armored Boots', 'Feet', ['Clothing', 'Boots'], 600, 'Once per turn, prevent yourself from gaining a Status Effect marker on the D6 roll of 5+ (or a single roll of 4+ if you have both Armored Boots and Armored Gauntlets).'),
      good('armored_gauntlets', 'Armored Gauntlets', 'Gloves', ['Clothing', 'Gloves'], 600, 'Once per turn, prevent yourself from gaining a Status Effect marker on the D6 roll of 5+ (or a single roll of 4+ if you have both Armored Boots and Armored Gauntlets).'),
      good('kabuto_helmet', 'Kabuto Helmet', 'Hat', ['Clothing', 'Hat'], 875, 'Once per turn, prevent 1 Wound that you would take.', slots(1)),
      good('leg_armor', 'Leg Armor', 'Pants', ['Clothing', 'Pants'], 1250, ['-1 Initiative', 'Another Clothing Item you have equipped has its Armor improved by 1 (6+ becomes 5+, best 3+).'], W1),
      good('archers_bow', "Archer's Bow", 'Bow', ['Bow'], 650, ['Range 8, Shots 1.', 'Critical Hit on 5+, or 4+ if you did not move this turn.'], slots(2, two)),
      good('flintlock_pistol', 'Flintlock Pistol', 'Gun', ['Gun', 'Pistol'], 800, ['Free Attack (Once per Fight): Range 5, Shots 1.', 'Critical Hit on 5+.', 'You may use 1 Grit to Ready this Item.'], slots(1)),
      good('flintlock_rifle', 'Flintlock Rifle', 'Gun', ['Gun', 'Rifle'], 900, ['Range 10, Shots 1.', 'Uses the Peril Die +1 for Damage.', 'Hits from this Gun may not be assigned to Enemies adjacent to you.'], slots(3, two)),
    ]),
    tab('military', 'Military Post (Soldier Only)', [
      svc('night_watch', 'Work the Night Watch', 'Free', 'Limit Once per Town Stay', ['Choose a number from 1 to 6, then roll up to 8 dice (no Grit).', 'Each die that did NOT roll that number: gain $50. Each die that DID: take D6 Wounds, ignoring Defense.'], { only: ['Soldier'] }),
      good('iron_matches', 'Iron Matches', 'None', ['Matches'], 250, 'Discard to use. Until the end of the Adventure, once per turn, add D3 Damage to one of your Gun or Bow Hits.', { max: 1, only: ['Soldier'] }),
      good('black_powder_pouch', 'Black Powder Pouch', 'None', [], 675, 'Once per Fight, you may Re-roll any number of your Ranged To Hit rolls or your Damage rolls, just rolled for your Gun Hits.', { weight: 1, only: ['Soldier'] }),
      good('archers_back_banner', "Archer's Back Banner", 'None', ['Clothing', 'Banner'], 1150, 'Once per turn, Re-roll any Ranged To Hit rolls of 1 you just rolled.', { weight: 1, only: ['Soldier'] }),
      good('spearmans_back_banner', "Spearman's Back Banner", 'None', ['Clothing', 'Banner'], 1150, 'Once per turn, Re-roll any Melee To Hit rolls of 1 you just rolled.', { weight: 1, only: ['Soldier'] }),
      good('veterans_shoulder_pads', "Veteran's Shoulder Pads", 'Shoulders', ['Clothing', 'Shoulders'], 1800, 'You take 1 less Damage from Hits done by Enemies adjacent to you (minimum of 1), unless the Hit ignores Defense or Armor.', { weight: 1, only: ['Soldier'] }),
      good('veterans_rifle', "Veteran's Rifle", 'Gun', ['Gun', 'Rifle'], 2850, ['Range 12, Shots 2.', 'Uses the Peril Die +1 for Damage.', 'Hits from this Gun may not be assigned to Enemies adjacent to you.'], slots(1, { ...two, only: ['Soldier'] })),
    ]),
  ],
};

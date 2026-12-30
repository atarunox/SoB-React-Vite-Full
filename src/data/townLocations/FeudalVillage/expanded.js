// Feudal Village: the Locations added by the Feudal Village expansion, and the Village charts.
// From Bryan's scans of 29 December 2026.
import { ev, forge, good, horse, svc, tab, token } from './build.js';
const W1 = { weight: 1 }, two = { twoHanded: true };
const slots = (upgradeSlots, rest = {}) => ({ weight: 1, upgradeSlots, ...rest });

export const samuraiLord = {
  id: 'samuraiLord', name: 'Samurai Lord', description: 'An audience with the Warlord, his bounty, and an armory for Soldiers.',
  events: [
    ev(2, 'Paranoid Madness', 'The Samurai Lord no longer knows friend from foe. “Seize them!”', 'Every Hero here today: Strength 5+. If passed, gain 25 XP. If failed, take D8 Wounds, ignoring Defense. Either way, your Location Visit is over and, on the D6 roll of 1 or 2, the Samurai Lord is closed for the rest of the Town Stay.'),
    ev(3, 'Corrupted Advisors', 'The Advisors to the Samurai Lord cannot be trusted.', 'Roll 4 dice (no Grit). For each 1 rolled, add an extra Elite ability to the first Threat card drawn next Adventure.'),
    ev(4, 'Sinister Court Magician', 'The Court Magician has dabbled in the powers of the Void.', 'All Heroes here today must discard 1 Grit. If you cannot, take D6 Corruption Hits.'),
    ev(5, 'Cold Response', 'The Samurai Lord and his Advisors do not seem happy to see you.', 'All Heroes here today roll 1 less die on any Skill tests for Audience entries.'),
    ev([6, 8], 'Rigid Respect', 'Everyone is deadly serious in the halls of the castle.'),
    ev(9, 'Veteran Samurai', 'The captain of the guard has much wisdom to offer.', 'Roll 1 extra die on the tests for Consult Court Advisors and March to War, and 1 less die for Assassination Attempt. Refine Your Tactics costs $200 less today.'),
    ev(10, 'Escalating Conflict', 'The war with the demons has come to the gates of the village.', "You may draw an additional Low Threat card to add to the Warlord's Bounty. When any Hero Marches to War this Town Stay, they roll dice equal to twice their Cunning, and if more dice roll 1, 2, or 3 than 4, 5, or 6, they roll once on the Injury Chart."),
    ev(11, 'Expecting You', 'Your reputation precedes you.', 'Every Hero here may Recover a Grit, and you may add 2 dice to the Skill test when Asking for War Aid today.'),
    ev(12, 'Yamabushi Honor', 'His house fought alongside the Yamabushi in the first Dragon War.', 'You may draw a Fortress Artifact (draw 3 and choose 1 if you are a Traveling Monk). Also, choose one bonus from Ask for War Aid without rolling.'),
  ],
  tabs: [
    tab('audience', 'An Audience with the Warlord', [
      svc('tribute', 'Pay Tribute', 100, 'Limit Once per Town Stay', 'Once during this Town Stay, you may Re-roll a single Chart roll (all dice just rolled on any Chart).', { audience: true }),
      svc('assassinate', 'Assassination Attempt', 'Free', 'Limit Once per Town Stay', ['Take D6 Corruption Hits and make an Agility 6+ test. Successes needed: 1 in a Small Village, 2 in a Medium one, 3 in a Large one.', 'If passed, gain 2D6 x $100 and draw that many Fortress Artifacts.', 'If failed, make a Cunning 6+ test to escape. If that fails, you are killed.', 'Either way, the Samurai Lord is closed for the rest of this Town Stay, and any War Aid is canceled.'], { audience: true, only: ['Stealth'] }),
      svc('war_aid', 'Ask for War Aid', 'Free', 'Limit Once per Town Stay for all Heroes', ['Lore 6+. For each 6+ rolled, choose one bonus for the next Adventure (limit 1 of each):', 'All Heroes start with a free Bandages or Sake Token.', 'One Hero draws a Fortress Artifact, borrowed just for the next Adventure.', 'At the start of the first Fight, each Enemy takes D6 Wounds, ignoring Defense.', 'D3 Ashigaru Allies join your Hero Party for free.', 'If failed, all Enemies in the next Adventure gain 1 free Elite ability.'], { audience: true }),
      svc('advisors', 'Consult Court Advisors', 'D6 x $25', 'Limit Once per Town Stay', ['Spirit 5+. For each 5+ rolled, draw a Scavenge card and resolve its effects.', 'If you draw 2 or more Nothing Here cards, you may cancel the first Depth Event of the next Adventure.', 'Any Darkness or Growing Dread cards are drawn at the start of the next Adventure instead.'], { audience: true }),
      svc('bounty', "Warlord's Bounty", 'Free', 'Limit Once per Town Stay for all Heroes', ['Draw a Low Threat card. Until the end of the next Adventure, any Enemy listed on it is worth Gold when killed.', 'Enemies with a fixed XP value are worth that much in Gold to the Hero that killed it.', 'Enemies with variable XP (such as 10 XP +5 per Wound) are worth 10 x the base XP in Gold to every Hero.']),
    ]),
    tab('tokens', 'Purchase Items', [token('sl_fire_sake', 'Fire Sake', 100), token('sl_hellfire_sake', 'Hellfire Sake', 300), token('sl_bomb', 'Bomb', 200)]),
    tab('armory', "The Warlord's Armory (Soldier Only)", [
      forge('crescent_moon', 'Crescent Moon', 225, ['Hat'], 1, 'At the start of each turn during a Fight, Heal 1 Wound. Limit one Adornment.', { tags: ['Adornment'], only: ['Soldier'] }),
      forge('antlers', 'Antlers', 325, ['Hat'], 1, 'At the start of each turn during a Fight, Heal 1 Sanity. Limit one Adornment.', { tags: ['Adornment'], only: ['Soldier'] }),
      forge('tentacles', 'Tentacles', 750, ['Hat'], 1, 'While in an OtherWorld, at the start of each turn during a Fight, gain 1 Fury Token. Limit one Adornment.', { tags: ['Adornment'], only: ['Soldier'] }),
      forge('oni_horns', 'Oni Horns', 1250, ['Hat'], 1, 'Once per Adventure, gain D6 Fury Tokens. Limit one Adornment.', { tags: ['Adornment'], only: ['Soldier'] }),
      forge('dark_stone_maedate', 'Dark Stone Maedate', 3300, ['Hat'], 1, 'Once per turn, during a Fight, you may spend 1 less Fury to activate one of your Samurai Battle Tactics. Limit one Adornment.', { tags: ['Adornment', 'Dark Stone'], darkStone: true, only: ['Soldier'] }),
      good('folded_dark_stone_katana', 'Folded Dark Stone Katana', 'Hand Weapon', ['Hand Weapon', 'Blade'], 8450, ['+2 Combat', '+3 Max Fury', 'You gain the Keyword Samurai.', 'You may use Fury.', 'At the start of each Adventure, draw a Warrior Samurai Battle Tactics card to use just for this Adventure.'], { weight: 1, twoHanded: true, stone: 3, only: ['Soldier'] }),
      svc('refine_tactics', 'Refine Your Tactics', 1000, 'Limit Once per Town Stay', 'Discard one of your Samurai Battle Tactics, then draw a new one to replace it (draw 2 and choose 1).', { only: ['Soldier'] }),
      svc('march_to_war', 'March to War', 'Free', 'Limit Once per Town Stay', ['Cunning 4+. Gain 10 XP for each 4+ rolled. For every 6+ rolled, also draw a Loot card.', 'If failed, roll once on the Injury Chart.', 'This ends your Location Visit.'], { only: ['Soldier'] }),
    ]),
  ],
};

export const PACHINKO = { 2: 'Purity Elixir', 3: 'Amulet of Light', 4: 'Fortress Artifact', 5: 'Gear', 6: 'D6 Dark Stone', 7: 'D6 x $100', 8: '2D6 x $100', 9: 'Gear', 10: 'Artifact from a Random World', 11: 'Vitality Elixir', 12: 'Fortitude Elixir or Vitality Elixir' };
export const gamblingParlor = {
  id: 'gamblingParlor', name: 'Gambling Parlor', description: 'Dark Stone Pachinko, cards, dice, and strong drink.',
  events: [
    ev(2, 'Assassination Attempt', 'A rival tries to knife you while your back is turned.', 'Cunning 5+ or Lore 6+. If failed, roll on the Injury Chart with only a single D6 (instead of 2D6).'),
    ev(3, '“You are Cheating!”', 'A drunken samurai steps back from the table and draws his sword.', 'Either make a Luck 4+ test to escape (your Location Visit ends and you gain an extra Unwanted Attention marker), or draw your own weapon: roll a D6. If it is less than your Initiative (6 always fails), collect your winnings of D6 x $50. If you fail at either, roll once on the Injury Chart.'),
    ev([4, 5], 'Bad Luck Tonight', 'It does not feel like a winning night.', 'Heroes may not Re-roll or modify their dice in any way on any Gambling here today.'),
    ev([6, 8], 'Cheering Roars and Quiet Despair', 'Winners roar, while those down on their luck linger in the shadows.'),
    ev([9, 10], 'On a Roll', 'It feels like anything is possible tonight!', 'Once per Gambling event today, you may Re-roll any number of dice you just rolled. This is lost if you play a Gambling event and lose.'),
    ev(11, 'Drinks on the House', 'The owner is having a good night.', 'Every Hero at the Gambling Parlor may immediately gain 1 of the Side Bag Tokens sold here for free.'),
    ev(12, 'Destiny of a Hero', 'An old woman hands you a small wrapped package, then disappears.', 'Roll once on the Dark Stone Pachinko Reward Chart.'),
  ],
  tabs: [
    tab('pachinko', 'Dark Stone Pachinko', [
      svc('pachinko', 'Dark Stone Pachinko', { darkStone: 1 }, 'Limit 3 times per Visit', ['Gambling. The Peril Die sets the Current Value. Guess if the next D6 will be higher or lower.', 'Wrong: you lose. The same: pay another Dark Stone or lose. Right: it is the new Current Value, and you guess again.', 'You win when 3 dice of the same number have been rolled. Then roll 2D6 for your prize. These dice may never be Re-rolled.'], { gambling: true, resultTable: PACHINKO }),
    ]),
    tab('gambling', 'Entertainment — Gambling', [
      svc('cutthroat_karuta', 'Cutthroat Karuta', 50, 'Limit Once per Visit', ['Gambling. Luck 4+. Take 1 Wound, ignoring Defense and Armor, for each die that does not get 4+.', 'Gain $50 for every 4 or 5 rolled, and $100 for every 6+ rolled.'], { gambling: true }),
      svc('stacking_bones', 'Stacking Bones', '$25 - $200', 'Limit 3 times per Visit', ['Gambling. Roll 6 dice. Stack any dice that match each other, then roll the rest and stack again, on an existing stack or a new one.', 'The game ends when you roll and place nothing, or have no dice left.', 'With a stack of 4 or more dice you win Double your Bet, or Triple if that stack shows 6s.'], { gambling: true }),
      svc('gp_sell_stone', 'Cash in Dark Stone', 'Free', '', 'Sell Dark Stone shards for $50 each.', { sells: { flat: 50 } }),
    ]),
    tab('tokens', 'Side Bag Tokens', [token('gp_sake', 'Sake', 50), token('gp_strong_sake', 'Strong Sake', 125), token('gp_fire_sake', 'Fire Sake', 100), token('gp_hellfire_sake', 'Hellfire Sake', 300), token('gp_void_sake', 'Void Sake', 150)]),
    tab('items', 'Purchase Items', [
      svc('stone_tattoo', 'Dark Stone Tattoo', '$500 and X Dark Stone', '', '+1 Max Grit, and +X Health, where X is the Dark Stone spent (maximum 10). Limit 1 per Hero.', { villageType: 'outlawHaven' }),
      good('poor_losers_blade', "Poor Loser's Blade", 'None', [], 600, 'Once per Fight, for each Combat die miss you have for your Melee Attack, you may add +1 Damage to one of your Hits for that Attack.', { weight: 1, max: 1, stone: true }),
      good('gp_tansu_chest', 'Tansu Chest', 'Container', ['Container'], 600, 'Holds up to 8 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.', W1),
    ]),
  ],
};

export const sacredGarden = {
  id: 'sacredGarden', name: 'Sacred Garden', description: 'The Sacred Spring, Yamabushi Sacred Runes, and healing plants.',
  events: [
    ev(2, 'Visions of a Fiery End', 'Your mind is blasted by visions of a world consumed in dragon fire.', 'Lore 6+. If passed, you may begin the next Adventure with Max Grit. If failed, roll twice on the Madness Chart and use the lower of the two results.'),
    ev(3, 'Void Corruption', 'The waters of the garden run black with the taint of the Void!', 'Before using any Event of the Sacred Spring today, the Hero must first take D3 Corruption Hits.'),
    ev(4, 'Angry Monkeys', 'The monkeys have come down from the mountain and overrun the garden.', 'Every Hero at the Sacred Garden today: Lore 5+. If failed, take 2D6 Wounds, ignoring Defense.'),
    ev(5, 'Crumbling Lanterns', 'The old stonework has fallen into disrepair.', 'Move the Darkness marker 1 space forward on the Town Event Track.'),
    ev([6, 8], 'Cherry Blossoms and Flowing Water', 'The calm of the garden brings you to an instant peace.'),
    ev(9, 'Centering Your Mind', 'Closing your eyes, you center your mind and spirit.', 'During Meditation today, you may roll 2 extra dice on the Spirit test.'),
    ev(10, 'Hero’s Journey', 'The garden’s caretakers honor your warrior’s heart.', 'You may pay 1 less Dark Stone than normal (or 2 less if Holy) for anything at the Sacred Garden today.'),
    ev(11, 'Shadow’s Call', 'For days, you have heard the Darkness whisper in your mind.', 'You may Re-roll any number of the dice once when you Confront the Darkness today.'),
    ev(12, 'Wisdom of the Ages', 'The spirit of a long dead Yamabushi master shares his wisdom.', 'Your Attacks are now +1 Damage against Dragon Army Enemies (Limit 1 per Hero).'),
  ],
  tabs: [
    tab('spring', 'The Sacred Spring', [
      svc('meditation', 'Meditation', 'Free', 'Limit Once per Town Stay', 'Spirit 6+. If passed, during the next Adventure you gain Spirit Armor 3+. This is lost as soon as you take any Sanity Damage.', { spring: true }),
      svc('commune', 'Commune with Ancestors', 'Dark Stone = Hero Level', 'Limit Once per Town Stay', ['Pay 1 Dark Stone per Hero Level and roll that many dice. Gain 10 XP for every 4+.', 'If at least one 6 was rolled, choose a Skill: you are +1 to it during the next Adventure.'], { spring: true }),
      svc('holy_spring', 'Drink from the Holy Spring', 200, 'Limit Once per Town Stay', ['Choose a Mutation or Curse and make a Lore 6+ test (a Curse needs two or more 6+).', 'If passed, remove it. If failed, take D6 Wounds, ignoring Defense and Armor.'], { spring: true }),
      svc('confront', 'Confront the Darkness', { darkStone: 2 }, 'Limit Once per Town Stay for all Heroes', ['Roll up to 4 dice (no Grit). For every 5+, cancel the next Darkness card drawn during the next Adventure.', 'If at least one 6 was rolled, also cancel the first Growing Dread card drawn.', 'For each 1 or 2 rolled, take 1 Corruption Hit.'], { spring: true }),
    ]),
    tab('runes', 'Yamabushi Sacred Runes', [
      forge('enlightenment_rune', 'Enlightenment Sacred Rune', { darkStone: 6 }, ['Any'], 2, 'Once per Adventure, you may use your Ability Tokens at double their normal effect each until the end of the turn. Only one Sacred Rune per Item.', { darkStone: true, tags: ['Rune', 'Sacred Rune'] }),
      forge('fearless_rune', 'Fearless Sacred Rune', { darkStone: 8 }, ['Any'], 1, 'Once per Adventure, you are immune to all Fear and Terror effects until the end of the Fight (or the turn if not in a Fight). Only one Sacred Rune per Item.', { darkStone: true, tags: ['Rune', 'Sacred Rune'] }),
      forge('sacrifice_rune', 'Sacrifice Sacred Rune', { darkStone: 10 }, ['Any'], 1, 'Once per Adventure (for the Hero Party), you may take 2D6 Wounds, ignoring Defense, to cancel a Depth Event just rolled. Only one Sacred Rune per Item.', { darkStone: true, tags: ['Rune', 'Sacred Rune'] }),
      forge('destiny_rune', 'Destiny Sacred Rune', { darkStone: 6 }, ['Any'], 2, "At the start of a turn, while KO'd, discard this Sacred Rune to immediately Recover, Healing 2D6 Wounds/Sanity (any mix), with no roll on the Injury or Madness Chart. Only one Sacred Rune per Item.", { darkStone: true, tags: ['Rune', 'Sacred Rune'], only: ['Holy', 'Magik', 'Myth'] }),
    ]),
    tab('items', 'Purchase Items', [
      token('sg_potion', 'Potion', 40, 'Mystic Potion'), token('sg_tonic', 'Tonic', 125), token('sg_bandages', 'Bandages', 40), token('sg_herbs', 'Herbs', 125, 'Healing Herbs'),
      good('winter_stone', 'Winter Stone', 'Charm', ['Magik', 'Charm'], 250, 'You may discard this when the Darkness marker would move one or more spaces on the Depth Track. Prevent that movement, but take Horror Hits equal to the current position of the Darkness marker.', { max: 1, only: ['Holy', 'Magik', 'Myth'] }),
      good('wayward_sword', 'Wayward Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 850, ['Your Attacks are +1 Damage against Myth and Void Enemies.', 'If held in both hands, you may also use the D8 for your Melee To Hit rolls.'], slots(2, { only: ['Myth', 'Traveler'] })),
      good('enchanted_parasol', 'Enchanted Parasol', 'Hand Weapon', ['Hand Weapon', 'Parasol'], 1800, ['Once per turn, choose one adjacent Enemy model before it Attacks. It needs one higher than normal on its To Hit rolls against you this turn.', 'You may ignore Weather effects.'], slots(2, { max: 1, only: ['Magik', 'Performer'] })),
      good('defender_of_mankind', 'Defender of Mankind', 'Belt', ['Clothing', 'Belt'], 2200, 'Once per Adventure, use 2 Ability Tokens to do 2 Wounds, ignoring Defense, to every adjacent Enemy. For each Wound done this way, you may Heal 1 Wound.', { weight: 1, only: ['Holy'] }),
    ]),
  ],
};

const TRIAL = 'Limit One Trial per Town Stay';
export const brotherhoodTemple = {
  id: 'brotherhoodTemple', name: 'Brotherhood Temple', description: 'Train with the warrior monks, and take their Trials.',
  events: [
    ev(2, 'Dark Secrets', 'Black robes and white masks: this is the Order of the Crimson Hand!', 'Agility 6+. If passed, gain 25 XP. If failed, you are thrown through a Void Gate: your Town Stay is over. Gain D6 x 10 XP, and roll once on the Madness Chart.'),
    ev(3, 'Shadows in the Sky', 'A band of Tengu sweeps over the courtyard.', 'Roll 8 dice. For every 1, 2, or 3, take that many Wounds, ignoring Defense. For every 4+, gain 5 XP.'),
    ev(4, 'Training Accident', 'One of the monks has been killed in training.', 'Brotherhood Training and Trials are not available today.'),
    ev(5, 'Suspicious Looks', 'The monks do not seem to trust an outsider.', 'Lore 5+. If failed, all prices for you at the Brotherhood Temple are +$100 today.'),
    ev([6, 8], 'Huh… Huh… Huh “AGAIN!”', 'The warrior monks train in unison for battle.'),
    ev(9, 'Sharpened Blades', 'The monks sharpen their blades for battle.', 'You gain Sharpen Blades for free.'),
    ev(10, 'Battle Ceremony', 'You steel your mind for the coming war.', "Spirit 5+. If passed, during the next Adventure, the first time you would be KO'd, you are reduced to 1 Health/Sanity instead (whichever would have KO'd you)."),
    ev(11, 'Veteran Training Master', 'The temple is headed by a veteran of the Oni Uprising.', 'Any Hero that passes the test for Brotherhood Training during this Town Stay gains D3 markers instead of only 1.'),
    ev(12, 'Kitsune Guardian', 'A Kitsune guardian steps out of the shadows with a message of hope.', 'Choose any Skill and make a 6+ test. For each 6+ rolled, gain +1 Sanity (Limit +3).'),
  ],
  tabs: [
    tab('courtyard', 'Temple Courtyard — Training and Trials', [
      svc('training', 'Brotherhood Training', 'Free', 'Limit Once per Town Stay', 'Agility 5+. If passed, gain 10 XP and 1 Brotherhood Training marker.', { courtyard: true }),
      svc('spend_training', 'Spend Brotherhood Training', 'Free', '', ['1 marker: next Adventure your Critical Hits are +1 Damage.', '3 markers: remove a Madness or Injury.', '5 markers: +1 Health and +1 Sanity.', '11 markers (Limit 1): a second Starting Upgrade. Use 2 Grit at any time during an Adventure to swap to it, or back.', '2 markers (Limit 1, needs 2 Trials): +1 Damage against Dragon Army.', '3 markers (Limit 1, needs 3 Trials): +1 Damage against Demons.', '5 markers (Limit 1, needs 4 Trials): +1 Damage against all Enemies.']),
      svc('trial_initiate', 'Initiate Trial', 250, TRIAL, 'Also costs 1 Brotherhood Training marker. Lore 5+. If passed, gain 50 XP.', { courtyard: true, group: 'trial' }),
      svc('trial_monkey', 'Monkey Trial', 400, TRIAL, ['Needs the Initiate Trial. Make a Melee Attack with your equipped Items. Each Training marker you spend adds 2 Combat dice.', 'With 5 or more Hits: Once per Adventure, you may Re-roll all of your missed To Hit rolls for a Melee Attack (even if already Re-rolled).'], { courtyard: true, group: 'trial' }),
      svc('trial_serpent', 'Serpent Trial', 800, TRIAL, ['Needs the Monkey Trial. Make a Ranged Attack with your equipped Items (or a Training Bow, Shots 2). Each Training marker you spend adds 2 Shots.', 'With 5 or more Hits: Once per Adventure, you may Re-roll all of your missed To Hit rolls for a Ranged Attack (even if already Re-rolled).'], { courtyard: true, group: 'trial' }),
      svc('trial_dragon', 'Dragon Trial', 2000, TRIAL, ['Needs the Serpent Trial. Choose 3 Skills and make a 6+ test in each. Each Training marker you spend adds 2 dice to one of them.', 'If all 3 are passed: Once per Adventure, you may Re-roll all of your missed Defense rolls just made (even if already Re-rolled).'], { courtyard: true, group: 'trial' }),
      svc('sharpen_blades', 'Sharpen Blades', { darkStone: 1 }, 'Limit Once per Town Stay', 'Your Combat Hits are +1 Damage during the first Fight of the next Adventure.', { boost: true }),
    ]),
    tab('weapons', 'Weapons', [
      good('initiate_spear', 'Initiate Spear', 'Hand Weapon', ['Hand Weapon'], 800, ['You may assign Combat Hits to models up to 2 spaces away.', 'Once per turn, use 1 Dark Stone to add +2 Damage to one of your Combat Hits.', 'If held in both hands, use the D8 for Damage.'], slots(1)),
      good('brotherhood_naginata', 'Brotherhood Naginata', 'Hand Weapon', ['Hand Weapon', 'Blade'], 2100, ['You may assign Combat Hits to models up to 3 spaces away.', 'Your Combat Hits are +2 Damage against Enemies that are not adjacent to you.', 'Once per turn, when you kill a Demon or Dragon Army Enemy, gain +1 Combat for this Attack.'], { weight: 1, ...two }),
      good('brotherhood_bow', 'Brotherhood Bow', 'Bow', ['Bow'], 300, ['Range 8, Shots 1.', 'Critical Hit on 5 or 6.', 'Once per turn, use 1 Dark Stone to add +2 Damage to one of your Bow Hits.'], slots(2, two)),
    ]),
    tab('items', 'Purchase Items', [
      token('bt_bandages', 'Bandages', 50), token('bt_magik_tonic', 'Magik Tonic', 250, 'Brotherhood Magik Tonic'),
      good('hand_chalk', 'Hand Chalk', 'None', [], 25, 'Discard to use during a Fight. Until the end of the Fight, you may Re-roll your Melee To Hit rolls of 1.', { max: 3 }),
      good('warrior_sandals', 'Warrior Sandals', 'Feet', ['Clothing', 'Boots'], 800, 'Whenever you roll a natural 6 for Move, you roll 1 extra Combat die until the end of the turn.', W1),
      good('sohei_pants', 'Sohei Pants', 'Pants', ['Clothing', 'Pants'], 1250, 'Once per turn, when you use a Grit, Recover a Grit on the D6 roll of 5 or 6.', slots(1, { only: ['Holy'] })),
      good('sohei_armor', 'Sohei Armor', 'Torso', ['Clothing', 'Coat', 'Torso'], 2850, ['+1 Max Grit', 'Armor 5+', 'Once per Fight, take D6 Wounds, ignoring Defense and Armor, to Recover D3 Ability Tokens.', 'Also takes the place of a Coat.'], slots(2, { only: ['Holy'] })),
      forge('chin_strap', 'Chin Strap', 1000, ['Hat'], 1, 'Once per Adventure, tighten the Chin Strap to gain Ability Tokens equal to your unmodified Move roll just rolled.', { tags: ['Chin'], only: ['Samurai', 'Holy'] }),
    ]),
  ],
};

export const westernTradingPost = {
  id: 'westernTradingPost', name: 'Western Trading Post', description: 'Imports from Europe, India, and China. Sell Gear and Artifacts for a possible profit.',
  events: [
    ev(2, 'Warlord’s Edict', 'The Warlord sends armed soldiers to make the Westerners leave.', 'Every Hero here: Cunning 5+. If passed, gain 20 XP. If failed, take D6 x your Hero Level Wounds, ignoring Defense. Either way, your Location Visit is over and the Western Trading Post is closed for the rest of this Town Stay.'),
    ev(3, 'Wild Stallion', 'A fierce Arabian Stallion smashes through a neighboring shop!', 'Roll a D6. On 1-3 the Location one spot lower on the Town Map is Destroyed, on 4-6 the one a spot higher. Any Heroes there may complete their Location Visit, but then take 2D6 Wounds, ignoring Defense.'),
    ev(4, 'Pressure to Convert', 'The holy men push all who enter to consider their word.', 'Every Hero here: Spirit 5+. If passed, gain 10 XP and you may Recover a Grit. If failed, you must purchase Conversion if able, or leave, ending your Location Visit.'),
    ev(5, 'Trade Shortage', 'The most popular goods are nearly sold out.', 'All prices at the Western Trading Post today are +$100.'),
    ev([6, 8], 'High Winds and Hearty Laughter', 'The trading company is in good spirits.'),
    ev(9, 'Favorable Trade', 'The traders are well stocked and in a good mood.', 'All prices at the Western Trading Post today are -$50 (minimum of $25).'),
    ev(10, 'A Gift, From the West', 'The head of the expedition sees you as a warrior of honor.', 'Gain D3 Wine Tokens.'),
    ev(11, 'Armed Guards', 'Soldiers in European steel stand watch.', 'You may Recover 1 Grit. Do not roll for a Town Event at the end of this Day in Town.'),
    ev(12, 'Expedition Spoils', 'Their trade route led them through OtherWorlds.', 'Draw D3 Artifacts from Random OtherWorlds. Any Hero here today may purchase one of them for its listed value +$100.'),
  ],
  tabs: [
    tab('provisions', 'Provisions and Trade', [
      token('wt_bandages', 'Bandages', 40), token('wt_wine', 'Wine', 75, 'Portuguese Wine'), token('wt_spice', 'Spice', 40, 'Rare Spices'), token('wt_herbs', 'Exotic Herbs', 175), token('wt_oil', 'Lantern Oil', 175, 'Refined Lantern Oil'), token('wt_flash', 'Flash', 90, 'Flash Powder'),
      svc('trade_card', 'Sell a Gear or Artifact card', 'Free', '', ['Sell a card for its value, then roll a D6.', '1: Loss, -$50 (minimum $25). 2-3: Break Even. 4: Profit, +$100. 5: Good Profit, +$200. 6: A Steal, + Peril Die x $100.'], { trades: true }),
      svc('wt_sell_stone', 'Sell Dark Stone', 'Free', '', 'Sell Dark Stone shards for D6 x $30 each. Rolled for each shard.', { sells: { die: 6, each: 30 } }),
      svc('conversion', 'Conversion', 500, '', ['Not available to Holy Heroes. Gain +1 Spirit and the Keyword Holy.', 'Any time you visit a Town Location that includes Gambling, roll a D6. On 1, you lose this bonus.'], { notFor: 'Holy' }),
    ]),
    tab('imports', 'Trade Route Imports', [
      forge('chinese_silk', 'Chinese Silk', 400, ['Clothing'], 2, ['+2 Health', 'Once per Fight, you may Re-roll an Escape test.'], { tags: [], mods: { Health: 2 } }),
      forge('indian_teakwood', 'Indian Teakwood', 525, ['Container'], 0, "This Container's holding capacity is increased by 2. Limit 1.", { tags: [] }),
      forge('indian_scarlet_cloth', 'Indian Scarlet Cloth', 2225, ['Clothing'], 1, 'During the first turn of a Fight, all Enemy Combat Hits do 1 less Damage to you than normal (minimum of 1). Limit 1.', { tags: [] }),
      horse('arabian_stallion', 'Arabian Stallion', 1500, 'Once per Travel, you may outrun (personally ignore the effects of) a single Travel Hazard on the D6 roll of 3+, before any other rolls are made for it.'),
    ]),
    tab('equipment', 'Weapons and Equipment', [
      good('explorers_trunk', "Explorer's Trunk", 'Container', ['Container'], 1500, ['Holds 3 extra Side Bag Tokens.', 'Any time a Travel Hazard would cause you to discard a Side Bag Token, Item, or Dark Stone, roll a D6. Ignore it on 5 or 6.'], slots(1)),
      good('fencing_rapier', 'Fencing Rapier', 'Hand Weapon', ['Hand Weapon', 'Blade'], 925, ['+1 Initiative', 'Once per turn, you may Re-roll a Melee To Hit roll.'], slots(2)),
      good('sailors_crossbow', "Sailor's Crossbow", 'Bow', ['Bow'], 500, ['Range 6, Shots 1.', '+1 Damage at half Range or less.', 'Ignores Armor.'], slots(2, two)),
      good('portuguese_arquebus', 'Portuguese Arquebus', 'Gun', ['Gun', 'Rifle'], 750, ['Range 8, Shots 1.', 'Use the D8 for Damage.', 'If you do not move, you may Re-roll one of your missed Ranged To Hit rolls.'], slots(2, two)),
    ]),
  ],
};

/** Roll 2D6 each morning a Hero slept at the Camp Site. */
export const VILLAGE_CAMP_HAZARDS = [
  { from: 0, to: 1, name: 'Hired Cutthroat', text: 'Luck 6+. If passed, gain 100 XP. If failed, take D6 x your Hero Level Wounds, ignoring Defense and Armor. If this reduces you to 0 Health, you are killed.' },
  { from: 2, to: 2, name: 'Demon Attack!', text: "Agility 5+ or Cunning 5+. If passed, gain 50 XP, but you must flee the village (your Town Stay is over). If failed, take 3D6 Wounds, ignoring Defense. If KO'd, you are carried off by the demons and killed. If not KO'd, gain 2D6 x 10 XP." },
  { from: 3, to: 3, name: 'Robbed', text: 'Lose D6 Dark Stone. If you do not have enough, lose all you have plus D6 x $50.' },
  { from: 4, to: 4, name: 'The Fever', text: 'Spirit 5+. If passed, gain 10 XP. If failed, take D6 Wounds, ignoring Defense.' },
  { from: 5, to: 5, name: 'Stories of Terror', text: 'Lore 5+. If passed, gain 10 XP. If failed, take D6 Sanity Damage, ignoring Willpower.' },
  { from: 6, to: 11, name: 'Uneventful Night', text: 'No effect.' },
  { from: 12, to: 12, name: 'Learn Some Tricks', text: 'Gain +1 Health.' },
];
/** The Village's own Town Event Chart (2D6). */
export const VILLAGE_TOWN_EVENTS = [
  { from: 0, to: 2, name: 'Dragon Attack!', text: 'Every Hero in Town: Agility 5+ or Cunning 5+. If failed, the Hero is killed. The Feudal Village is destroyed and the Town Stay is over.' },
  { from: 3, to: 3, name: 'Town Overrun', text: "Every Hero in Town rolls a die for each Dark Stone they carry. For every 1, take D6 Wounds, ignoring Defense. Any Hero KO'd by this is killed. The Feudal Village is destroyed and the Town Stay is over." },
  { from: 4, to: 4, name: 'Fire!', text: 'D3 Random Town Locations are Destroyed.' },
  { from: 5, to: 5, name: 'The Fever', text: 'Each Hero: Spirit 6+. If passed, gain 10 XP. If failed, take D6+3 Wounds, ignoring Defense.' },
  { from: 6, to: 8, name: 'Spreading Fear', text: 'One Random Town Location closes for the rest of this Town Stay. The Camp Site may no longer be used, and the Inn doubles its current rate.' },
  { from: 9, to: 9, name: 'Intense Dread', text: 'Each Hero: Cunning 6+. If passed, gain 10 XP. If failed, take D6+3 Sanity Damage, ignoring Willpower. If no Hero passes, also add a Growing Dread card to the stack at the start of the next Adventure.' },
  { from: 10, to: 11, name: '“The End is Near!”', text: 'All prices in Town are +$50.' },
  { from: 12, to: 12, name: 'Rotten From Within', text: 'One Random Hero must hand over Peril Die Dark Stone or one Item with a Dark Stone icon. If they have neither, they take 2D6 Wounds, ignoring Defense, and their Town Stay is over.' },
];
/** Heroes who stay at the Camp Site can only visit this. */
const TENT = (dead, lost) => ({ 0: `Dead! ${dead}`, 1: `Not Healed, and lose D6 ${lost} permanently.`, '2-3': 'Failed.', '4-6+': 'Success! It is Healed.' });
export const villageCamp = {
  id: 'villageCamp', name: 'Village Camp Site', description: "The Healer's Tent and the Shrine Tent, even when the village has no House of Healing or Shrine.",
  events: [
    ev(2, 'Just My Luck', 'A band of Wokou Pirates robs everyone in the Camp Site.', 'Lose one Item or 2D6 Dark Stone.'),
    ev(3, '“You Have No Honor!”', '“…But I will take your head as a trophy anyway!”', 'Your Location Visit is over, and you must play the Solo Village Adventure ‘Honor Duel’ or immediately flee Town.'),
    ev([4, 5], '“You Have an Interesting Future.”', 'A traveling witch sees great and terrible things on the path before you.', 'Pay D6 x $20 and Recover 1 Grit. You may also draw 3 Epic Threat cards and choose 1. The next time a non-‘Mission Specific’ Epic Threat card would be drawn, use this one instead (Limit 1 for the entire Hero Party).'),
    ev([6, 8], 'A Camp of Wounded and Broken Men', 'The sights are not pretty, but the smells are worse!'),
    ev([9, 10], 'Dirty Karuta', 'Drinking, laughing, and games of chance with the soldiers.', 'You may make a Luck 4+ test. For every 4+ rolled, gain $25. For every 1 rolled, lose $50.'),
    ev(11, 'Sober Morning', 'A good time to get things done!', 'All Heroes at the Camp Site today may add +1 to their rolls at the Healer’s Tent or Shrine Tent.'),
    ev(12, '“What Have We Here?”', 'You find something half buried in the mud!', 'You may draw a Gear card.'),
  ],
  tabs: [
    tab('healer', "Healer's Tent", [
      svc('camp_surgery', 'Surgery', 250, '', 'Choose an Injury, Mutation, or Parasite to remove, and roll on the chart (-1 for a Parasite).', { resultTable: TENT('Your Hero dies on the table.', 'Health') }),
      token('cs_bandages', 'Bandages', 50), token('cs_sake', 'Sake', 50),
    ]),
    tab('shrine', 'Shrine Tent', [
      svc('camp_exorcism', 'Exorcism', 250, '', 'Choose a Madness or Curse to remove, and roll on the chart (-1 for a Curse).', { resultTable: TENT('A demon consumes your Hero.', 'Sanity') }),
      svc('resurrection_camp', 'Resurrection', '$500 x Hero Level', '', 'Bring any Dead Hero back to life. That Hero is now -1 Max Grit (minimum 1).'),
    ]),
  ],
};
/** Doubles on Hold Back the Darkness during a Village Adventure. */
export const VILLAGE_DEPTH_EVENTS = [
  { roll: 1, name: 'Heavy Hitters', text: 'Add D3 Feudal Bandits to the board, each with The Big One Elite ability, each placed at a Random Entry Area. For any that cannot be placed, move the Darkness forward 1 space on the Depth Track.' },
  { roll: 2, name: 'Battle Cry!', text: 'All Enemies on the board gain +1 Combat and +2 Move until the end of the turn.' },
  { roll: 3, name: 'Creeping Darkness', text: 'Move the Darkness 2 steps forward on the Depth Track. If that is not possible, every Hero must immediately discard a Grit.' },
  { roll: 4, name: 'Falling Cherry Blossoms', text: 'Until the end of the turn, all models not inside a Building have a Cover 4+ save against all Hits.' },
  { roll: 5, name: 'Screaming in the Distance', text: 'Each Hero immediately takes D6 Horror Hits.' },
  { roll: 6, name: 'For Honor', text: "Each Hero may immediately Heal D6 Wounds/Sanity (any mix) or Recover 1 Grit. KO'd Heroes may immediately Recover, rolling for their Injury/Madness and Healing 2D6 Wounds/Sanity (any mix) as normal." },
];
/** Small 4 Locations, Medium 6, Large 8. Specialty type on 2D6. */
export const VILLAGE_SIZES = {
  small: { name: 'Small Village', locations: 4, travel: 'Each Hero adds a Travel Hazard on the D6 roll of 1, 2, or 3.', gold: 25, needed: 1 },
  medium: { name: 'Medium Village', locations: 6, travel: 'Each Hero adds a Travel Hazard.', gold: 50, needed: 2 },
  large: { name: 'Large Village', locations: 8, travel: 'Each Hero adds a Travel Hazard, and an additional one on the D6 roll of 1, 2, or 3.', gold: 100, needed: 3 },
};
export const VILLAGE_TYPE_ROLL = { 2: 'haunted', 3: 'enslaved', 4: 'monastery', 5: 'fishing', 6: null, 7: null, 8: null, 9: 'mountain', 10: 'tradingPort', 11: 'takobakeVillage', 12: 'outlawHaven' };

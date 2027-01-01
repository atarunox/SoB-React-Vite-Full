// Gear, Artifacts and Personal Items read off Bryan's scans of 28 December 2026.
// weight = anvils, upgradeSlots = printed circles, darkStone = Dark Stone icons.
// scale = a bonus that grows: see scaledMods in utils/calculateStats.js.
const gear = (id, name, slot, tags, value, effects, rest = {}) => ({ id, name, slot, tags: ['Gear', ...tags], effects, value, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], ...rest });
const world = (name, tag) => (id, title, slot, tags, value, effects, rest = {}) => ({ id, name: title, world: name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects, tags: ['Other World', name, ...(tag ? [tag] : []), 'Artifact', ...tags], ...rest });
const mine = (id, name, slot, tags, value, effects, rest = {}) => ({ id: 'mine_' + id, name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects, tags: ['Artifact', ...tags], ...rest });
const LIGHT = 'Limit one Light Source in the Hero Posse';

export const DEC28_GEAR = [
  // Promo Gear, scanned 1 January 2027.
  gear('prospectors_hat', "Prospector's Hat", 'Hat', ['Charm', 'Clothing', 'Hat'], 225, ['Roll 1 extra die when Scavenging.', 'Whenever you draw a Nothing Here Scavenge card, Recover a Grit on the D6 roll of 5+.'], { upgradeSlots: 4 }),
  gear('dead_mans_cards', "Dead Man's Cards", 'Charm', ['Charm', 'Cursed'], 600, ['+1 Luck', 'Once per Adventure, discard any card just drawn and draw a new card to replace it.']),
  gear('mutants_satchel', "Mutant's Satchel", 'Container', ['Container'], 625, ['+1 Corruption Resistance for every 3 Dark Stone here.', 'Holds up to 9 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.']),
  gear('scafford_pistol', 'Scafford Pistol', 'Gun', ['Gun', 'Pistol'], 425, ['Range 8', 'Shots 1', '+1 Shot for each Mutation you have (Limit +3).'], { upgradeSlots: 2 }),
  gear('scafford_hat', 'Scafford Hat', 'Hat', ['Clothing', 'Hat'], 850, ['Gain +1 Initiative for each Mutation you have (Limit +3).'], { upgradeSlots: 1, scale: [{ stat: 'Initiative', per: 'mutation', max: 3 }] }),
  gear('scafford_buckle', 'Scafford Buckle', 'Belt', ['Clothing', 'Belt'], 525, ['+2 Health', 'Gain an extra +1 Health for each Mutation you have.'], { scale: [{ stat: 'Health', per: 'mutation' }] }),
  gear('scafford_bandana', 'Scafford Bandana', 'Face', ['Clothing', 'Face'], 250, ['+1 Move', 'You gain the Keyword Outlaw.'], { weight: 0, restrictions: ['No Law Heroes'] }),
  gear('crimson_hand_robes', 'Crimson Hand Robes', 'Shoulders', ['Clothing', 'Shoulders', 'Cult'], 200, ['You are +X Health, where X is equal to your Hero Level.', 'You also gain +1 Combat for every X Wounds you currently have on you, rounding down (Max +3).', 'While equipped, your Corruption Resistance is reduced by 1.'], { scale: [{ stat: 'Health', per: 'level' }, { stat: 'Combat', per: 'wounds', max: 3 }] }),
  gear('blessed_torch', 'Blessed Torch', 'Light Source', ['Light Source', 'Holy'], 200, ['Whenever a Depth Event is rolled, every Hero may Recover a Grit on the D6 roll of 6+ each.', 'Whenever you fail a Mission, discard this Item on the D6 roll of 1 or 2.'], { weight: 0, restrictions: [LIGHT] }),
  gear('rusty_shovel', 'Rusty Shovel', 'Misc', ['Tool'], 325, ['You roll 1 extra die when Scavenging.', 'Free Attack (Once per Fight): 1 Combat. Use the D8 To Hit and for Damage.']),
  gear('tattered_duster', 'Tattered Duster', 'Coat', ['Clothing', 'Coat'], 950, ['+2 Health', 'Any time you would take a Corruption Point, roll a D6. On the roll of 5+, prevent it.'], { upgradeSlots: 2 }),
  gear('defenders_hat', "Defender's Hat", 'Hat', ['Clothing', 'Hat'], 400, ['While there are more Enemy models on your Map Tile than Heroes, you may Re-roll one Defense roll per Attack against you.'], { upgradeSlots: 2 }),
  gear('cursed_coin', 'Cursed Coin', 'Charm', ['Charm', 'Curse'], 0, ['Once per Adventure/Town Stay, choose any die that just rolled a 1 or 6 and flip a coin.', 'Heads: Reverse the roll (1 becomes 6, etc).', 'Tails: Take 1 Corruption Hit but the Cursed Coin may be used again during this Adventure/Town Stay (though not for the same roll).'], { weight: 0, darkStone: 2, restrictions: ['May not be sold, traded, or discarded (except by curing a Curse)'] }),
  gear('mark_of_the_void', 'Mark of the Void', 'Mark', ['Upgrade', 'Mark'], 200, ['Use 2 Dark Stone to Attach to any Item.', 'Bonus: +1 Damage to Void Enemies.'], { weight: 0, darkStone: true, isAttachment: true, restrictions: ['Attach to Item — costs 2 Dark Stone'] }),
  gear('eagle_feather', 'Eagle Feather', 'Upgrade', ['Upgrade', 'Tribal'], 250, ['+1 Agility', '+2 Health', 'Attach to any Item. Requires 1 Upgrade Slot.'], { weight: 0, mods: { Agility: 1, Health: 2 }, attachTo: 'Any', restrictions: ['Tribal, Traveler, or Frontier Only'] }),
  gear('outlaws_gun_belt', "Outlaw's Gun Belt", 'Belt', ['Clothing', 'Belt'], 625, ['+2 Health', 'You may ignore the penalty for Dual Wielding 2 one-handed Guns.'], { weight: 0, restrictions: ['Outlaw, Showman, or Frontier Only'] }),
  gear('tomb_chest', 'Tomb Chest', 'Container', ['Container'], 500, ['Holds up to 8 Dark Stone. Any Dark Stone inside is Hidden and does not cause Corruption Hits.']),
  gear('cult_rifle', 'Cult Rifle', 'Gun', ['Gun', 'Rifle', 'Cult'], 400, ['Range 8', 'Shots 2', '+1 Damage.', 'Once per turn, you may add +1 Damage for each Corruption Point you currently have to one of your Hits with this Gun.'], { twoHanded: true, upgradeSlots: 2 }),
  gear('rawhide_chaps', 'Rawhide Chaps', 'Pants', ['Clothing', 'Pants'], 250, ['+1 Health', '+1 Move'], { upgradeSlots: 1, restrictions: ['Frontier Heroes Only'] }),
  gear('fashionable_top_hat', 'Fashionable Top Hat', 'Hat', ['Charm', 'Clothing', 'Hat'], 500, ['+1 Luck'], { upgradeSlots: 2 }),
  // The Gear pages scanned in the evening.
  gear('trusty_axe', 'Trusty Axe', 'Hand Weapon', ['Hand Weapon'], 350, ['Your Combat Hits are +1 Damage.', 'Once per turn, you may Re-roll a Melee To Hit roll.'], { upgradeSlots: 1 }),
  gear('repeating_hold_out_pistol', 'Repeating Hold-Out Pistol', 'Gun', ['Gun', 'Pistol', 'Light'], 350, ['Free Attack (Once per Fight)', 'Range 3', 'Shots 2', 'Critical Hit on 5 or 6'], { upgradeSlots: 2, restrictions: ['Performer Only'] }),
  gear('gear_trusty_pistol', 'Trusty Pistol', 'Gun', ['Gun', 'Pistol'], 600, ['Range 6', "Shots equal to the Hero's Agility."], { upgradeSlots: 2 }),
  gear('rune_of_the_traveler', 'Rune of the Traveler', 'Mark', ['Upgrade', 'Rune'], 175, ['Use 2 Dark Stone to Attach to any Item.', '+1 Move', 'You gain the Keyword Traveler.'], { weight: 0, darkStone: true, isAttachment: true, mods: { Move: 1 }, restrictions: ['Attach to Item — costs 2 Dark Stone'] }),
  gear('rune_of_shadows', 'Rune of Shadows', 'Mark', ['Upgrade', 'Rune'], 200, ['Use 1 Dark Stone to Attach to any Item.', 'Bonus: Use 1 Grit to ignore the Damage from a Single Enemy Hit.'], { weight: 0, darkStone: true, isAttachment: true, restrictions: ['Attach to Item — costs 1 Dark Stone'] }),
  gear('rune_of_darkness', 'Rune of Darkness', 'Mark', ['Upgrade', 'Rune', 'Darkness'], 225, ['Use 1 Dark Stone to Attach to any Item.', 'Bonus: Any time the Darkness moves on the Depth Track, you may Heal 1 Sanity.'], { weight: 0, darkStone: true, isAttachment: true, restrictions: ['Attach to Item — costs 1 Dark Stone'] }),
  gear('crisp_rose', 'Crisp Rose', 'Upgrade', ['Upgrade', 'Plant'], 325, ['Any time you roll a 6 for Move, you may also Recover 1 Grit.', 'Attach to any Item. Requires 1 Upgrade Slot.'], { weight: 0, attachTo: 'Any', restrictions: ['Performer or Showman Only'] }),
  gear('dusty_poncho', 'Dusty Poncho', 'Shoulders', ['Clothing', 'Shoulders'], 350, ['+1 Health', '+1 Sanity', 'Ignore Weather effects.'], { upgradeSlots: 1 }),
  gear('straight_razor', 'Straight Razor', 'Hand Weapon', ['Hand Weapon', 'Blade'], 250, ["Once per turn, you may take 1 Corruption Hit on yourself to ignore a target's Defense for one of your Combat Hits."], { upgradeSlots: 1, restrictions: ['Outlaw or Performer Only'] }),
  gear('knuckle_dusters', 'Knuckle Dusters', 'Hand Weapon', ['Hand Weapon'], 225, ['Once per turn, you may use 1 Grit to gain +2 Combat.'], { weight: 0, upgradeSlots: 1 }),
  gear('silver_buckle', 'Silver Buckle', 'Belt', ['Clothing', 'Belt'], 325, ['Any time you kill an Enemy, you may Heal 1 Wound or 1 Sanity.'], { upgradeSlots: 1, restrictions: ['Law or Showman Only'] }),
];

export const DEC28_MINE = [
  // Promo Artifact, scanned 1 January 2027. It names no World.
  mine('curlys_pick_axe', "Curly's Pick Axe", 'Hand Weapon', ['Hand Weapon', 'Legendary'], 500, ['+1 Combat', 'Once per Turn, when drawing Loot cards, you may draw 1 extra, then choose 1 to discard.', 'Limit 1 Pick Axe.'], { darkStone: 1, twoHanded: false, restrictions: ['Limit 1 Pick Axe'] }),
  mine('skull_of_artesh', 'Skull of Artesh', 'None', ['Aztec', 'Skull', 'Magik'], 725, ['Once per Turn, use 1 Grit to make all Enemies -1 Defense until the end of the Turn.'], { weight: 0, restrictions: ['Requires Spirit 3 or higher to use'] }),
  mine('san_pedros_lantern', "San Pedro's Lantern", 'Light Source', ['Light Source', 'Holy'], 450, ['Whenever a Darkness card is drawn, the Hero with this Lantern may use 1 Grit to cancel that card on the D6 roll of 5+.'], { weight: 0, restrictions: [LIGHT] }),
  mine('trophy_necklace', 'Trophy Necklace', 'Charm', ['Charm', 'Void'], 450, ['You take 1 less Damage from any Hit done to you by a Void Enemy (minimum 1).', 'If you are Keyword Tribal, your Attacks are also +1 Damage against Void Enemies.']),
  mine('flag_of_the_fallen', 'Flag of the Fallen', 'None', ['Flag', 'Relic'], 1250, ['Once per Adventure, you may cancel D3 Growing Dread or Darkness cards in play (any mix).', 'Until used each Adventure, all Heroes may Heal 1 Health or 1 Sanity at the end of every turn.'], { weight: 2 }),
  mine('ring_of_the_revenant', 'Ring of the Revenant', 'Ring', ['Ring', 'Magik', 'Undead'], 550, ['+2 Health', 'You may Equip this Ring to any Dead Hero (including yourself). While the Dead Hero has this Ring, they are returned to life, with Keyword Undead. That Hero must also roll once on the Madness Table, and the Madness rolled may not be removed while they have this Ring.'], { weight: 0 }),
];

const cynder = world('Caverns of Cynder', 'Cynder'), wastes = world('Blasted Wastes'), forest = world('Forest of the Dead');
export const DEC28_WORLDS = [
  cynder('cynder_remnant_of_evil', 'Remnant of Evil', 'None', ['Magik', 'Darkness'], 0, ['+2 Max Grit', 'Your Attacks are +1 Damage.', 'At the start of each Turn during a Fight, take 1 Corruption Hit.', 'Discard this Item to search the Gear Deck and discard pile for up to 3 Dark Fragments.'], { darkStone: 3 }),
  cynder('cynder_fire_axe', 'Fire Axe', 'Hand Weapon', ['Hand Weapon'], 650, ['+1 Combat', 'If target is Wounded by one or more of your Combat Hits, they also gain a Burning Marker.']),
  cynder('cynder_chains_of_conquest', 'Chains of Conquest', 'None', ['Magik'], 750, ['Once per turn you may use 1 Grit to bind a Darkness card as it is played (place that card here instead of in play). Then roll a D6. On the roll of 1, the Chains break (discard)!', 'If the Chains break, or are lost in any way, all of the Darkness cards here are immediately played.', 'At the end of the Adventure, discard any Darkness cards here and gain 15 XP for each.'], { darkStone: 1 }),
  cynder('cynder_chronicle_of_the_fall', 'Chronicle of the Fall', 'None', [], 600, ['+1 Lore', 'Once per Adventure, cancel a Darkness card automatically, or cancel a Growing Dread card on the D6 roll of 4, 5, or 6.']),
  cynder('cynder_fire_parasite', 'Fire Parasite', 'None', ['Magik', 'Creature'], null, ['+2 Agility', 'Your Combat Hits are +1 Damage.', 'Any time you roll a 6 for Move, take 1 Corruption Point, ignoring Willpower.', 'May not be sold, traded, or discarded.'], { weight: 0, flavor: 'Passing through a gout of flame you feel a searing heat in your shoulder! A Fire Parasite has attached itself to you... feeding on your soul!' }),
  world('Derelict Ship')('derelict_ship_warp_pistol', 'Warp Pistol', 'Gun', ['Ship', 'Gun', 'Pistol', 'Tech'], 450, ['Take 1 Corruption Hit to fire.', 'Range 7, Shots 2.', 'Critical Hit on 5+.'], { darkStone: 1, twoHanded: false }),
  world('Jargono')('jargono_hunting_net', 'Hunting Net', 'Hand Weapon', ['Hand Weapon'], 475, ['Once per turn, make an adjacent Enemy -1 Combat and -1 Defense until the end of the turn. If that Enemy is Extra Large size or larger, discard Hunting Net on the D6 roll of 1 or 2.', 'Requires Agility 4 or higher to use.'], { twoHanded: false }),
  world('Derelict Ship')('derelict_ship_work_light', 'Work Light', 'None', ['Light'], 475, ['You take 2 fewer Horror Hits from hearing Voices in the Dark.', 'Once per Adventure, you may prevent the Darkness from moving on the Depth Track on the D6 roll of 3+.']),
  wastes('bw_scavenger_rust_shield', 'Scavenger Rust Shield', 'Main Hand', ['Rust', 'Shield'], 750, ['Armor 5+', 'You may ignore any bonus an Enemy would normally get for rolling a 6+ To Hit against you.'], { upgradeSlots: 2, twoHanded: false }),
  wastes('bw_dune_rifle', 'Dune Rifle', 'Gun', ['Gun', 'Rifle'], 650, ['Range 9, Shots 4.', 'Critical Hits only ignore 1 point of Defense.'], { upgradeSlots: 3, twoHanded: true }),
];

/** The first Forest of the Dead Artifacts. The rest are in forestBellyArtifacts.js. */
export const DEC28_FOREST = [
  forest('forest_grave_shovel', 'Grave Shovel', 'None', ['Tool'], 200, ['You roll 1 extra die when Scavenging.', 'Once per Turn, you may cancel and re-draw a Scavenge card you just drew. If the new card is Nothing Here, discard this Item on the D6 roll of 1 or 2.'], { weight: 0 }),
  forest('forest_the_book_of_names', 'The Book of Names', 'None', ['Book', 'Death'], 650, ['Once per Fight, choose an Enemy model to look up its true name in the book. Until the end of the Fight, it is -1 on its To Hit rolls against you (6+ may still trigger special effects), and you are +1 Damage on all of your Attacks against it (or +2 if it is a Demon).'], { restrictions: ['Requires Lore 4 or higher to use'] }),
  forest('forest_twisted_shackles', 'Twisted Shackles', 'None', [], 525, ['+1 Strength', 'Whenever a Clue icon is revealed on an Exploration Token, you may Recover a Grit.'], { weight: 0, darkStone: 1 }),
  forest('forest_enchanted_pistol', 'Enchanted Pistol', 'Gun', ['Gun', 'Pistol'], 350, ['Range 5, Shots 1.', 'Roll 2D6 for To Hit. If doubles are rolled on the To Hit roll, add Damage to the Hit equal to the double number that was rolled, but also take 1 Corruption Hit.', 'This Gun may not gain extra Shots.'], { twoHanded: false }),
];

/** Void Secrets are learned, not carried. */
const secret = (id, name, effects) => ({ id: 'void_secret_' + id, name, slot: 'None', type: 'Void Secret', tags: ['Void Secret'], value: 0, weight: 0, upgradeSlots: 0, darkStone: false, effects });
export const VOID_SECRETS = [
  secret('tendrils_of_time', 'Tendrils of Time', ['When you gain this: roll once on the Madness Chart using D6+3. That Madness may not be removed until the next time you level up, when it is removed automatically.', 'While you have that Madness, you are immune to all other Madness, and Once per Adventure, you may cancel a Growing Dread card.']),
  secret('vaults_of_valitore', 'Vaults of Valitore', ['When you gain this: Take D6 Corruption Points, ignoring Willpower.', 'Once per Adventure, when you roll a 4 on any die, treat the roll instead as a 3, but the next die you roll adds +3 to the roll. Both must be rolls that Grit could be used on.']),
  secret('the_lost_city_of_choom', 'The Lost City of Choom', ['Once per Turn, when you draw a Loot card, you may take 1 Corruption Point, ignoring Willpower, to discard it and Re-draw.']),
];

const own = (id, name, tags, effects, rest = {}) => ({ id: 'personal_' + id, name, slot: 'Misc', tags: ['Personal', ...tags], effects, personal: true, ...rest });
export const DEC28_PERSONAL = [
  own('medal_of_the_iron_spade', 'Medal of the Iron Spade', ['Trederra'], ['+1 Max Grit', 'Once per Adventure, at the end of your Activation, use 2 Grit to immediately take another Activation.']),
  own('glory_dice', 'Glory Dice', ['Trederra', 'Charm'], ['Once per Adventure/Town Stay, force all dice just rolled to be immediately Re-rolled (even if not normally allowed or if already Re-rolled).']),
  own('letter_from_home', 'Letter From Home', ['Trederra'], ['+2 Sanity.', 'Once per Adventure, Heal 2D6 Health/Sanity (any mix).'], { mods: { Sanity: 2 } }),
  own('old_photograph', 'Old Photograph', ['Trederra', 'Photo'], ['+1 Sanity.', 'Whenever you Catch Your Breath, you may also Recover a Grit.'], { mods: { Sanity: 1 } }),
  own('trikka_necklace', 'Trikka Necklace', ['Trederra', 'Charm'], ['+1 Spirit.', 'Once per Turn, you may Re-roll a single Willpower roll.'], { slot: 'Necklace', mods: { Spirit: 1 } }),
  own('pressed_flower', 'Pressed Flower', ['Trederra', 'Plant'], ['Once per Adventure, cancel a Growing Dread or Darkness card.']),
  own('weathered_hat', 'Weathered Hat', ['Clothing', 'Hat'], ['Once per Turn, may Re-roll a single Defense roll.'], { slot: 'Hat' }),
  own('concealed_flask', 'Concealed Flask', ['Flask', 'Alcohol'], ['+1 Spirit.', 'Once per Adventure, Fully Heal your Sanity.'], { mods: { Spirit: 1 } }),
  own('bear_claw', 'Bear Claw', ['Tribal', 'Magik'], ['Once per Turn, may Re-roll a single Willpower roll.']),
  own('silver_dice', 'Silver Dice', ['Dice', 'Charm'], ['Once per Adventure, discard and Re-draw any single card just drawn.']),
  own('boot_knife', 'Boot Knife', ['Blade'], ['Free Attack (Once per Fight): Range 4, Shots 1.', 'Does +2 Damage.']),
  own('ribbon', 'Ribbon', [], ['+1 Agility.', 'At the end of each Adventure, you may remove 1 Corruption from yourself.'], { mods: { Agility: 1 } }),
];

const targa = world('Targa Plateau', 'Targa');
// The first Targa Artifact deck, scanned 29 December 2026.
export const TARGA_ARTIFACTS = [
  targa('targa_warp_crystals', 'Warp Crystals', 'None', ['Void'], 50, ['Discard when drawing a World Card to choose the world instead of drawing randomly.'], { weight: 0 }),
  targa('targa_trun_disintegrator', 'Trun Disintegrator', 'Gun', ['Gun', 'Shotgun'], 800, ['Use 1 Grit to fire as a Ranged Attack.', 'Range 8, Shots 1.', 'Does 3D6 Damage.'], { weight: 2, twoHanded: true, restrictions: ['Requires Strength 4 or higher to use'] }),
  targa('targa_accentuator_belt', 'Accentuator Belt', 'Belt', ['Clothing', 'Belt', 'Tech'], 350, ['You may carry 2 extra weight (anvils).'], { weight: 0, upgradeSlots: 2 }),
  targa('targa_experiment_canister', 'Experiment Canister', 'None', ['Tech', 'Creature'], 0, ['+1 Cunning', 'Sells for D6 x $150. If sold in Town, roll a D6: 1 - Roll once on the Town Event Chart as the creature in the canister breaks loose! 2-3 - At the end of the current Day, a Random Building in Town is Destroyed. 4-6 - No Effect.'], { weight: 0 }),
  targa('targa_trun_gladius', 'Trun Gladius', 'Hand Weapon', ['Hand Weapon', 'Blade'], 600, ['Your Combat Hits are +2 Damage (or +3 Damage on a Critical Hit).'], { weight: 2, twoHanded: true, restrictions: ['Requires Strength 3 or higher to use'] }),
  targa('targa_plasma_arc', 'Plasma Arc', 'Gun', ['Gun', 'Pistol', 'Tech'], 675, ['Range 8, Shots 1.', 'Each Hit counts as 2 Hits on the target and 1 Hit on each adjacent Enemy.', 'No Critical Hits.'], { twoHanded: false }),
  targa('targa_frozen_isopod', 'Frozen Isopod', 'None', ['Creature'], 300, ['+1 Lore', '+1 Max Grit', 'At the end of each Adventure, roll a D6. On the roll of 1, the Isopod thaws and wakes up, attacking you! Discard and make a Strength 5+ test. If failed, roll once on the Injury table.']),
  targa('targa_authority_of_otar', "Authority of O'Tar", 'None', ['Icon'], 425, ['While in any Other World, you are keyword Law and all of your attacks are +1 Damage.'], { weight: 0 }),
  targa('targa_ancient_tablet', 'Ancient Tablet', 'None', [], 125, ['+1 Lore', 'Once per Adventure, cancel and re-draw a Darkness card.']),
  targa('targa_cryo_pistol', 'Cryo Pistol', 'Gun', ['Gun', 'Pistol'], 350, ['Range 4, Shots 2.', 'Any model wounded by the Cryo Pistol is Initiative 1 for its next Activation.'], { twoHanded: false }),
  targa('targa_dark_orb', 'Dark Orb', 'None', ['Dark Stone'], 500, ['Discard to Throw as a Ranged Attack (thrown just like Dynamite). If missed, Bounces D6 times instead of only D3.', 'Any model in the space the Dark Orb lands in takes 3D6 Damage, ignoring Defense. Any model adjacent to it takes 2D6 Damage, ignoring Defense. Any model within 2 spaces of it takes D6 Damage, ignoring Defense.'], { darkStone: true }),
  targa('targa_deflection_field', 'Deflection Field', 'None', ['Tech'], 525, ['Use 1 Dark Stone to activate the Deflection Field until the end of a Fight. While active: Armor 4+.'], { darkStone: true }),
  targa('targa_gate_rifle', 'Gate Rifle', 'Gun', ['Gun', 'Rifle'], 950, ['Range 10, Shots 2.', 'Critical Hit on 5 or 6.'], { darkStone: true, twoHanded: true }),
  targa('targa_holo_recording', 'Holo Recording', 'None', ['Tech'], 150, ['Discard to make a Lore 3+ test. Gain 25 XP for every 3+ rolled. If the Lore test is passed, also Recover 1 Grit.'], { weight: 0 }),
  targa('targa_plasma_sword', 'Plasma Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 750, ['+1 Initiative', 'Your Combat Hits may now use a D8 for Damage instead of a normal D6.'], { twoHanded: false }),
  targa('targa_control_crystal', 'Control Crystal', 'None', [], 200, ['Once per Fight, roll a D6 for every Targa Pylon and Robot Enemy on your Map Tile. On the roll of 1, 2, or 3, that model is shut down (removed from the board - gain 20 XP for each). After each use, discard on the D6 roll of 1 or 2.'], { weight: 0 }),
  targa('targa_isolation_field', 'Isolation Field', 'None', ['Tech'], 325, ['Once per Fight, choose yourself or another model within Range 3. Until the end of next turn, that model may not Move, Attack, or be Attacked.']),
  targa('targa_void_crystals', 'Void Crystals', 'None', ['Void'], 100, ['Discard (except during a Fight) to replace one unexplored door on your Map Tile with a Gate instead.'], { weight: 0 }),
  targa('targa_teleportation_bracelet', 'Teleportation Bracelet', 'None', ['Tech'], 725, ['Use 1 Grit to teleport 3D6 Spaces instead of your normal move. Ignore all other models and Escape tests. If triples are rolled, the device malfunctions and explodes (discard). Take 2D6 Wounds with no Defense and do not move.']),
  targa('targa_shadow_bracelet', 'Shadow Bracelet', 'None', ['Tech'], 650, ['Use 1 Dark Stone to activate the Shadow Bracelet until the end of a Fight. While active: +1 Initiative, and you may move through other models and Escape from Enemies automatically.'], { darkStone: true }),
];

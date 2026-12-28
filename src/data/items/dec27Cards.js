// Gear and Mine Artifacts read off Bryan's scans of 27 December 2026.
// weight = anvils, upgradeSlots = printed circles, darkStone = Dark Stone icons.
const gear = (id, name, slot, tags, value, effects, rest = {}) => ({ id, name, slot, tags: ['Gear', ...tags], effects, value, weight: 1, twoHanded: false, darkStone: false, upgradeSlots: 0, restrictions: [], ...rest });
const art = (id, name, slot, tags, value, effects, rest = {}) => ({ id: 'mine_' + id, name, type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, effects, tags: ['Artifact', ...tags], darkStone: false, ...rest });

export const DEC27_GEAR = [
  gear('dead_mans_buckle', "Dead Man's Buckle", 'Belt', ['Clothing', 'Belt'], 450, ['+1 Strength', 'Your Attacks are Damage +1 against Undead Enemies.']),
  gear('beast_hunters_rifle', "Beast Hunter's Rifle", 'Gun', ['Gun', 'Rifle'], 450, ['Range 10', 'Shots 2', '+1 Damage (or +3 against a Beast Enemy).', 'Once per turn, you may use the D8 for Damage on one of your Hits with this Gun.'], { twoHanded: true, upgradeSlots: 2 }),
  gear('cavalry_sabre', 'Cavalry Sabre', 'Hand Weapon', ['Hand Weapon', 'Blade'], 600, ['You may make a Melee Attack as well as a Ranged Attack during your Activation.'], { upgradeSlots: 2 }),
  gear('hanging_cross', 'Hanging Cross', 'Upgrade', ['Upgrade', 'Holy'], 200, ['+1 Spirit', '+1 Sanity', 'Attach to any Item. Requires 1 Upgrade Slot.'], { weight: 0, mods: { Spirit: 1, Sanity: 1 }, attachTo: 'Any', restrictions: ['Holy, Frontier, or Outlaw Only'] }),
  gear('dead_mans_vest', "Dead Man's Vest", 'Torso', ['Clothing', 'Torso'], 400, ['You take 1 less Damage from any Hit done to you by an Undead Enemy (minimum 1).'], { upgradeSlots: 1 }),
  gear('gold_teeth', 'Gold Teeth', 'Misc', ['Gold'], 0, ['You are +1 Max Grit while in the Mines.', 'Worth D6 x $100 when sold.'], { weight: 0 }),
  gear('crimson_hand_mask', 'Crimson Hand Mask', 'Face', ['Clothing', 'Face', 'Cult'], 250, ['+1 Lore', 'During each Town Stay, the first time you buy an Item from each Location, roll a D6. On the roll of 6+, you may pay half price for that Item (rounding up to the nearest $5).', 'While equipped, your Corruption Resistance is reduced by 1.']),
  gear('rope', 'Rope', 'Misc', ['Rope'], 125, ['Once per turn, you may roll 2 extra dice for a Skill Test. After each use, breaks on the D6 roll of 1 or 2 (discard).'], { weight: 0 }),
];

export const DEC27_ARTIFACTS = [
  art('three_eyed_skull', 'Three-Eyed Skull', 'None', ['Skull'], 275, ['Once per Adventure, you may ignore all Sanity loss from a single source.']),
  art('cartwrights_trusty_pistol', "Cartwright's Trusty Pistol", 'Hand Weapon', ['Gun', 'Pistol', 'Legendary'], 0, ["Range 6; Shots equal to the Hero's Lore + Agility.", 'While you have a hand open, uses the D8 for Damage.', 'At the end of each Adventure, roll a D6 (may not be modified or Re-rolled). On the roll of 1 or 2, discard this Item as it is lost or stolen, but gain 50 XP.'], { weight: 0 }),
  art('old_blunderbuss', 'Old Blunderbuss', 'Hand Weapon', ['Gun', 'Shotgun'], 625, ['Range 4; Shots 1.', 'Uses the D8 To Hit and for Damage.', 'Choose a target first, then roll the Shots at the target as well as every model adjacent to the target (not including yourself).'], { darkStone: 1, upgradeSlots: 3, twoHanded: true }),
  art('jade_coin', 'Jade Coin', 'Charm', ['Charm'], 725, ['+1 Luck.', 'Once per Adventure, force any single die to be Re-rolled (even if it has already been Re-rolled).']),
  art('dark_stone_bullets', 'Dark Stone Bullets', 'Ammo', ['Dark Stone', 'Ammo'], 50, ['Discard to make all of your Gun Hits +1 Damage until the end of the Adventure.', 'Limit 1 Ammo at a time.'], { weight: 0, darkStone: 1 }),
  art('orb_of_ro_kal', "Orb of Ro'kal", 'Hand Weapon', ['Magik'], 425, ['For each Corruption Point you currently have, your Attacks are Damage +1.', 'Any time you kill an Enemy, take 1 Corruption Hit.']),
  art('amulet_of_kotak', 'Amulet of Kotak', 'Amulet', ['Magik', 'Amulet'], 250, ['Once per Adventure, prevent all Damage a Hero would take from a single source.']),
  art('void_sword', 'Void Sword', 'Hand Weapon', ['Hand Weapon', 'Creature', 'Void'], 800, ['+1 Combat.', 'Your Combat Hits may now use the Peril Die for Damage instead of a normal D6.'], { darkStone: 1 }),
  art('ring_of_tar_kul', "Ring of Tar'Kul", 'Ring', ['Ring', 'Magik'], 200, ['+1 Cunning.', 'Once per Adventure, Recover 1 Grit.'], { weight: 0 }),
  art('the_judge', 'The Judge', 'Hand Weapon', ['Gun', 'Pistol'], 625, ['Range 6; Shots 3.', 'Uses the D8 To Hit (6, 7, or 8 count as a Critical Hit).']),
  art('tome_of_vontarro', 'Tome of Vontarro', 'None', ['Occult', 'Book'], 300, ['Once per Adventure, cancel a Darkness card.']),
  art('gloves_of_chardrin', 'Gloves of Chardrin', 'Gloves', ['Clothing', 'Gloves'], 175, ['+1 Agility.', 'Once per turn, you may Re-roll an Escape test.']),
  art('void_pistol', 'Void Pistol', 'Hand Weapon', ['Gun', 'Pistol', 'Void'], 675, ['Range 8; Shots 2.', 'Uses the Peril Die for Damage instead of a normal D6.'], { darkStone: 1 }),
  art('book_of_tarn', 'Book of Tarn', 'None', ['Book', 'Void'], 725, ['Once per Adventure, take D3 Corruption Hits to allow every Hero to Heal D6 Wounds, D6 Sanity Damage, or Recover 1 Grit (gain XP from this Healing as normal).'], { darkStone: 2 }),
  art('scafford_sabre', 'Scafford Sabre', 'Hand Weapon', ['Hand Weapon', 'Blade'], 1100, ['+2 Combat.', 'While equipped, gain +2 Shots with a one-handed Gun you also have equipped.', '-2 Corruption Resistance.'], { darkStone: 2, upgradeSlots: 1, restrictions: ['Requires at least 1 Mutation to use'] }),
  // Printed with the Challenge Pack 1 symbol, so it is never drawn from the normal deck.
  art('the_damonmacht', 'The Dämonmacht', 'None', ['Relic', 'Book', 'Hell'], 850, ['+1 Spirit.', '+1 Lore.', 'Whenever a Darkness card is drawn, any number of Heroes may Recover a Grit. For each that does, you take 2 Corruption Hits.'], { darkStone: 2, noDraw: true, pack: 'Challenge Pack 1' }),
];

/** Gear that belongs to an optional pack. It is drawn only while that pack's mode is on. */
export const PACK_OF = { long_arm_of_the_law: 'law', outlaw_shackles: 'law', frontier_deputy_badge: 'law' };
export const PACK_NAME = { law: 'Long Arm of the Law' };

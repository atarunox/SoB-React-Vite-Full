// Trederra Artifacts #1, read off Bryan's scans of 27 December 2026.
const art = (id, name, slot, tags, value, effects, rest = {}) => ({ id: 'trederra_' + id, name, world: 'Trederra', type: ['Artifact', ...tags].join(' - '), slot, value, weight: 1, upgradeSlots: 0, darkStone: false, effects, tags: ['Other World', 'Trederra', 'Artifact', ...tags], ...rest });
const light = { weight: 0 };

export const trederraArtifacts = [
  // Trederran Monarchy Mission Pack, scanned 31 December 2026.
  art('royal_clasp', 'Royal Clasp', 'None', [], 450, ['Once per Adventure, choose an Enemy Group on the board. Until the end of the Turn, those Enemies are -2 Damage on all of their Attacks.'], light),
  art('monarchy_cloak', 'Monarchy Cloak', 'Shoulders', ['Clothing', 'Shoulders'], 600, ['+4 Health'], { upgradeSlots: 2 }),
  art('kharkadon_pistol', 'Kharkadon Pistol', 'Gun', ['Gun', 'Pistol'], 700, ['Range 8', 'Shots 2', 'Uses the D8 for Damage.', 'Ignores Armor.'], { darkStone: true, upgradeSlots: 2 }),
  art('ironmark_sword', 'Ironmark Sword', 'Hand Weapon', ['Hand Weapon', 'Blade'], 450, ['+1 Combat', 'Your Melee Critical Hits are +1 Damage and ignore Armor.'], { copies: 2, upgradeSlots: 2 }),
  art('war_maps', 'War Maps', 'None', ['Map'], 150, ['Discard to cancel and re-draw an Exploration Token, Map card, or Threat card just drawn.'], { ...light, copies: 2 }),
  art('emergency_surgery_kit', 'Emergency Surgery Kit', 'None', ['Medical'], 350, ['Discard to choose an Injury just rolled by another Hero and make a Cunning 5+ test. If successful, cancel that Injury and gain 50 XP. If failed and two or more 1s were rolled, that Hero loses D3 Health permanently.'], { ...light, copies: 2 }),
  art('military_field_rations', 'Military Field Rations', 'None', ['Food'], 200, ['Discard to Heal D6 Wounds and Recover 1 Grit.'], { ...light, copies: 2 }),
  art('field_manual', 'Trederran Field Manual', 'Book', ['Book'], 550, ['+1 Lore', 'Once per Adventure, choose a specific Enemy Type. Until the end of the Adventure, you are +1 Damage on all of your Attacks against that Enemy Type.']),
  art('void_sabre', 'Void Sabre', 'Hand Weapon', ['Hand Weapon', 'Void', 'Blade'], 750, ['+1 Combat', 'For each To Hit roll of 1 an Enemy rolls against you with a Melee Attack, you may immediately cancel one of their other To Hit rolls.'], { darkStone: true }),
  art('gloves', 'Trederran Gloves', 'Gloves', ['Clothing', 'Gloves'], 525, ['+1 Strength', 'While equipped, your Corruption Resistance is increased by 1.'], { ...light, upgradeSlots: 1 }),
  art('thump_gun', 'Thump Gun', 'Gun', ['Gun', 'Explosive'], 625, ['Range 8', 'Shots 1', 'Uses the D8 for Damage and suffers from Cooldown.', 'Hits the target and all adjacent models. If missed, the shot Bounces D3 times (like Dynamite). Any model wounded also gains a Stunned marker.'], { weight: 2, twoHanded: true }),
  art('sniper_rifle', 'Trederran Sniper Rifle', 'Gun', ['Gun', 'Rifle'], 950, ['Range 18', 'Shots 1', 'Minimum Range 4. Any Hit is a Critical Hit.', 'Uses the D8 for Damage.', 'To Hit rolls of 6+ do double Damage.'], { twoHanded: true }),
  art('gear_harness', 'Trederran Gear Harness', 'Torso', ['Clothing', 'Torso'], 675, ['You may carry up to 3 extra Weight (not including Hand Weapons or Guns).'], { ...light, upgradeSlots: 2 }),
  art('tri_noculars', 'Tri-noculars', 'None', [], 500, ['Once per Adventure, you may discard and re-draw a Map card.', 'Once per Travel to Town, you may cancel a Travel Hazard on the D6 roll of 4+.']),
  art('field_radio', 'Field Radio', 'None', ['Tech'], 425, ['+1 Cunning', 'Once per turn, you may use 1 Grit to remove a Patrol marker from the Depth Track on the D6 roll of 3+.'], { weight: 2, restrictions: ['Requires Luck 3 or higher to use'] }),
  art('trench_shovel', 'Trench Shovel', 'None', [], 375, ['You may roll 1 extra die on Scavenge tests.', 'Once per turn, you may discard and re-draw one Scavenge or Loot card. After each use, breaks (discard) on the D6 roll of 1 or 2.']),
];

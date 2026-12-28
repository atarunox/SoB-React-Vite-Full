// Attack stats for every weapon in the gear and artifact decks, keyed by item id.
// Used by utils/attackOptions.js. Item text stays the source for players to read.
//
// Ranged: kind, range, shots, damage (flat bonus), hitDie / damageDie (default 6;
//   'Peril' = Peril Die), critOn (default 6), ignoresDefense, ignoresArmor,
//   bothHands (extra stats when the other hand is empty), modes (pick one),
//   cost (paid to fire), check (what still needs confirming on the card).
// Melee weapons roll the Hero's Combat, so only their special rules are here.
const D8_GUN = { hitDie: 8, damageDie: 8, critOn: 6 };

export const WEAPONS = {
  heavy_pick_axe: { melee: true, hitDie: 8, damage: 1, note: 'Requires Strength 4.' },
  old_dark_stone_carbine: { kind: 'shotgun', range: 10, shots: 2, damageDie: 8, cost: { corruptionHits: 1 } },
  // Forbidden Fortress starting gear
  fofo_shuriken: { kind: 'shuriken', range: 5, shots: 2, free: 'fight', note: 'Not while adjacent to Enemies.' },
  fofo_daimyo_pistol: { kind: 'pistol', range: 4, shots: 2, damage: 1 },
  fofo_flintlock_rifle: { kind: 'rifle', range: 10, shots: 1, damageDie: 'Peril', damage: 1, note: 'Hits may not be assigned to Enemies adjacent to you.' },
  fofo_daimyo_war_fan: { melee: true, combat: 1, free: 'turn', note: 'Requires Cunning 4. If this wounds an Enemy, gain D3 Fury instead of only 1.' },
  mine_bloodborn_pistol: { kind:'pistol', range:7, shots:2, note:'Count only Blood Spatter spaces passed, excluding the current space.' },
  personal_fathers_pistol: { kind:'pistol', range:6, shots:1, hitDie:8, damage:2, free:'adventure', note:'May be used regardless of class restrictions.' },
  jargono_bow: { kind:'bow', range:7, shots:1, critOn:5, damageDie:8 },
  starting_carbine: { kind:'rifle', range:8, shots:3 },
  starting_peacekeeper: { kind:'pistol', range:6, shots:3 },
  cynder_stone_polearm: { melee: true, hitDie: 8, damage: 1, note: 'Requires Strength 4. Targets up to 2 spaces away.' },
  cynder_fire_blade: { melee: true, damageDie: 8, note: 'Each wounding Hit adds a Burning marker.' },
  cynder_fire_whip: { melee: true, combat: 1, damageDie: 8, free: 'turn', note: 'Requires Agility 4. Wounding adds a Burning marker.' },
  cynder_stone_blade: { melee: true, note: 'Requires Strength 3.' },
  jargono_sacrificial_dagger: { melee: true, combat: 1, damage: 3, free: 'fight', cost: { corruptionHits: 1 } },
  jargono_dark_stone_axe: { melee: true, damage: 2, note: 'Take 1 Corruption Hit per Combat Attack kill.' },
  jargono_dark_stone_club: { melee: true },
  targa_star_beam_projector: { kind: 'rifle', range: 14, shots: 1, hitDie: 8, note: 'Each model adjacent to each target takes 1 basic Hit per assigned Hit.' },
  targa_rift_gun: { kind: 'shotgun', range: 6, shots: 1, hitDie: 8, manual: 'Roll D8 To Hit manually. Damage equals words in a random World name. Ignore Defense, Armor and Endurance.' },
  targa_finger_laser: { kind: 'laser', range: 3, shots: 1, damage: 1, ignoresArmor: true, free: 'turn', note: 'Requires Cunning 4.' },
  // Gear
  repeating_rifle: { kind: 'rifle', range: 10, shots: 2, damage: 1 },
  sawed_off_shotgun: { kind: 'shotgun', range: 3, shots: 1, ...D8_GUN, note: 'Critical Hits also do 1 Wound to every Enemy adjacent to the target, ignoring Defense.' },
  vampire_hunters_shotgun: { kind: 'shotgun', range: 6, shots: 2, ...D8_GUN },
  pistol: { kind: 'pistol', range: 6, shots: 2 },
  trusty_pistol: { kind: 'pistol', range: 6, shots: 'Agility' },
  pistol_standard: { kind: 'pistol', range: 6, shots: 2 },
  relic_crossbow: { kind: 'crossbow', range: 5, shots: 1, ignoresArmor: true },
  riders_rifle: { kind: 'rifle', range: 10, shots: 2 },
  hunting_rifle: { kind: 'rifle', range: 12, shots: 1, damage: 2 },
  hold_out_pistol: { kind: 'pistol', range: 3, shots: 1, critOn: 5, free: 'fight' },
  trusty_trench_pistol: { kind: 'pistol', range: 5, shots: 2, damage: 1 },
  us_marshal_shotgun: { kind: 'shotgun', range: 5, shots: 1, ...D8_GUN },
  preacher_hunting_rifle: { kind: 'rifle', range: 8, shots: 1, check: 'The app text says "Damage 3", which is not how Hero guns are printed.' },
  saloon_girl_holdout_pistol: { kind: 'pistol', range: 4, shots: 2, check: 'The app text says "Damage 2", which is not how Hero guns are printed.' },
  trederran_trench_pistol: { kind: 'pistol', range: 6, shots: 2, check: 'The app text says "Damage 3", which is not how Hero guns are printed.' },
  fallen_gunfighters_pistol: { kind: 'pistol', range: 6, shots: 3 },
  executioner_pistol: { kind: 'pistol', range: 6, shots: 2, damage: 1 },
  the_grave_digger: { kind: 'gun', range: 3, shots: 2, ...D8_GUN },
  long_arm_of_the_law: { kind: 'shotgun', range: 8, shots: 2, ...D8_GUN, note: 'Once per Turn when you kill an Enemy with this Shotgun, you gain +1 Shot.' },
  beast_hunters_rifle: { kind: 'rifle', range: 10, shots: 2, damage: 1 },
  // Mine Artifacts
  mine_void_scroll: { kind: 'scroll', range: 12, shots: 2, allCrit: true, free: 'fight', note: 'Discard it after this attack. Any Hit counts as a Critical Hit.' },
  mine_dead_man_s_iron: { kind: 'pistol', range: 6, shots: 3 },
  mine_lost_army_hell_musket: { kind: 'rifle', range: 10, shots: 1, damage: 1, damageDie: 8 },
  mine_masterclass_revolver: { kind: 'pistol', range: 8, shots: 2, bothHands: { shots: 1, damage: 1, ignoresArmor: true } },
  mine_brace_of_dark_stone_pistols: { kind: 'pistol', range: 6, shots: 4, damageDie: 'Peril' },
  mine_lost_army_pistol: { kind: 'pistol', range: 7, shots: 1, damageDie: 8 },
  mine_hell_pistol: { kind: 'pistol', range: 6, shots: 2 },
  mine_trederran_trench_pistol: { kind: 'pistol', range: 5, shots: 3, damage: 1, cost: { corruptionHits: 1 } },
  mine_cartwrights_trusty_pistol: { kind: 'pistol', range: 6, shots: 'Agility' },
  mine_old_blunderbuss: { kind: 'shotgun', range: 4, shots: 1, ...D8_GUN, note: 'Roll the Shots again for every model adjacent to the target, not including you.' },
  mine_the_judge: { kind: 'pistol', range: 6, shots: 3, hitDie: 8, critOn: 6 },
  mine_void_pistol: { kind: 'pistol', range: 8, shots: 2, damageDie: 'Peril' },
  // Derelict Ship
  derelict_ship_artifact001: { kind: 'rifle', range: 8, shots: 2, damage: 1 },
  derelict_ship_artifact009: { kind: 'shotgun', range: 4, shots: 2, ...D8_GUN, note: 'A model that takes 1 or more Wounds from this Gun also gains a Stunned marker.' },
  derelict_ship_artifact017: { kind: 'gun', range: 8, modes: [{ shots: 3, damage: 0 }, { shots: 2, damage: 1 }, { shots: 1, damage: 3 }] },
  // Trederra
  trederra_thump_gun: { kind: 'gun', range: 8, shots: 1, damageDie: 8, note: 'Cooldown. Also hits every model adjacent to the target. A miss Bounces D3 times. Wounded models gain a Stunned marker.' },
  trederra_sniper_rifle: { kind: 'rifle', range: 18, shots: 1, damageDie: 8, allCrit: true, note: 'Not within 4 spaces. To Hit rolls of 6+ do double Damage.' },
  // Blasted Wastes
  rail_gun: { kind: 'rifle', range: 14, shots: 1, note: 'Discard 1 Scrap Token for each Shot. No Damage roll: Damage is the shortest distance to the target.' },
  // The Canyons
  canyon_12th_cavalry_carbine: { kind: 'rifle', range: 8, shots: 1 },
  canyon_captain_bohannas_pistol: { kind: 'pistol', range: 8, shots: 3 },
  canyon_ghost_warrior_bow: { kind: 'bow', range: 10, shots: 1, critOn: 5 },
  canyon_12th_cavalry_pistol: { kind: 'pistol', range: 6, shots: 2 },
  // Town: General Store
  light_pistol: { kind: 'pistol', range: 6, shots: 2, noCrit: true },
  quickdraw_pistol: { kind: 'pistol', range: 6, shots: 2 },
  gunfighters_pistol: { kind: 'pistol', range: 7, shots: 3 },
  shotgun: { kind: 'shotgun', range: 5, shots: 1, ...D8_GUN },
  double_barrel_shotgun: { kind: 'shotgun', range: 4, shots: 2, ...D8_GUN },
  // Town: Gambling Hall, Sheriff's Office, Smuggler's Den, Street Market
  gh_cheaters_holdout: { kind: 'pistol', range: 4, shots: 1, critOn: 5, free: 'fight', note: 'You may make this Free Attack at +3 Initiative.' },
  gh_gamblers_gun: { kind: 'pistol', range: 7, shots: 2 },
  so_peacekeeper_pistol: { kind: 'pistol', range: 6, shots: 3 },
  so_executioners_shotgun: { kind: 'shotgun', range: 3, shots: 3, hitDie: 8 },
  so_the_punisher: { kind: 'shotgun', range: 6, shots: 2, ...D8_GUN, note: 'Once per turn, Re-roll one Damage roll for a Hit with this Gun.' },
  smugglers_hold_out_pistol: { kind: 'pistol', range: 3, shots: 3, critOn: 5, free: 'fight' },
  outlaw_pistol: { kind: 'pistol', range: 5, shots: 3, noCrit: true, critWhen: true },
  sm_ornate_pistol: { kind: 'pistol', range: 7, shots: 2 },
  // Town: Indian Trading Post
  itp_indian_bow: { kind: 'bow', range: 8, shots: 1, critOn: 5 },
  itp_scouts_bow: { kind: 'bow', range: 5, shots: 2, critOn: 5 },
  itp_long_bow: { kind: 'bow', range: 10, shots: 1, critOn: 4 },
  itp_war_bow: { kind: 'bow', range: 8, shots: 3, critOn: 5 },
  itp_spirit_bow: { kind: 'bow', range: 10, shots: 'Spirit', critOn: 5 },
  // Town: Mutant Quarter, Blasted Wastes
  mq_void_child_pistol: { kind: 'pistol', range: 3, shots: 1, critOn: 4, free: 'turn', note: 'Only for a Hero with a Child of the Void Mutation.' },
  mq_brace_three_pistols: { kind: 'pistol', range: 6, shots: 5 },
  mo_scrap_thrower: { kind: 'rifle', range: 10, shots: 2, damage: 2, note: 'Discard 1 Scrap for each Shot fired. Every model adjacent to the target takes 1 Hit doing D6-1 Damage.' },
  // Melee Free Attacks. They use their own Combat, not the Hero's (core rulebook).
  mine_phase_dagger: { melee: true, combat: 1, damageDie: 'Peril', ignoresDefense: true, free: 'fight', cost: { corruptionHits: 1 } },
  swamp_raptor_claw: { melee: true, combat: 1, critOn: 4, free: 'fight' },
  desert_boots: { melee: true, combat: 1, damageDie: 'Peril', free: 'fight' },
};

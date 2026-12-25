// Attack stats for every weapon in the gear and artifact decks, keyed by item id.
// Used by utils/attackOptions.js. Item text stays the source for players to read.
//
// Ranged: kind, range, shots, damage (flat bonus), hitDie / damageDie (default 6;
//   'Peril' = Peril Die), critOn (default 6), ignoresDefense, ignoresArmor,
//   offHand (extra stats when fired from the off hand), modes (pick one),
//   cost (paid to fire), check (what still needs confirming on the card).
// Melee weapons roll the Hero's Combat, so only their special rules are here.
const D8_GUN = { hitDie: 8, damageDie: 8, critOn: 6 };

export const WEAPONS = {
  // Gear
  repeating_rifle: { kind: 'rifle', range: 10, shots: 2, damage: 1 },
  sawed_off_shotgun: { kind: 'shotgun', range: 3, shots: 1, ...D8_GUN, note: 'Critical Hits also do 1 Wound to every Enemy adjacent to the target, ignoring Defense.' },
  vampire_hunters_shotgun: { kind: 'shotgun', range: 6, shots: 2, ...D8_GUN },
  pistol: { kind: 'pistol', range: 6, shots: 2 },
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
  // Mine Artifacts
  mine_dead_man_s_iron: { kind: 'pistol', range: 6, shots: 3 },
  mine_lost_army_hell_musket: { kind: 'pistol', range: 10, shots: 1, damage: 1, damageDie: 8 },
  mine_masterclass_revolver: { kind: 'pistol', range: 8, shots: 2, offHand: { shots: 1, damage: 1, ignoresArmor: true } },
  mine_brace_of_dark_stone_pistols: { kind: 'pistol', range: 6, shots: 4, damageDie: 'Peril' },
  mine_lost_army_pistol: { kind: 'pistol', range: 7, shots: 1, damageDie: 8 },
  mine_hell_pistol: { kind: 'pistol', range: 6, shots: 2 },
  mine_trederran_trench_pistol: { kind: 'pistol', range: 5, shots: 3, damage: 1, cost: { corruptionHits: 1 } },
  // Derelict Ship
  derelict_ship_artifact001: { kind: 'rifle', range: 8, shots: 2, damage: 1 },
  derelict_ship_artifact009: { kind: 'shotgun', range: 4, shots: 2, ...D8_GUN, note: 'A model that takes 1 or more Wounds from this Gun also gains a Stunned marker.' },
  derelict_ship_artifact017: { kind: 'gun', range: 8, modes: [{ shots: 3, damage: 0 }, { shots: 2, damage: 1 }, { shots: 1, damage: 3 }] },
  // The Canyons
  canyon_12th_cavalry_carbine: { kind: 'rifle', range: 8, shots: 1 },
  canyon_captain_bohannas_pistol: { kind: 'pistol', range: 8, shots: 3 },
  canyon_ghost_warrior_bow: { kind: 'bow', range: 10, shots: 1, critOn: 5 },
  canyon_12th_cavalry_pistol: { kind: 'pistol', range: 6, shots: 2 },
  // Melee weapons with their own damage rules
  mine_phase_dagger: { melee: true, damageDie: 'Peril', ignoresDefense: true, free: 'fight', cost: { corruptionHits: 1 } },
};

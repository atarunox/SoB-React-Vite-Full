// What changes a Hero's attacks, besides the weapon's own stats.
//
// Each effect:
//   on      'melee' | 'ranged' | 'gun' | 'bow' | a gun kind; omitted = every attack
//   self    only attacks made with this item
//   vs      target must have one of these keywords; size: Large or bigger ('XL' = Extra Large)
//   when    (ctx) => boolean, checked automatically
//   ask     the player decides: shown as a switch with this label
//   dice / damage / damageDice / critOn / critDamage / range / targetDefense   the change
//             (a number, or (ctx) => number)
//   perHit  applies to a single Hit, not every Hit
//   max     can be taken this many times; cost is paid each time
//   limit   'turn' | 'fight' | 'adventure' reminder. The app does not track it.
//   note    reminder text only
// ctx: { hero, stats, keywords, mutations, weapon, meleeItems, gear }

const undead = (damage) => ({ vs: ['Undead'], damage });
const firstHit = (source) => ({ ask: 'First Hit this Fight', damage: 1, perHit: true, limit: 'fight', source });
const notActivated = (on) => ({ self: true, on, ask: 'Target has not Activated yet this turn', damage: 1 });
const hellHits = { self: true, ask: 'Take Corruption Hits for +1 Damage each', damage: 1, perHit: true, max: 3, cost: { corruptionHits: 1 }, note: 'Up to 3 for each Hit.' };
const hellShots = { self: true, ask: 'Take Corruption Hits for +1 Shot each', dice: 1, max: 3, cost: { corruptionHits: 1 } };
const blackFang = { on: 'melee', ask: 'Use 1 Dark Stone: +3 Damage to one Hit', damage: 3, perHit: true, cost: { darkStone: 1 } };
const marshalBadge = (on) => [{ on, ask: `Badge used: +2 ${on === 'gun' ? 'Shots' : 'Combat'}`, dice: 2, limit: 'adventure', note: 'The Badge helps every Hero on their next Activation.' }];
const BLADE = /blade|sword|knife|hatchet|sabre|saber|dagger|katana|axe\b/i;
const hasBlade = (c) => c.meleeItems.some((i) => (i.tags || []).includes('Blade') || BLADE.test(i.name || ''));
const hasShield = (c) => c.gear.some((i) => /shield/i.test(i.name || ''));
const twoHandedGun = (c) => !!c.weapon?.twoHanded;
const openHands = (c) => ['Main Hand', 'Off Hand'].filter((slot) => { const it = c.hero.gear?.[slot]; return !it?.name || it.name === 'Empty Slot'; }).length;
const isClass = (c, name) => name.test(String(c.hero.heroClass || ''));
/** +1 for every one-handed Item in a hand, or +2 for a Parasol. */
const oneHandedCombat = (c) => ['Main Hand', 'Off Hand'].map((slot) => c.hero.gear?.[slot]).filter((i) => i?.name && i.name !== 'Empty Slot' && !i.twoHanded)
  .reduce((n, i) => n + (/parasol/i.test(i.name) ? 2 : 1), 0);
const halfHealth = (c) => (c.hero.currentHealth ?? 10) * 2 <= (c.hero.maxHealth ?? 10);
const spendGrit = (damage, extra) => ({ ask: `Use 1 Grit: +${damage} Damage to one Hit`, damage, perHit: true, cost: { grit: 1 }, limit: 'turn', ...extra });

const stoneHit = (self) => ({ ...(self ? { self: true } : { on: 'melee' }), ask: 'Use 1 Dark Stone: +2 Damage to one Hit', damage: 2, perHit: true, cost: { darkStone: 1 }, limit: 'turn' });
const halfRange = { self: true, ask: 'Target is at half Range or less', damage: 1 };
const notAdjacent = { on: 'melee', ask: 'Target is not adjacent to you', damage: 2 };

// Upgrades that give +1 Combat for every kill.
const forKills = (max, on = 'melee') => ({ on, ask: 'Enemies killed with this Attack: +1 each', dice: 1, max });
export const ITEM_EFFECTS = {
  strike_t_80_ds_carbine: [{ self: true, ask: 'Use 1 Strike: +1 Shot each', dice: 1, max: 3, cost: { strike: 1 }, limit: 'turn' }],
  // Norse Lands and Spanish Fort Artifacts #2
  nor_hellborn_axe: [{ on: 'melee', ask: 'Each Enemy adjacent to you: +1 Damage', damage: 1, max: 8 }], nor_feljeagor_battle_axe: [{ on: 'melee', ask: 'Killed an Enemy with a Combat Hit: +2 Combat', dice: 2, max: 6 }],
  nor_thunderforged_hammer: [{ on: 'melee', ask: 'Use 1 Grit: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { grit: 1 }, limit: 'turn', note: 'This Hit also ignores Endurance.' }, { on: 'melee', note: 'Critical Hits ignore Armor.' }],
  spa_sword_of_castigor: [{ on: 'melee', ask: 'Target has Armor: +2 Damage', damage: 2 }],
  // 2025 Mission Packs
  vsk_headhunters_sword: [{ on: 'melee', critOn: 5, note: 'Critical Hits ignore Armor.' }], vsk_cobarri_shield: [{ on: 'melee', critDamage: 1 }], vsk_cobarri_fangs: [{ self: true, ask: 'First Critical Hit this Turn: +3 Damage', damage: 3, perHit: true, limit: 'turn' }],
  lib_powered_gauntlet: [{ on: 'melee', damage: 1 }], trederra_ironmark_sword: [{ on: 'melee', critDamage: 1, note: 'Critical Hits ignore Armor.' }],
  // Viking Camp and Conquistador Camp
  vike_grip: [{ self: true, on: 'ranged', dice: 1 }], conq_grip: [{ self: true, on: 'ranged', dice: 1 }],
  vsk_croxin_claw_necklace: [{ vs: ['Beast', 'Serpentmen'], damage: 1 }],
  vsk_juan_delgados_journal: [{ vs: ['Serpentmen'], damage: 1 }],
  vike_axe_norse: [{ on: 'melee', vs: ['Beast'], damage: 1 }, { on: 'melee', note: 'The first Rage you spend on each Combat Hit adds +2 Damage instead of +1.' }],
  vike_battle_hammer: [{ on: 'melee', when: (c) => c.meleeItems.filter((i) => i.name === 'Battle Hammer').length > 1, self: true, critDamage: 1, note: '2 Battle Hammers: Critical Hits ignore Armor.' }],
  vike_hide_gloves: [{ ask: 'First Critical Hit this turn: +1 Damage', damage: 1, perHit: true, limit: 'turn' }], vike_stone_arrows: [{ on: 'bow', damage: 1 }], vike_troll_arrows: [{ on: 'bow', damageDie: 8 }],
  vike_runic_arrows: [{ on: 'bow', ask: 'Use Rage: +1 Damage each', damage: 1, perHit: true, max: 6, cost: { rage: 1 } }],
  conq_sword: [{ on: 'melee', critDamage: 1 }], conq_toledo: [{ on: 'melee', ask: 'Toledo Steel in both hands: D8 for Damage', damageDie: 8 }],
  conq_crossbow: [halfRange], conq_war_crossbow: [halfRange], conq_rep_crossbow: [halfRange],
  conq_harquebus: [{ self: true, ask: 'Shots D3: rolled 2 or 3, +1 Shot each', dice: 1, max: 2 }],
  conq_armored_gloves: [{ on: 'melee', ask: 'Armored Gloves: +1 Damage to one Hit', damage: 1, perHit: true, limit: 'turn' }], conq_plume_red: [{ ask: 'First Hit this turn: +1 Damage', damage: 1, perHit: true, limit: 'turn' }],
  camp_sidearm: [{ self: true, critDamage: 1 }], camp_dark_bullets: [{ on: 'gun', damage: 1 }],
  camp_terror_gun: [{ self: true, ask: 'Use 1 Strike: +1 Damage to one Hit', damage: 1, perHit: true, max: 3, cost: { strike: 1 } }],
  camp_field_knife: [{ on: 'melee', ask: 'Field Knife, 2 Strike: +D3 Damage to one Hit', damageDice: 'D3', perHit: true, cost: { strike: 2 }, limit: 'turn' }],
  camp_twin_blades: [{ on: 'melee', note: 'Once per turn, when one of your Critical Hits wounds an Enemy, add a Bleeding marker to it.' }],
  camp_grip: [{ self: true, on: 'ranged', dice: 1 }], camp_tech_ammo_drum: [{ self: true, dice: 1 }], camp_tech_belt_fed: [{ self: true, dice: 3 }],
  camp_tech_kyridium: [{ self: true, damage: 1, ignoresArmor: true, note: 'Hits ignore Cover.' }], camp_tech_kraken_teeth: [{ self: true, note: 'Kraken Teeth: roll 2D6 for Damage instead of the D8, and To Hit needs 1 higher. Enter those by hand.' }], camp_tech_sludge: [{ self: true, ignoresArmor: true, note: 'Each target Hit also gains a Burning marker.' }],
  strike_sergeants_sabre: [{ on: 'melee', damage: 1 }, { on: 'ranged', ask: 'Target is adjacent to you', damage: 1 }],
  war_piranha_chain_blade: [{ on: 'melee', critDamage: 1 }],
  greek_bow_of_the_hunt: [{ self: true, vs: ['Beast', 'Myth'], damage: 1 }],
  greek_heros_sword: [{ on: 'melee', note: 'Critical Hits use the D8 for Damage and ignore Armor.' }],
  knight_dragon_sword: [{ on: 'melee', damage: 1 }, { on: 'melee', size: 'Large', damage: 1 }, { on: 'melee', size: 'XL', damage: 1 }],
  knight_valiant_sword: [{ on: 'melee', ask: 'Use 1 Honor: +1 Damage to all Combat Hits', damage: 1, cost: { honor: 1 }, limit: 'turn' }],
  personal_laurel_wreath: [{ ask: 'Laurel Wreath: +2 Damage to one Hit', damage: 2, perHit: true, limit: 'fight' }],
  fv_naginata: [notAdjacent],
  fv_brotherhood_naginata: [notAdjacent, { on: 'melee', ask: 'Killed a Demon or Dragon Army Enemy: +1 Combat', dice: 1, limit: 'turn' }],
  fv_initiate_spear: [stoneHit(), { on: 'melee', ask: 'Held in both hands: D8 for Damage', damageDie: 8 }], fv_brotherhood_bow: [stoneHit(true)],
  fv_sailors_crossbow: [{ self: true, ask: 'Target is at half Range or less', damage: 1 }],
  fv_archers_bow: [{ self: true, ask: 'You did not move this turn', critOn: 4 }],
  fv_pirates_blade: [{ on: 'melee', critDamage: 1 }], fv_void_core: [{ on: 'melee', damage: 1 }], fv_dark_stone_edge: [{ on: 'melee', critOn: 5 }],
  fv_poisoned_dagger: [{ on: 'melee', note: 'Each Combat Hit that does 1 or more Wounds adds 1 extra Wound, ignoring Armor.' }],
  fv_wayward_sword: [{ vs: ['Myth', 'Void'], damage: 1 }, { on: 'melee', ask: 'Held in both hands: D8 To Hit', hitDie: 8 }],
  fv_dark_stone_shot: [{ on: 'gun', damage: 1 }, { on: 'bow', damage: 1 }],
  fv_dissection_blade: [{ on: 'melee', ask: "Critical Hit: add the target's Defense as Damage", damage: 1, perHit: true, max: 9, limit: 'turn' }],
  fv_poor_losers_blade: [{ on: 'melee', ask: 'Missed Combat dice: +1 Damage to one Hit for each', damage: 1, perHit: true, max: 9, limit: 'fight' }],
  town_ff_mining_hammer: [{ on: 'melee', note: 'Roll twice for Damage on Combat Hits and choose which to use.' }],
  forest_rusty_axe: [{ on: 'melee', ask: 'Rusty Axe: +1 Damage to one Hit', damage: 1, perHit: true, limit: 'turn' }],
  forest_the_devils_blade: [{ on: 'melee', note: 'An adjacent Enemy that rolls a natural 1 To Hit you takes 1 free automatic Combat Hit.' }],
  forest_feeding_sword: [{ on: 'melee', critDamage: 2 }, { on: 'melee', ask: 'Killed an Enemy with this Attack: +1 Combat', dice: 1, max: 3 }],
  forest_serpent_bow: [{ self: true, note: 'To Hit rolls of 6+ that do 1 or more Wounds: Bleeding marker on the D6 roll of 4+ each.' }],
  forest_rusty_six_shooter: [{ self: true, ask: "Discard a Dead Man's Shot marker: +D6 Damage to one Hit", damageDice: 'D6', perHit: true, limit: 'turn' }],
  forest_broken_blade: [{ vs: ['Demon', 'Magik'], damage: 1 }],
  forest_bone_sword: [undead(1)],
  forest_spectral_sword: [{ on: 'melee', ...undead(1) }, { on: 'melee', ask: 'Held in both hands: +1 Combat', dice: 1 }],
  belly_marrow_dagger: [{ on: 'melee', note: 'Once per turn, Re-roll one Damage roll for a Combat Hit.' }],
  belly_marrow_blade: [{ on: 'melee', note: 'Once per turn, Re-roll one Damage roll for a Combat Hit.' }],
  belly_cilium_flail: [{ on: 'melee', ask: 'Rolled a 1 or 2 for Damage: +D6 Damage to that Hit', damageDice: 'D6', perHit: true, max: 9 }],
  belly_marrow_long_sword: [{ on: 'melee', ask: 'Held in both hands: +2 Damage to one Hit', damage: 2, perHit: true, limit: 'turn' }],
  belly_burst_tube: [{ self: true, note: 'A natural 6+ on the Damage roll also gives the target a Bleeding marker.' }],
  belly_gonyoku_sigil: [{ note: 'Each Hit that does 1 or more Wounds places an extra Wound, after Defense, Armor and Endurance.' }],
  fort_sword_of_destiny: [{ size: 'XL', damage: (c) => Number(c.hero.level) || 1 }],
  ff_tekko_kagi_claws: [{ on: 'melee', damage: 1 }],
  ff_zen_bow: [{ self: true, ask: 'You did not move this turn: ignore Armor and Endurance', ignoresArmor: true }],
  ff_splintered_spear: [{ on: 'melee', ask: 'Discard the Spear: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'fight', note: 'Then discard it.' }],
  ff_elegant_fan: [{ on: 'melee', ask: 'Elegant Fan: +2 Damage to one Hit', damage: 2, perHit: true, limit: 'turn' }],
  ff_jingama: [{ on: 'melee', ask: 'Jingama: +2 Damage to one Hit', damage: 2, perHit: true, limit: 'turn' }],
  ff_sword_of_defiance: [{ on: 'melee', note: 'Killed an Enemy: every other Enemy adjacent to it takes 1 Wound, ignoring Defense.' }],
  ff_naginata: [{ on: 'melee', ask: 'Target is not adjacent to you', damage: 2 }],
  ff_tonfa: [{ on: 'melee', when: (c) => Number(c.stats.Agility) >= 4, dice: 1 }],
  ff_kasurigama: [{ on: 'melee', ask: 'Your Initiative is higher: +1 Damage for each point, to one Hit', damage: 1, perHit: true, max: 9, limit: 'turn' }],
  ff_nunchaku: [{ on: 'melee', ask: 'Held in both hands: +1 Combat', dice: 1 }],
  ff_bandit_sword: [{ on: 'melee', ask: 'Take D3 Corruption Hits: +1 Combat', dice: 1, limit: 'turn', note: 'Roll the D3 Corruption Hits yourself.' }],
  ff_rune_of_the_yamabushi: [{ vs: ['Myth'], damage: 1 }],
  ff_mark_of_the_oni: [{ size: 'Large', damage: 1 }],
  ff_mark_of_the_takobake: [{ vs: ['Mutant', 'Soldier'], damage: 1 }],
  ff_weapon_poison: [{ on: 'melee', when: (c) => !['undead', 'construct', 'robot'].some((k) => c.target.has(k)), critDamage: 1 }],
  ff_blood_of_a_fallen_ally: [{ self: true, ask: 'First Hit this turn with this Item', damage: 2, perHit: true, limit: 'turn' }],
  ff_burning_shot: ['gun', 'bow'].map((on) => ({ on, note: 'Burning Shot: Hits that do 1 or more Wounds also add a Burning marker.' })),
  war_paint: [{ on: 'melee', ask: 'War Paint: +1 Combat', dice: 1 }, { ask: 'War Paint and you are Tribal', damage: 1 }],
  personal_ff_battle_gloves: [{ ask: 'Battle Gloves: +3 Damage to one Hit', damage: 3, perHit: true, limit: 'adventure' }],
  personal_ff_takobake_house_sigil: [{ vs: ['Takobake'], damage: 1 }],
  fort_kaiju_gun: [{ self: true, vs: ['Demon', 'Beast'], damage: 1 }],
  fort_flashing_blades: [{ on: 'melee', ask: 'Your Initiative is higher: +1 Damage for each point', damage: 1, max: 3 }],
  fort_guardian_staff: [{ on: 'melee', ask: 'Held in both hands: D8 for Damage', damageDie: 8 }],
  fort_siege_axe: [{ on: 'melee', vs: ['Beast', 'Construct'], damage: 1 }],
  fort_fallen_pistol: [{ self: true, ask: 'Discard 1 Dark Stone: +2 Damage to one Hit', damage: 2, perHit: true, cost: { darkStone: 1 }, limit: 'turn' }],
  fort_fallen_blade: [{ on: 'melee', ask: 'Discard 1 Dark Stone: +2 Damage to one Hit', damage: 2, perHit: true, cost: { darkStone: 1 }, limit: 'turn' }],
  fort_yokai_blade: [{ on: 'melee', size: 'Large', damage: 1 }],
  fort_demon_blade: [{ on: 'melee', ask: 'Spend Ability Tokens: +1 Damage each to one Hit', damage: 1, perHit: true, max: 2, limit: 'turn', note: 'Take the Tokens off yourself.' }],
  fort_takobake_spear: [{ on: 'melee', note: 'To Hit rolls of 6+ may double their Damage roll, before modifiers.' }],
  fort_taskmasters_whip: [{ on: 'melee', ask: 'Target is Medium', damage: 1 }, { on: 'melee', ask: 'Target is Small', damage: 2 }],
  fort_nobuhara_shackles: [{ vs: ['Demon'], damage: 1 }],
  fort_scarf_of_muto: [{ ask: 'You did not start this Activation adjacent to the target', damage: 1 }],
  fort_amulet_of_heinghal: [{ ask: 'Amulet of Heinghal: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'adventure' }],
  fort_elemental_kimono: [{ ask: '+1 Damage for each Corruption Point, to one Hit', damage: (c) => Number(c.hero.currentCorruption) || 0, perHit: true, limit: 'fight' }],
  fort_blood_sake: [{ on: 'melee', ask: 'Blood Sake: +1 Combat for each Sanity Damage taken', dice: 1, max: 4 }],
  fort_mask_of_warai: [{ note: 'Your To Hit rolls of 1 do 1 automatic Wound to a Random adjacent model, ignoring Defense.' }],
  fort_blood_mask: [{ note: 'Any time you kill an Enemy, you may Heal 1 Wound.' }],
  targa_trun_disintegrator: [{ self: true, damageDice: 'D6' }, { self: true, damageDice: 'D6' }],
  targa_trun_gladius: [{ on: 'melee', critDamage: 1 }],
  targa_authority_of_otar: [{ ask: 'In an Other World: +1 Damage', damage: 1 }],
  trusty_axe: [{ on: 'melee', damage: 1, note: 'Once per turn, you may Re-roll a Melee To Hit roll.' }],
  straight_razor: [{ on: 'melee', ask: 'Take 1 Corruption Hit: ignore Defense for one Hit', ignoresDefense: true, perHit: true, cost: { corruptionHits: 1 }, limit: 'turn' }],
  knuckle_dusters: [{ on: 'melee', ask: 'Use 1 Grit: +2 Combat', dice: 2, cost: { grit: 1 }, limit: 'turn' }],
  silver_buckle: [{ note: 'Any time you kill an Enemy, you may Heal 1 Wound or 1 Sanity.' }],
  ally_ronins_katana: [{ on: 'melee', ask: 'The target has more than half its Health left', damage: 1 }],
  ally_honorable_katana: [{ on: 'melee', ask: '+1 Combat for each adjacent Enemy', dice: 1, max: 8 }],
  ally_savage_sword: [{ on: 'melee', note: 'Once per turn, one To Hit roll of 6+ counts as a Critical Hit, even if the target is Immune to them.' }],
  ally_ashigaru_spear: [{ on: 'melee', ask: 'The target is not adjacent (up to 2 spaces away)', damage: 1 }],
  scafford_pistol: [{ self: true, dice: (c) => Math.min(3, c.mutations) }],
  cult_rifle: [{ self: true, ask: '+1 Damage for each Corruption Point, to one Hit', damage: (c) => Number(c.hero.currentCorruption) || 0, perHit: true, limit: 'turn' }],
  cynder_remnant_of_evil: [{ damage: 1, note: 'At the start of each Turn during a Fight, take 1 Corruption Hit.' }],
  cynder_fire_axe: [{ on: 'melee', note: 'An Enemy wounded by your Combat Hits also gains a Burning Marker.' }],
  mine_trophy_necklace: [{ vs: ['Void'], when: (c) => c.keywords.has('tribal'), damage: 1 }],
  forest_the_book_of_names: [{ ask: 'Target is the Enemy named in the Book', damage: (c) => (c.target.has('demon') ? 2 : 1), limit: 'fight' }],
  mark_of_the_void: [{ vs: ['Void'], damage: 1 }],
  dark_stone_hatchet: [{ on: 'melee', ask: 'Stage the Darkness is in, counted from the bottom: +1 Damage each', damage: 1, max: 3 }],
  wanderers_katana: [{ on: 'melee', ask: 'Spend 3 Fury: +D3 Damage to one Hit', damageDice: 'D3', perHit: true, cost: { fury: 3 }, limit: 'turn' }],
  ronins_helmet: [{ on: 'melee', note: 'Adjacent Enemies without Fear, Terror or Unspeakable Terror are -1 Defense.' }],
  fofo_pair_of_sai: [{ on: 'melee', note: 'Once per turn, you may cancel 1 Enemy Combat Hit against you before Defense rolls.' }],
  fofo_ninjato: [{ on: 'melee', critOn: 5 }],
  fofo_daimyo_pistol: [{ self: true, ask: 'Spend 2 Fury: +1 Shot', dice: 1, max: 6, cost: { fury: 2 } }],
  fofo_warlord_s_katana: [{ on: 'melee', ask: 'Ignore Defense and Armor for one Hit', ignoresDefense: true, ignoresArmor: true, perHit: true, limit: 'turn' }],
  fofo_warrior_s_katana: [{ on: 'melee', ask: 'Spend 2 Fury: +1 Damage to one Hit', damage: 1, perHit: true, cost: { fury: 2 }, limit: 'turn' }],
  fofo_outlaw_club: [{ on: 'melee', ask: 'Target is Medium or smaller', damage: 1, note: 'Gain $10 for each Enemy you kill.' }],
  fofo_kama_knives: [{ on: 'melee', targetDefense: (c) => Math.min(0, 2 - c.targetDefense) }],
  fofo_monk_staff: [{ on: 'melee', ask: 'Held in both hands: D8 for Damage', damageDie: 8 }],
  fofo_hidden_dagger: [{ note: 'Once per turn during your Move, a Free Attack does 1 automatic Wound, ignoring Defense, to an adjacent model.' }],
  town_dark_stone_pick: [{ on: 'melee', ask: '+1 Damage to one Combat Hit', damage: 1, perHit: true, limit: 'turn' }],
  town_diablo_bullets: [{ on: 'gun', note: 'Each Hit also does 1 extra Wound, bypassing Defense, Armor, Cover and Abilities.' }],
  cynder_book_of_the_ancients: [{ vs: ['Demon', 'Ancient'], ask: '+3 Damage to one Hit (+5 against a Demon that is also Ancient)', damage: (c) => (c.target.has('demon') && c.target.has('ancient') ? 5 : 3), perHit: true, limit: 'adventure' }],
  jargono_juju_wand: [{ ask: 'Discard Juju markers: +1 Damage each to one Hit', damage: 1, perHit: true, max: 3, limit: 'turn' }],
  canyon_tribal_war_dance: [{ ask: 'War Dance: +1 Damage to a Hit for each 5+ rolled', damage: 1, perHit: true, max: 6, limit: 'adventure' }],
  sheriff_badge: [marshalBadge('melee'), marshalBadge('gun')].flat(),
  rusty_badge: [{ on: 'melee', ask: 'Rusty Badge: +1 Combat for each Corruption Point removed', dice: 1, max: 3, limit: 'adventure' }, { on: 'gun', ask: 'Rusty Badge: +1 Shot for each Corruption Point removed', dice: 1, max: 3, limit: 'adventure', note: 'Remove the Corruption Points yourself.' }],
  mine_bloodborn_pistol: [{ self:true, ask:'Blood Spatter spaces passed (+1 Damage each)', damage:1, max:3 }],
  jargono_dark_stone_club: [{ on:'melee', ask:'Spend 1 Grit for +2 Damage on one Combat Hit', damage:2, perHit:true, cost:{grit:1} }],
  personal_legacy_bullets: [{ on:'gun', ask:'Add Peril Die Damage to one Gun Hit', damageDice:'Peril', perHit:true, limit:'adventure' }],
  personal_raptor_tooth_necklace: [{ note:'Once per turn one Hit may ignore Tough, Endurance or Armor.' }],
  // Guns
  vampire_hunters_shotgun: [{ self: true, vs: ['Undead', 'Beast'], damage: (c) => (c.keywords.has('holy') ? 2 : 1) }],
  relic_crossbow: [{ self: true, ...undead(2) }],
  riders_rifle: [{ self: true, ask: 'Use 1 Grit: +D3 Shots', diceRoll: 'D3', cost: { grit: 1 } }],
  preacher_hunting_rifle: [{ self: true, vs: ['Beast', 'Demon'], dice: 1 }],
  trederran_trench_pistol: [{ self: true, vs: ['Mutant'], damage: 1 }],
  mine_dead_man_s_iron: [{ self: true, ...undead(1) }],
  mine_lost_army_hell_musket: [hellShots, { on: 'melee', dice: 2 }],
  mine_lost_army_pistol: [hellShots, { on: 'melee', dice: 1 }],
  mine_hell_pistol: [hellHits],
  derelict_ship_artifact001: [{ self: true, ask: 'Target is within 2 spaces', damage: 1 }],
  canyon_12th_cavalry_carbine: [{ self: true, ask: 'Moved 2 spaces this turn', dice: 1, max: 3 }],
  canyon_captain_bohannas_pistol: [{ self: true, ask: 'Ignore Tough or Endurance for one Hit', ignoreTough: true, perHit: true, limit: 'turn' }],
  canyon_ghost_warrior_bow: [notActivated('bow')],
  canyon_12th_cavalry_pistol: [{ self: true, ask: 'Moved 2 spaces this turn: +1 Damage to a Hit', damage: 1, perHit: true, max: 6 }],
  the_grave_digger: [{ self: true, ...undead(1) }],
  fallen_gunfighters_pistol: [{ self: true, ask: 'Take 3 Wounds: +2 Damage to one Hit', damage: 2, perHit: true, limit: 'turn', note: 'The 3 Wounds ignore Defense.' }],
  beast_hunters_rifle: [{ self: true, vs: ['Beast'], damage: 2, note: 'Once per turn, you may use the D8 for Damage on one Hit with this Gun.' }],
  dead_mans_buckle: [undead(1)],
  mine_cartwrights_trusty_pistol: [{ self: true, dice: (c) => Number(c.stats.Lore) || 0 }, { self: true, when: (c) => openHands(c) > 0, damageDie: 8 }],
  mine_dark_stone_bullets: [{ on: 'gun', ask: 'Dark Stone Bullets: used this Adventure', damage: 1, limit: 'adventure' }],
  mine_orb_of_ro_kal: [{ damage: (c) => Number(c.hero.currentCorruption) || 0, note: 'Take 1 Corruption Hit each time you kill an Enemy.' }],
  mine_scafford_sabre: [{ on: 'gun', when: (c) => !twoHandedGun(c), dice: 2 }],
  // Hand Weapons
  trederra_field_manual: [{ ask: 'Target is the Enemy Type you chose this Adventure', damage: 1 }],
  mine_void_sword: [{ on: 'melee', ask: 'Use the Peril Die for Damage', damageDie: 'Peril' }],
  vicious_axe: [{ on: 'melee', damage: 1 }],
  axe: [{ on: 'melee', ask: '+2 Damage to one Hit', damage: 2, perHit: true, limit: 'turn' }],
  poisoned_dagger: [{ on: 'melee', sixDamage: 2 }],
  dark_stone_blade: [{ on: 'melee', critOn: 5 }],
  cynder_fire_parasite: [{ on: 'melee', damage: 1 }],
  one_shot_yokai_tooth: [{ ask: 'Discard the Yokai Tooth: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, discards: true }],
  scorpion_claw_blade: [{ on: 'melee', ask: 'Ignore Armor for one Hit', ignoresArmor: true, perHit: true, limit: 'turn' }],
  desert_pike: [{ on: 'melee', damage: 1, note: 'Hits may go to targets up to 2 spaces away.' }],
  vento_glaive: [{ on: 'melee', damage: 1 }],
  jagged_blade: [{ on: 'melee', ask: 'Use 1 Grit: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { grit: 1 }, limit: 'turn' }],
  shock_rod: [{ on: 'melee', note: 'To Hit rolls of 6+ also add a Stunned marker, after Damage.' }],
  forgesmiths_hammer: [{ on: 'melee', ask: 'Use the Peril Die for Damage', damageDie: 'Peril' }],
  coal_shovel: [{ on: 'melee', note: 'If this kills an Enemy, Heal 1 Wound.' }],
  bloodthirsty_blade: [{ on: 'melee', note: 'If this kills an Enemy, gain +1 Initiative until the end of the Fight.' }],
  ancient_blade: [{ on: 'melee', critDamageDice: 'D6' }],
  witch_hunters_blade: [{ on: 'melee', vs: ['Magik'], damage: 1 }],
  surgeons_saw: [{ on: 'melee', sixDamage: 2 }],
  mine_black_fang_hatchet: [blackFang],
  canyon_black_fang_hatchet: [blackFang],
  mine_hunter: [{ on: 'melee', vs: ['Undead', 'Beast', 'Vampire'], damage: (c) => (c.target.has('vampire') ? 3 : 1) }],
  mine_jeweled_blade: [{ on: 'melee', ask: 'Ignore Tough and Endurance this turn', ignoreTough: true, limit: 'fight' }],
  mine_hell_sword: [{ ...hellHits, self: false, on: 'melee' }],
  mine_axe_of_savagery: [{ on: 'melee', note: 'If you Wound an Enemy, roll a D6. On 5+, it gains a Bleeding marker.' }],
  mine_cross_of_kandor: [{ vs: ['Undead'], targetDefense: -1, note: 'Undead must be adjacent, or on your Map Tile if you are Holy.' }],
  mine_cross_of_hidalgo: [{ on: 'melee', vs: ['Demon', 'Ghost'], ask: 'Use 1 Grit: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { grit: 1 }, limit: 'turn' }],
  derelict_ship_artifact007: [{ on: 'melee', ask: 'Use Grit: +2 Damage to one Hit', damage: 2, perHit: true, max: 9, cost: { grit: 1 } }],
  canyon_indian_war_club: [{ on: 'melee', note: 'Gain $5 for every Wounding Hit.' }],
  canyon_ghost_warrior_hatchet: [{ ...notActivated('melee'), self: false }],
  // Town weapons
  outlaw_pistol: [{ self: true, on: 'gun', ask: 'Target is adjacent: can get Critical Hits', allowCrit: true }],
  gh_gamblers_gun: [{ self: true, on: 'gun', ask: '+D6 minus 3 Damage to one Hit', damageDice: 'D6', damage: -3, perHit: true, limit: 'turn' }],
  sm_ornate_pistol: [{ self: true, on: 'gun', ask: '+2 Damage to one Hit', damage: 2, perHit: true, limit: 'fight' }],
  so_executioners_shotgun: [{ self: true, on: 'gun', ask: 'Target is adjacent', damage: 1 }],
  mo_laser_drill: [{ on: 'melee', hitDie: 8, damage: 1 }],
  bs_void_hammer: [{ on: 'melee', damage: 3, note: 'Adjacent Enemies take 1 automatic Wound, ignoring Defense.' }],
  cavalry_sabre: [{ on: 'melee', note: 'You may make a Melee Attack as well as a Ranged Attack this Activation.' }],
  indian_hatchet: [{ on: 'melee', damage: 1 }],
  itp_indian_hatchet: [{ on: 'melee', damage: 1 }],
  itp_feathered_hatchet: [{ on: 'melee', dice: 1, damage: 1 }],
  tribal_knife: [{ on: 'melee', note: 'Any time you kill an Enemy, Heal 1 Sanity.' }],
  splitter: [{ on: 'melee', damageDie: 8 }],
  mq_rail_hammer: [{ on: 'melee', ask: '+D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'turn' }],
  mq_rail_spike_driver: [{ on: 'melee', hitDie: 8, damageDie: 8 }, { on: 'melee', ask: 'Adjacent Enemies: +1 Combat each', dice: 1, max: 8 }],
  sm_butchers_blade: [{ on: 'melee', note: 'Each Combat Hit that wounds gives +1 Damage to your other Combat Hits this turn.' }],
  saloon_dark_stone_shiv: [{ note: 'Free Attack: discard to do D6 Wounds to an adjacent Enemy, ignoring Defense.' }],
  scav_loodus_saw: [{ on: 'melee', size: 'Large', damage: 1 }, { on: 'melee', note: 'Your Combat Hits may do 1 more Wound than Endurance allows.' }],
  // Town ammo, arrows and worn items
  bs_dark_stone_bullets: [{ on: 'gun', damage: 1 }],
  ammo_demon_shot: [{ on: 'gun', vs: ['Demon'], damage: 1 }],
  ammo_void_shot: [{ on: 'gun', vs: ['Void'], damage: 1 }],
  ammo_silver_shot: [{ on: 'gun', vs: ['Beast'], damage: 1 }],
  ammo_holy_shot: [{ on: 'gun', vs: ['Undead'], damage: 1 }],
  ammo_inferno_shot: [{ on: 'shotgun', critDamage: 1 }],
  ammo_blood_rounds: [{ on: 'gun', note: 'Each Critical Hit that kills gives +1 Shot with that Gun (max +2 per turn).' }],
  ammo_hell_bullets: [{ on: 'gun', critOnOnes: true, note: 'Each 1 rolled also gives you 1 Corruption Hit.' }],
  itp_arrow_dark_stone: [{ on: 'bow', ask: 'Discard: +D3 Damage to one Hit', damageDice: 'D3', perHit: true }],
  itp_arrow_hunting: [{ on: 'bow', vs: ['Beast'], ask: 'Discard: +3 Damage to one Hit', damage: 3, perHit: true }],
  itp_arrow_spirit: [{ on: 'bow', vs: ['Void'], ask: 'Discard: +3 Damage to one Hit', damage: 3, perHit: true }],
  itp_arrow_blessed: [{ on: 'bow', vs: ['Demon'], ask: 'Discard: +3 Damage to one Hit', damage: 3, perHit: true }],
  itp_arrow_eagle_feather: [{ on: 'bow', note: 'Discard on a Critical Hit to gain +2 Shots with the Bow.' }],
  itp_arrow_blood: [{ on: 'bow', note: 'Discard so one Hit ignores Cover and Tough.' }],
  military_gloves: [{ critDamage: 1 }],
  black_gunbelt: [{ on: 'gun', ask: '+2 Shots with a Gun', dice: 2, limit: 'adventure' }],
  so_duelists_gunbelt: [{ on: 'gun', dual: true, dice: 1 }],
  so_executioners_badge: [{ ask: '+3 Damage on every Hit until the end of the turn', damage: 3, limit: 'adventure' }],
  so_marshal_badge: [marshalBadge('melee'), marshalBadge('gun')].flat(),
  marshal_badge: [marshalBadge('melee'), marshalBadge('gun')].flat(),
  // Worn items
  mask_of_suffering: [{ on: 'melee', dice: 2, note: 'Take 1 Wound at the start of each Fight.' }],
  sharpening_stone: [{ on: 'melee', when: hasBlade, damage: 1 }],
  plated_gloves: [{ on: 'melee', damage: 1 }],
  mine_dark_stone_gloves: [{ on: 'melee', damage: 1 }],
  dark_stone_spikes: [{ damage: 1 }],
  cowpuncher_belt: [{ on: 'melee', when: (c) => c.meleeItems.some((i) => i.twoHanded), damage: 1 }],
  blessed_cross: [undead(1)],
  skull_ring: [undead(1)],
  mark_of_the_dead: [undead(1)],
  mark_of_the_damned: [{ vs: ['Demon'], damage: 1 }],
  followers_hat: [{ ask: 'Target has a higher Initiative', damage: 1 }],
  silver_bullets: [{ on: 'gun', vs: ['Beast', 'Werewolf'], damage: (c) => (c.target.has('werewolf') ? 2 : 1) }],
  rattlesnake_fangs: [{ ask: '+3 Damage to one Hit', damage: 3, perHit: true, limit: 'adventure' }],
  mark_of_the_hunter: [{ vs: ['Beast'], damage: 1 }],
  battle_mask: [firstHit()],
  dark_stone_dust: [firstHit()],
  frontier_poncho: [{ ask: '+D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'fight' }],
  hat_of_vengeance: [{ ask: 'Wounds taken since your last Hit', damage: 1, perHit: true, max: 20 }],
  tarnished_spurs: [{ on: 'melee', ask: 'First to act this Fight', dice: 1, limit: 'turn' }],
  iron_fist_gauntlet: [{ on: 'melee', note: 'Once per Fight, Re-roll one missed Combat die.' }],
  collection_jar: [{ ask: 'Remove all markers (enter how many)', damage: 1, perHit: true, max: 20, limit: 'adventure' }],
  dark_fragment: [{ ask: 'Discard it: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { corruptionHits: 3 } }],
  hx_black_fang_hatchet: [{ note: 'Discard to throw as a Free Attack: Range Strength +3, 1 shot, +3 Damage to the target and everyone adjacent to it. Uses Melee To Hit.' }],
  mine_amulet_of_b_lorn: [{ ask: 'Use 1 Grit: +1 Damage on all Attacks this turn', damage: 1, cost: { grit: 1 } }],
  mine_amulet_of_hein_ghal: [{ ask: '+D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'adventure' }],
  mine_hell_bullets: [{ on: 'gun', ask: 'Hell Bullets are active: rolls of 1 are Critical Hits', critOnOnes: true, note: 'Each 1 rolled also gives you 1 Corruption Hit.' }],
  canyon_dark_stone_arrowheads: [{ on: 'bow', ask: 'Arrowheads are active: +D3 Damage each', damageDice: 'D3' }],
  canyon_soldiers_harmonica: [{ ask: 'Harmonica played this turn', damage: 1, limit: 'fight' }],
};

// Blacksmith upgrades are saved on the item by name.
export const UPGRADE_EFFECTS = {
  'Dark Stone Inlay': [{ self: true, note: 'Once per Attack with this weapon, Re-roll one To Hit roll.' }],
  'Dark Stone Grip': [{ self: true, dice: 1 }],
  'Dark Stone Barrel': [{ self: true, on: 'gun', range: 4 }],
  // Wasteland Workshop
  'Electro Shock': [{ self: true, on: 'melee', note: 'Any model your Combat Hits wound gains a Stunned marker on a D6 roll of 4+.' }],
  'Axe Blade Attachment': [{ ask: 'Adjacent target: +1 Damage to one Hit', damage: 1, perHit: true, limit: 'turn' }],
  'Chain Blade Attachment': [{ note: 'Once per turn, add a Bleeding marker to an adjacent model you just wounded.' }],
  'Desert Scope': [{ self: true, on: 'gun', range: 2, note: 'Once per Attack, Re-roll one missed To Hit roll, even one already Re-rolled.' }],
  'Laser Scope': [{ self: true, on: 'gun', ask: 'Target is at least 3 spaces away', damage: 1 }],
  // Indian Trading Post
  'War Glyph': [{ on: 'melee', ask: '+2 Combat until the end of the turn', dice: 2, limit: 'adventure' }],
  'Void Assembly': [{ self: true, on: 'gun', ask: 'Add a Peril Die of Damage to one Hit', damageDice: 'Peril', perHit: true, limit: 'fight' }],
};

const perMutation = (c) => Math.min(3, c.mutations);

// Level-up abilities, by the name in the class upgrade chart.
export const SKILL_EFFECTS = {
  // Trederran Strike Team
  'Fire Team': [{ on: 'gun', ask: 'Use 3 Strike: +1 Shot', dice: 1, cost: { strike: 3 }, limit: 'fight' }],
  Aggression: ['gun', 'melee'].map((on) => ({ on, ask: 'Target is unwounded', damage: 1 })),
  'Death Strike': [{ ask: 'Use 3 Strike: one Hit ignores Armor and Endurance', ignoresArmor: true, ignoreTough: true, perHit: true, cost: { strike: 3 } }, { ask: 'Use 3 Strike: +3 Damage to one Critical Hit', damage: 3, perHit: true, cost: { strike: 3 }, limit: 'turn' }],
  Overwhelm: ['gun', 'melee'].map((on) => ({ on, ask: 'Use 2 Grit: all Heroes +1 Combat and +1 Shot', dice: 1, cost: { grit: 2 }, limit: 'fight' })),
  // Greek Champion
  'Skilled Warrior': [{ note: 'Once per turn, Re-roll one Damage roll.' }],
  'Mythic Hunt': [{ size: 'XL', damage: 1 }, { on: 'bow', dice: 1 }],
  'Avatar of War': [forKills(6), { ask: 'Ignore Endurance for one Hit', ignoreTough: true, perHit: true, limit: 'turn' }],
  // Soldier, Geisha, Kitsune and Enforcer
  'Rifle Butt': [{ on: 'melee', when: (c) => c.gear.some((i) => i.twoHanded && [i.slot, ...(i.tags || [])].includes('Gun')), dice: 2 }],
  'Double Shot (Rifle)': [{ on: 'rifle', ask: 'Killed an Enemy with this Rifle', dice: 1, limit: 'turn' }],
  'Banzai!': [{ on: 'melee', ask: 'Banzai! was used this turn', damage: 2, limit: 'fight', note: 'Banzai! costs 1 Grit, paid when you use it.' }],
  Revenge: [{ ask: 'A Hero or Ally was KO\'d since your last Activation (Combat or Shots, not both)', dice: 1 }],
  'Expert Gunner': [{ on: 'ranged', ask: 'Use the D8 To Hit', hitDie: 8 }],
  Twirl: [{ on: 'melee', when: (c) => c.gear.some((i) => /parasol/i.test(i.name || '')), note: 'Once per turn, Re-roll one Melee To Hit roll.' }],
  'Stunning Beauty': [{ on: 'melee', targetDefense: -1 }, { on: 'ranged', note: 'Enemies adjacent to you are -1 Defense.' }],
  'Flurry of Blows': [{ note: 'When you use Grit to Re-roll To Hit rolls, add +1 to them.' }],
  'Make an Example': [{ ask: 'This is the Enemy you chose this turn', critOn: 5 }],
  'For the Challenge': [{ when: (c) => c.scary, damage: 1 }],
  Cripple: [{ note: 'Use 1 Grit when you do 2 or more Wounds to an Enemy that is not immune to Critical Hits: it is -1 Defense and -1 Move (once for each model).' }],
  Merciless: [{ on: 'melee', when: (c) => c.meleeItems.filter((i) => !i.twoHanded).length >= 2, dice: 1 }],
  'Fools Rush In': [{ on: 'melee', ask: 'First turn of the Fight: +1 Combat for every 2 spaces from the entrance', dice: 1, max: 4 }],
  'Gruesome Punishment': [{ on: 'melee', note: 'Roll a D6 for each To Hit roll of 6+. On 4+ the target gains a Bleeding marker.' }],
  // Vikings
  'Splitting Chop': [{ on: 'melee', ask: 'Use 1 Rage: +D3 Damage to one Critical Hit', damageDice: 'D3', perHit: true, cost: { rage: 1 }, limit: 'turn' }],
  'Bash and Slash': [{ on: 'melee', when: (c) => hasShield(c) && c.meleeItems.length > 0, dice: 1 }],
  'Trusted Guard': [{ on: 'bow', ask: 'Use 1 Grit: +2 Shots', dice: 2, cost: { grit: 1 }, limit: 'turn' }],
  'Furious Hack': [{ on: 'melee', note: 'Once per turn, use 3 Rage to double the Damage just rolled for one Combat Hit, or 6 Rage to triple it.' }],
  'Legendary Shot': [{ on: 'ranged', note: 'Once per Hit, use 2 Rage to make it count as 2 Hits on that target.' }],
  // Conquistadors
  'Lunging Thrust': [{ on: 'melee', note: 'Once per Attack, roll a D8 for one To Hit roll.' }],
  'Incredible Journey': [{ on: 'melee', ask: 'In a World you have not visited before', dice: 2 }],
  'Through the Heart': [{ note: 'With a Blade, when you assign a Critical Hit to a Large or smaller Enemy, roll a D6. Higher than its Defense kills it.' }],
  // Jaguar Warrior
  'Jungle Hunter': [{ vs: ['Beast', 'Serpentmen'], damage: 1 }],
  'Shield Swipe': [{ on: 'melee', when: hasShield, dice: 1 }],
  'Tracking the Beast': [{ note: 'You may add 1 to the target\'s Endurance value.' }],
  'Aztec Fury': [{ on: 'melee', ask: 'Use 1 Grit: +D6 Damage to one Hit, and it may ignore Endurance', damageDice: 'D6', ignoreTough: true, perHit: true, cost: { grit: 1 }, limit: 'turn' }],
  'Big Hunt': [{ on: 'melee', ask: '+1 Combat: 1 for each adjacent Large Enemy, 2 for each XL, 3 for each XXL', dice: 1, max: 12 }],
  'Diving Attack': [{ note: 'Once per Fight, +1 on To Hit rolls against one Enemy you ended your Move next to.' }],
  // Questing Knight
  'Clash of Swords': [{ on: 'melee', ask: 'Missed Combat dice: +2 Damage to one Hit for each', damage: 2, perHit: true, max: 9 }],
  Avenger: [{ on: 'melee', dice: (c) => Math.min(3, Math.floor(Math.max(0, (c.hero.maxHealth ?? 10) - (c.hero.currentHealth ?? 10)) / 6)) }],
  Devout: [{ vs: ['Undead', 'Demon'], ask: 'Spend 1 Honor: +3 Damage to one Hit', damage: 3, perHit: true, cost: { honor: 1 }, limit: 'turn' }],
  Crusader: [forKills(3), forKills(3, 'ranged')],
  'Slice Through': [{ on: 'melee', note: 'To Hit rolls of 8+ triple the Damage roll. A kill gives one free Combat Hit on an Enemy adjacent to that target.' }],
  'Dark Stone Templar': ['melee', 'ranged'].map((on) => ({ on, dice: (c) => Number(c.weapon?.darkStone) || 0 })),
  // Assassin
  'From the Shadows': [{ ask: 'Target is on the other side of a Barrier', damage: 1 }],
  'Deadly Accuracy': [{ when: (c) => isClass(c, /^conquistador/i), ask: 'Use 1 Ambition: +1 Combat or +1 Shot', dice: 1, cost: { ambition: 1 }, limit: 'turn' }, { when: (c) => !isClass(c, /^conquistador/i), note: 'Once per Fight, when you roll a Critical Hit, you may turn one other normal Hit from that Attack into a Critical Hit.' }],
  'Find the Weak Spot': [{ ask: 'Ignore Tough or Endurance for one Hit', ignoreTough: true, perHit: true, limit: 'turn' }],
  'Dance of Death': [{ on: 'melee', ask: 'Moved 4 spaces this turn: +1 Combat each', dice: 1, max: 4, note: 'These Hits must go to targets that were not adjacent when you Activated.' }],
  'Chop Chop': [{ on: 'melee', when: (c) => c.meleeItems.some((i) => i.twoHanded) || c.meleeItems.filter((i) => i.slot === 'Hand Weapon').length > 1, dice: 1 }],
  'Deep Slice': [{ on: 'melee', note: 'Once per turn, add a Bleeding marker to a target you gave a Critical Hit.' }],
  // Daimyo
  'Ruthless Volley': [{ on: 'gun', dice: 1 }, { on: 'bow', dice: 1 }],
  // Samurai Warrior
  'Growing Rage': [{ on: 'melee', when: halfHealth, dice: 1 }],
  'Toe to Toe': [{ on: 'melee', size: 'Large', note: 'Once per Adventure, use 1 Grit for +2 Combat for each Large or bigger Enemy adjacent to you (max +6).' }],
  'Fury Unleashed': [{ on: 'melee', ask: 'Spend Fury: +1 Damage each to one Hit', damage: 1, perHit: true, max: 12, cost: { fury: 1 }, limit: 'fight' }],
  'Precise Strikes': [{ on: 'melee', note: 'To Hit rolls of 1 may be assigned as Hits that do D3 Wounds each, ignoring Defense.' }],
  'Battle Formation': [{ on: 'melee', ask: 'Other Heroes or Allies adjacent to you', dice: 1, max: 2 }],
  // Sorcerer
  'Ancient Rivalry': [{ vs: ['Void'], damage: 1 }],
  'Dragon Rage': [{ on: 'melee', note: 'Once per turn, Re-roll one Damage roll for a Combat Hit.' }],
  'Savage Ferocity': [{ on: 'melee', dice: (c) => 2 * openHands(c) }],
  // Sumo
  Smash: [{ on: 'melee', sixDamage: 1 }],
  Concentration: [{ note: 'Once per turn, Re-roll one of your To Hit rolls.' }],
  "Sumo's Fury": [{ on: 'melee', ask: 'Spend 2 Fury: +1 Damage to one Hit', damage: 1, perHit: true, cost: { fury: 2 } }],
  Squeeze: [{ on: 'melee', note: 'When 2 or more non-Critical Hits go to one target, you may add their Damage together as a single Hit.' }],
  Destroy: [{ on: 'melee', ask: 'Spend 4 Fury: double your Combat', doubleDice: true, cost: { fury: 4 }, limit: 'turn' }],
  // Traveling Monk
  'Trained from Birth': [{ on: 'melee', ask: 'Use 1 Grit: +2 Damage to one Hit (+3 against a Demon)', damage: (c) => (c.target.has('demon') ? 3 : 2), perHit: true, cost: { grit: 1 }, limit: 'turn' }],
  'Speed Lines': [{ ask: 'Target has a lower Initiative than you', damage: 1 }],
  'Knows No Terror': [{ vs: ['Undead', 'Demon'], damage: 1 }],
  'The Last Straw': [{ on: 'melee', ask: 'Clothing taken off: +1 Combat each', dice: 1, max: 6, limit: 'adventure' }],
  // Lawman
  'Fair Warning': [{ ask: 'Target has a higher Initiative than you', damage: 2 }],
  Temper: [{ ask: 'Use 2 Grit: add Peril Die Damage to one Hit', damageDice: 'Peril', perHit: true, cost: { grit: 2 }, limit: 'turn', note: 'Add 2 Peril Dice instead if you are at less than half Health.' }],
  'Judge, Jury and Executioner': [{ ask: 'Use 1 Grit: Critical Hits on 5 or 6 this turn', critOn: 5, cost: { grit: 1 }, limit: 'turn' }],
  // Preacher
  Zealot: [{ ask: 'Take 3 Wounds: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { wounds: 3 }, limit: 'turn' }],
  'Holy Strike': [{ note: 'Once per turn, Re-roll one of your To Hit rolls.' }],
  'Tools of the Damned': [{ vs: ['Demon'], damage: 1 }],
  'Stories of the Void': [{ vs: ['Void'], damage: 1 }],
  // Rancher
  'Iron Concentration': [{ on: 'gun', note: 'Once per turn, Re-roll one Damage roll for a Gun Hit.' }],
  'Void Enhancement': [{ ask: 'Use 1 Dark Stone: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { darkStone: 1 }, limit: 'turn' }],
  'Rapid Reload': [{ on: 'gun', when: twoHandedGun, dice: 1 }],
  Sharpshooter: [{ on: 'gun', note: 'If you kill an Enemy, do D6 Damage to another Enemy in one of the 3 spaces behind it.' }],
  Fisticuffs: [{ on: 'melee', ask: '+1 Damage to all your Combat Hits', damage: 1, limit: 'fight' }],
  'Deadly Shot': [{ on: 'gun', critDamage: 3 }],
  // Indian Scout
  'Know Your Prey': [{ note: 'Once per turn, Re-roll one Damage roll.' }],
  // Bandido
  Barrage: [{ on: 'gun', ask: 'Use 1 Grit: +1 Shot with each Gun', dice: 1, cost: { grit: 1 }, limit: 'turn' }],
  "Swingin' Fists": [{ on: 'melee', note: 'Instead of a normal Melee Attack, use 1 Grit for a 3 Combat Attack on every adjacent model.' }],
  Charge: [{ on: 'melee', ask: 'You Charged this Enemy', damage: 2 }],
  Rage: [{ on: 'melee', ask: 'Use 3 Grit: +4 Combat for one Attack', dice: 4, cost: { grit: 3 }, limit: 'turn' }],
  'Chew on This!': [{ on: 'melee', note: 'Once per Fight, on a Critical Hit, discard a Dynamite Token to add 2D6 Damage.' }],
  Deadly: [{ on: 'melee', critOn: 5 }],
  // Dark Stone Shaman
  'Tribal Dance': [{ note: 'In Animal Form, Re-roll 1 To Hit roll per turn.' }],
  // Drifter
  'Bad Ass': [{ note: 'Once per turn, use 2 Grit to make an extra Attack.' }],
  'Bitter Enemies': [{ ask: 'Target is your chosen Enemy type', damage: 2 }],
  'Loose Cannon': [{ ask: 'Use 1 Grit: add your Sanity Damage to one Hit', damage: (c) => Math.max(0, Math.min(5, (c.hero.maxSanity ?? 10) - (c.hero.currentSanity ?? 10))), perHit: true, cost: { grit: 1 }, limit: 'turn' }],
  'Weapon of Choice': [{ ask: 'Using your chosen weapon type', dice: 1 }],
  // Frontier Doc
  Anatomy: [{ ask: 'You have fought this Enemy type before', critOn: 5 }],
  Gadgeteer: [{ ask: 'Add Damage to one Hit: 1 for each Tech Item you carry', damage: 1, perHit: true, max: 10, limit: 'fight' }],
  // Gambler
  Cutthroat: [{ on: 'gun', self: false, ask: 'Using a Light Gun', dice: 1, damage: 1 }],
  'Aces High': [{ note: 'If your Cunning is higher than the Enemy’s Initiative, you are +1 on To Hit rolls (6+ is a Critical Hit).' }],
  // Gunslinger
  'Cool Hand': [{ on: 'gun', ask: 'You lowered your Initiative by 3', dice: 1 }],
  'Catch Phrase': [{ ask: 'Say your Catch Phrase: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'adventure' }],
  'Through Shot': [{ on: 'gun', note: 'If you kill an Enemy, do D6 Damage to another in one of the 3 spaces behind it.' }],
  'Call Your Shot': [{ on: 'gun', note: 'Choose a number first. Each die that rolls it does 1 extra Damage, ignoring Defense, even on a miss.' }],
  Killer: [{ on: 'gun', note: 'You may use up to 2 Six-Shooter Shots on each Hit.' }],
  'Legend of the West': [{ ask: 'Use 2 Grit: add your Hero Level to one Hit', damage: (c) => Number(c.hero.level) || 1, perHit: true, cost: { grit: 2 }, limit: 'fight' }],
  // Cowboy
  'Frontier Rivals': [{ vs: ['Tribal', 'Outlaw', 'Beast'], damage: 1 }],
  'Take a Swing': [{ on: 'melee', note: 'Once per turn, use 1 Grit to make a Melee Attack with your Basic Combat (no Items) as well as your normal Ranged Attack.' }],
  'Sucker Punch': [{ on: 'melee', note: 'Once per turn, use 1 Grit to use your Strength value as Damage for a Combat Hit instead of rolling.' }],
  '“Who Wants to Live Forever?”': [{ note: 'This Activation, extra Shots with a one-handed Gun or extra Combat for the Horror Hits you took from Fear or Terror this turn. See the card.' }],
  // Jargono Native
  'Stealth Strike': [{ critDamage: 1 }],
  'Jumping Attack': [{ on: 'melee', ask: 'Spend 2 unused Move: +1 Damage to one Hit', damage: 1, perHit: true, max: 6, limit: 'fight' }],
  'Shield Bash': [{ on: 'melee', when: hasShield, dice: 1 }],
  'Spinning Slash': [{ on: 'melee', when: (c) => c.meleeItems.some((i) => i.twoHanded), damage: 1 }],
  'Deep Cuts': [{ note: 'You may double the target\'s Endurance value.' }],
  'Fury of Jargono': [{ note: 'Once per Fight, use 2 Grit to make an extra Attack.' }],
  'Quick Shot': [{ on: 'bow', dice: 1 }],
  'Master of the Hunt': [
    { on: 'melee', ask: 'An Extra Large or bigger Enemy is on the board', dice: 2 },
    { on: 'bow', ask: 'An Extra Large or bigger Enemy is on the board', dice: 2 },
  ],
  // Orphan
  'Toe-to-Toe': [{ size: 'Large', ask: 'You are adjacent to it', damage: 1, critDamage: 1 }],
  'Lash Out': [{ ask: 'Use 2 Grit: add a Peril Die of Damage to one Hit', damageDice: 'Peril', perHit: true, cost: { grit: 2 } }],
  'Sneak Attack': [{ ask: 'It is the only Enemy adjacent to you', damage: 2 }],
  // Outlaw
  'Guns Blazing': [{ on: 'pistol', note: 'With an Outlaw Pistol, each 6 can count as 2 Hits instead of a Critical Hit.' }],
  Gunfighter: [{ on: 'pistol', note: 'Once per turn, Re-roll one To Hit roll for each Outlaw Pistol you are firing.' }],
  '"Yee-Haww!"': [{ on: 'pistol', ask: 'Firing an Outlaw Pistol', damage: (c) => (c.targetDefense >= 4 ? 2 : 1) }],
  'Wild at Heart': [{ on: 'ranged', note: 'You may Re-roll the same To Hit die more than once.' }],
  // Prospector
  Crazed: [{ when: (c) => (c.hero.currentSanity ?? 10) * 2 <= (c.hero.maxSanity ?? 10), damage: 1 }],
  'Dark Stone Life': [{ damage: perMutation }],
  // Saloon Girl
  'Rapid Strike': [{ on: 'melee', note: 'Each kill with a Combat Hit gives +1 Combat for this Attack.' }],
  'Fast as Lightning': [{ on: 'melee', note: 'Free Attack, once per Fight during your Move: 1 Hit each to up to 3 adjacent Enemies.' }],
  // Trederran Veteran
  'Dark Stone Shots': [{ on: 'gun', ask: 'Discard 1 Dark Stone: add the Gun’s Upgrade Slots to one Hit', damage: (c) => Number(c.weapon?.upgradeSlots) || 0, perHit: true, cost: { darkStone: 1 }, limit: 'turn' }],
  Ruthless: [{ ask: 'Take 1 Corruption Hit: +D3 Damage to one Hit', damageDice: 'D3', perHit: true, cost: { corruptionHits: 1 }, limit: 'fight' }],
  'Weapons Training': [{ on: 'gun', when: (c) => !twoHandedGun(c), range: 2 }, { on: 'gun', when: twoHandedGun, dice: 1 }],
  Frenzy: [{ on: 'melee', dice: perMutation, note: 'Once per Fight, use 1 Grit for an extra Melee Attack.' }],
  'Death Machine': [{ on: 'ranged', note: 'Once per turn, use 2 Grit to make an extra Ranged Attack.' }],
  // US Marshal
  'No Nonsense': [{ on: 'shotgun', dice: 1 }],
  Hunter: [{ ask: 'Target is your chosen Enemy type', damage: 1, note: 'Gain $10 for each one you kill.' }],
  'Whirling Strike': [{ on: 'melee', note: 'Use 2 Grit to roll your full Combat against every adjacent Enemy.' }],
  'That Does It!': [{ damage: perMutation }],
  'One Man Army': [
    { on: 'melee', ask: 'You are the only Hero on your Map Tile', dice: 1 },
    { on: 'gun', ask: 'You are the only Hero on your Map Tile', dice: 1 },
  ],
  'End of the Line': [{ note: 'Once per turn, use 3 Grit to do one automatic Hit to every Enemy on your Map Tile, with the D8 for Damage.' }],
  // Wandering Samurai
  'Control Discipline': [{ on: 'melee', when: hasBlade, ask: 'Use the D8 for Combat Damage', damageDie: 8 }],
  'Power Discipline': [{ on: 'melee', when: hasBlade, ask: 'Spend 5 Fury: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { fury: 5 }, limit: 'turn' }],
  // Two classes have an Upgrade of this name, and two have Deadly Accuracy.
  'Flashing Steel': [{ on: 'melee', when: (c) => !isClass(c, /^geisha/i) && hasBlade(c), damage: 1 }, { on: 'melee', when: (c) => isClass(c, /^geisha/i), dice: oneHandedCombat }],
};

// Named results on the 2D6 level chart, by class and result.
export const LEVEL_EFFECTS = {
  darkstoneshaman: { 2: { name: 'Ancient Rivals', effects: [{ vs: ['Void'], damage: 1 }] } },
  orphan: { 2: { name: 'Hardened by the World', effects: [{ sixDamage: 1 }] } },
  sorcerer: { 12: { name: 'Dragon Spirit', effects: [{ ask: '+2 Damage to one Hit', damage: 2, perHit: true, limit: 'adventure' }] } },
};

// Printed on the Hero sheet itself, by class name in lower case with no spaces.
export const SHEET_EFFECTS = {
  assassin: { name: 'Deadly', effects: [{ on: 'melee', ignoresArmor: true }, { on: 'melee', ask: 'It is the only Enemy adjacent to you', damage: 1 }] },
  soldier: { name: "Soldier's Reload", effects: [{ on: 'gun', when: twoHandedGun, ask: 'You did not Move this turn', dice: 1 }] },
  sumo: { name: 'Meaty Hands', effects: [{ on: 'melee', dice: openHands }] },
  travelingmonk: { name: 'Yamabushi', effects: [{ vs: ['Myth'], damage: 1 }, { on: 'melee', ask: 'Spend 2 Ki: +1 Damage each to one Hit', damage: 1, perHit: true, max: 5, cost: { ki: 2 }, limit: 'turn' }] },
  jargononative: { name: "Hunter's Reflexes", effects: [{ vs: ['Beast'], damage: 1 }] },
  preacher: { name: 'Scourge of the Dead', effects: [undead(1)] },
  lawman: { name: 'Laying Down the Law', effects: [{ note: 'Once per Attack, you may Re-roll one To Hit roll.' }] },
  rancher: { name: 'Rapid Shot', effects: [{ on: 'gun', note: 'Each Enemy you kill with a two-handed Gun gives +1 Shot with that Gun.' }] },
  usmarshal: { name: 'Double-Shot', effects: [{ on: 'shotgun', note: 'Once per turn, when you kill an Enemy with a Shotgun, you gain +1 Shot with it.' }] },
};

// Starting class cards and Trederran factions. Kept apart because some share a
// name with a skill.
export const CLASS_CARD_EFFECTS = {
  'Tactical Leadership': [{ ask: 'This Enemy is Tagged', damage: 1 }],
  'Black Ops': [{ note: 'Once per turn, Re-roll one of your To Hit rolls.' }],
  'Republic of Tar-Kon (Strike Team)': [{ damage: 1 }],
  'Royal Foundry (Strike Team)': [{ ask: 'Use 1 Dark Stone: +2 Damage to one Hit', damage: 2, perHit: true, cost: { darkStone: 1 }, limit: 'fight' }],
  'Liberation Army (Strike Team)': [['gun', 2], ['melee', 3]].map(([on, max]) => ({ on, ask: 'Use 1 Strike and take 1 Wound each: +2 Damage to one Hit', damage: 2, perHit: true, max, cost: { strike: 1, wounds: 1 }, limit: 'fight' })),
  'Dragon Slayer': [{ ask: 'Ignore Endurance for one Hit', ignoreTough: true, perHit: true, limit: 'turn' }],
  Gallant: [{ note: 'A natural 8 on a D8 To Hit counts as two Hits.' }],
  // Forbidden Fortress
  'Smoke Bomb': [{ on: 'melee', ask: 'Smoke Bomb moved you 3 or more spaces', dice: 2, limit: 'turn' }],
  'Finding a Weakness': [{ note: 'Once per turn, use 1 Grit to double one Damage roll. It also ignores Armor.' }],
  Outwit: [
    { on: 'melee', ask: 'Target’s Initiative is no higher than your Cunning', damage: 1 },
    { on: 'melee', ask: 'Add your Cunning to one Hit', damage: (c) => Number(c.stats.Cunning) || 0, perHit: true, limit: 'adventure' },
  ],
  Pounce: [{ on: 'melee', ask: 'Target has not Activated yet this turn', damage: 1 }],
  'Rising Sun': [spendGrit(2, { on: 'melee' })],
  'Sharp Shooter': [{ on: 'gun', ask: 'Use 1 Grit: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, cost: { grit: 1 }, limit: 'fight' }],
  'Demon Fire Claw': [{ on: 'melee', ask: 'Use 1 Grit: +2 Combat and +1 Damage (+2 against a Demon)', dice: 2, damage: (c) => (c.target.has('demon') ? 2 : 1), cost: { grit: 1 }, limit: 'turn' }],
  'Wrestling Champion': [{ on: 'melee', ask: 'You Pushed this model this turn', damage: 1 }],
  'Fists of Fury': [{ on: 'melee', note: 'Once per turn, use 1 Grit to roll 1 extra Combat against each adjacent Enemy, or 2 extra against one Large or bigger Enemy.' }],
  'Dirty Fightin’': [{ damage: 1 }],
  'Knockout Punch': [{ note: 'Once per Hit, spend 1 Grit to double the Damage roll.' }],
  'Savage Attack': [{ on: 'melee', ask: 'Spend 1 Grit for +2 Combat until turn end', dice:2, cost:{grit:1}, limit:'turn' }],
  'Frontier Justice': [{ ask: 'Spend 1 Grit for +3 Damage to one Hit', damage:3, perHit:true, cost:{grit:1} }],
  'Treetop Hunter': [{ note: 'Once per turn a Bow kill grants another Shot with that Bow.' }],
  Daredevil: [{ size: 'Large', ask: 'You are adjacent to it', damage: 1 }],
  'Trick Shooting': [{ on: 'gun', note: 'After a Hit, use 1 Grit to also Hit D3 other Enemies in a chain.' }],
  Gunfighter: [{ on: 'pistol', note: 'Each To Hit roll of 6+ gives +1 Shot (max +3).' }],
  'Field Research': [{ ask: 'You have fought this Enemy type before', damage: 1 }],
  'High Roller': [{ sixDamage: 1 }],
  'Pistol Fanning': [{ on: 'gun', ask: 'Use 1 Grit: double your Shots (needs a free hand)', doubleDice: true, cost: { grit: 1 }, limit: 'turn' }],
  Quickdraw: [{ on: 'gun', when: (c) => !twoHandedGun(c), ask: 'First turn of the Fight: +1 Shot', dice: 1, limit: 'fight' }],
  Rage: [
    { on: 'melee', ask: 'Use 1 Grit: +2 Combat and +1 Damage', dice: 2, damage: 1, cost: { grit: 1 }, limit: 'fight' },
    { on: 'gun', ask: 'Use 1 Grit: +1 Shot', dice: 1, cost: { grit: 1 }, limit: 'fight' },
  ],
  'Republic of Tar-Kon': [{ damage: 1 }],
  'Royal Foundry': [{ on: 'gun', ask: '+2 Shots with a Gun', dice: 2, limit: 'adventure' }],
  'Liberation Army': [{ ask: 'Take D3+1 Wounds, ignoring Defense and Armor: +D6 Damage to one Hit', damageDice: 'D6', perHit: true, limit: 'fight', cost: { wounds: 'D3+1' } }],
  'From the Front Lines': [{ note: 'Once per Fight, throw a Shatter Grenade as a Free Attack.' }],
  'Blast Miner': [{ note: 'Once per Fight, throw Dynamite as a Free Attack.' }],
  'Speed of Greed': [{ on: 'melee', ask: 'Use 1 Grit: +1 Damage, double Initiative and Move', damage: 1, cost: { grit: 1 }, limit: 'turn' }],
};

// A Hero's own cards that are always in play, by card id.
export const DECK_CARD_EFFECTS = {
  apollo: [{ note: 'Roll one extra die To Hit, then discard the lowest die. If that die was a 4+, gain 1 Favor.' }],
  athena: [{ note: 'Gain 1 Favor for each 6+ you roll To Hit.' }],
  'yellow-knight': [{ on: 'melee', when: hasBlade, note: 'You may Re-roll To Hit rolls of 1.' }],
  'red-knight': [forKills(6), { note: 'Use Honor to Re-roll individual To Hit and Damage rolls with a D8.' }],
  'queens-knight': [{ on: 'melee', ask: 'Use 1 Honor: one Critical Hit ignores Tough, Armor and Endurance', ignoreTough: true, ignoresArmor: true, perHit: true, cost: { honor: 1 }, limit: 'turn' }],
  'orange-knight': [{ on: 'melee', vs: ['Undead', 'Demon'], damage: 1 }],
};

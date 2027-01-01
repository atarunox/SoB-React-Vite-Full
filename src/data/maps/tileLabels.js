import { MAP_DECKS } from './index.js';

// Physical inventory, independent of draw order, copies and adventure positions.
// TA, DS and BW follow the stickers visible in the scans. Keep numbers stable.
// Repeated Mines faces intentionally occur in more than one family.
const pairs = {
  TA: [
    ['a_rail_tunnel','targa_a_frozen_path'],
    ['a_mining_room','targa_an_ancient_street'],
    ['the_big_room','targa_courtyard'],
    ['summoning_chamber','targa_cryo_chamber'],
    ['the_mining_lift','targa_engineering_chamber'],
    ['forked_path','targa_frozen_fork'],
    ['blast_room','targa_ruined_lift'],
    ['boiler_room','targa_the_furnace'],
    ['the_vault','targa_the_heart'],
    ['cavern_of_bones','targa_the_orb_room'],
  ],
  DS: [
    ['a_rail_split','ship_a_habitat_ring'],
    ['blasted_cavern','ship_a_hydroponic_garden'],
    ['broken_chute','ship_astro_navigation'],
    ['stone_altar','ship_drive_room'],
    ['dark_stone_boulder','ship_exo_suit_bay'],
    ['flooded_chamber','ship_loading_dock'],
    ['dark_stone_shaft','ship_medical_bay'],
    ['hydraulic_drill_room','ship_security_control'],
    ['construction_site','ship_stasis_chambers'],
    ['the_deep_end','ship_the_bridge'],
  ],
  BW: [
    ['a_desert_valley','canyon_a_rocky_gulch'],
    ['a_sulfur_basin','canyon_a_canyon_clearing'],
    ['bleached_boneyard','canyon_white_water'],
    ['broken_freighter','canyon_jagged_cliffs'],
    ['sand_burrows','canyon_canyon_waterfall'],
    ['scavengers_shanty','canyon_ceremonial_circle'],
    ['sinking_hulk','canyon_underground_spring'],
    ['underground_lift','canyon_the_waters_edge'],
    ['valley_of_death','canyon_overgrown_valley'],
    ['wrecked_airlock','canyon_box_canyon'],
    ['void_dance_chamber','altar_of_the_beast'],
    ['grave_robbers_den','untouched_wreckage'],
  ],
  JA: [
    ['a_mining_room','jargono_a_murky_clearing'],
    ['a_rail_tunnel','jargono_a_swampy_trail'],
    ['underground_lake','jargono_boneyard_lake'],
    ['switch_curve','jargono_burial_ground'],
    ['storage_room','jargono_deep_swamp'],
    ['lost_army_war_room','jargono_expedition_encampment'],
    ['the_track_stop','jargono_spider_hole'],
    ['the_devils_pit','jargono_the_nest'],
    ['excavation_chamber','jargono_the_ribs'],
    ['dark_stone_quarry','jargono_tribal_altar'],
    ['waterfall_room','jargono_tribal_fountain'],
  ],
  CY: [
    ['a_rail_split','cynder_a_lava_bridge'],
    ['a_reinforced_room','cynder_a_magma_tunnel'],
    ['rickety_bridge','cynder_drilling_chamber'],
    ['the_black_pool','cynder_icon_platform'],
    ['campsite','cynder_lava_lake'],
    ['blocked_rail','cynder_magma_pit'],
    ['corrosive_pools','cynder_magma_vents'],
    ['rail_chutes','cynder_pit_of_torment'],
    ['spiders_lair','cynder_statue_chamber'],
    ['cynder_ritual_room','cynder_throne_room'],
    ['magma_river','cynder_torture_chamber'],
  ],
  FD: [
    ['fort_a_window_room','forest_a_dark_hollow'],
    ['fort_a_courtyard_path','forest_a_wooded_path'],
    ['fort_engineering_library','forest_ancient_statues'],
    ['fort_demon_fire_room','forest_broken_arch'],
    ['fort_the_fissure','forest_river_of_lost_souls'],
    ['fort_dark_well','forest_runic_stones'],
    ['fort_defense_line','forest_stairs_of_ruin'],
    ['fort_garden_of_death','forest_torchlight_path'],
    ['fort_salt_stores','forest_tree_of_decay'],
    ['fort_bottomless_stairs','forest_well_of_the_damned'],
  ],
  BB: [
    ['fort_a_dojo','belly_a_fleshy_chamber'],
    ['fort_a_castle_wall','belly_a_moist_airway'],
    ['fort_the_bell_tower','belly_breathing_nexus'],
    ['fort_sacred_garden','belly_cartilage_tunnels'],
    ['fort_koi_bridge','belly_cocoon_chamber'],
    ['fort_courtyard_stairs','belly_digestive_pit'],
    ['fort_the_library','belly_massive_sphincter'],
    ['fort_bath_house','belly_neural_pool'],
    ['fort_the_kitchen','belly_ribbed_catacombs'],
    ['fort_inner_garden','belly_spore_folds'],
    ['fort_burning_room','belly_synapse_chamber'],
    ['fort_the_audience_chamber','belly_tasting_room'],
    ['fort_dark_stone_altar','belly_thermal_pouch'],
    ['fort_cursed_courtyard','belly_viral_outbreak'],
  ],
  GV: [
    ['norse_a_dark_forest','library_a_crumbling_archive'],
    ['norse_rune_stone_monolith','library_codex_storage'],
    ['norse_ancient_alien_device','library_detention_block'],
    ['norse_river_crossing','library_frozen_bridge'],
    ['norse_icy_crags','library_hall_of_the_gods'],
    ['norse_hell_gate','library_legion_chamber'],
    ['norse_troll_cave','library_librarius_core'],
  ],
  VS: [
    ['spanish_a_rampart','valley_a_temple_courtyard'],
    ['spanish_dining_hall','valley_burial_crypt'],
    ['spanish_boat_landing','valley_cobarri_camp_site'],
    ['spanish_smashed_wall','valley_overgrown_ruins'],
    ['spanish_fortress_tower','valley_stone_tower'],
    ['spanish_fort_vault','valley_treasure_chamber'],
    ['spanish_the_armory','valley_tribal_settlement'],
    ['spanish_hole_in_the_wall','valley_blue_spark_nest'],
  ],
  // Only one face identified. Never infer a reverse from a similar outline alone.
  M: [['the_ritual_chamber'],['frozen_chamber'],['vampire_nest'],['werewolf_den']],
};

const cards = Object.values(MAP_DECKS).flat();
const byId = new Map(cards.map(card => [card.id,card]));
const byImage = new Map();
export const tileLabels = [];
for (const [family,rows] of Object.entries(pairs)) {
  rows.forEach((ids,i) => {
    const code = family + (i+1);
    const faces = ids.map(id => byId.get(id));
    tileLabels.push({code,faces});
    for (const face of faces) {
      const labels = byImage.get(face.image) || [];
      labels.push({code, reverse:faces.find(other => other !== face)?.name});
      byImage.set(face.image,labels);
    }
  });
}

// Passages are filed by shape across worlds. A broken junction uses a T piece.
const passages = ['short','mid','long','corner','t_junction','cross'];
for (const [i,type] of passages.entries()) {
  const code = 'P'+(i+1);
  const faces = cards.filter(c => c.id.endsWith(type+'_passage'));
  tileLabels.push({code,faces,passage:true});
  for (const face of faces) byImage.set(face.image,[{code}]);
}

// Images survive old saves, alternate world names and combined decks. Never
// label a custom scan by name alone, or write label data to Firebase.
export const labelsFor = image => byImage.get(image) || [];

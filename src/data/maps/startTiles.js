// Where each Mission starts. Unless its page says otherwise, that is the Entrance Map Tile, with one Door.
//   on     printed in place of the Entrance: the Map card the Heroes start on. false: the Mission builds its own map (or draws for it), so the DM places it.
//   then   Map Tiles the Entrance leads straight to. Their cards leave the Map Deck and the Hero Party marker does not move.
//   world  the World the Mission starts in, when it is not the one of its book
const T = 'T-Junction Passage', X = 'Cross Passage';
export const STARTS = {
  when_worlds_collide: { on: 'A Mining Room' },
  rain_dance: { then: [T] }, tribal_relics: { then: [T] }, race_for_the_relics: { then: [X] }, burning_souls: { then: [X] },
  exploration: { then: [T] }, bring_down_the_fortress: { then: [T] }, cursed_temple: { then: [T] }, sinister_intelligence: { then: [T] }, holding_court: { then: [X] },
  waves_of_mutation: { then: ['Sacred Garden'] }, shadow_and_flame: { then: ['Cynder Ritual Room'] },
  broken_seals: { world: 'Caverns of Cynder', then: ['Icon Platform'] }, water_of_life: { world: 'Blasted Wastes', then: ['Wrecked Airlock'] }, warmaster_s_fury: { world: 'Blasted Wastes' },
  missing_patrol: { world: 'The Canyons' }, ghosts_in_the_dark: { world: 'The Canyons' },
  voyage_of_the_dead: { world: 'Derelict Ship' }, reactor_breach: { world: 'Derelict Ship', then: [X] }, the_captain_s_log: { world: 'Derelict Ship' },
  if_it_bleeds: { world: 'Belly of the Beast', then: [T] }, devoured_by_the_beast: { world: 'Belly of the Beast', on: 'Digestive Pit' }, beast_beneath_the_world: { on: 'Breathing Nexus' },
  ruthless_order: { on: T }, reliquary: { on: T }, escape: { on: X }, deadly_harvest: { on: X },
  enemy_at_the_gates: { on: 'A Castle Wall' }, power_of_the_shogun: { on: 'Dark Stone Altar' }, lair_of_the_croxin: { on: 'Smashed Wall' }, a_call_to_war: { on: 'A Rampart' },
  // Built from the book, or from cards drawn until one fits.
  captured: { on: false }, gas_warfare: { on: false }, cut_off: { on: false }, time_s_echo: { on: false }, the_devil_s_run: { on: false }, valley_under_siege: { on: false }, defend_the_bridge: { on: false }, starfall: { on: false },
  // Played on the Village Adventure Board.
  village_raid: { on: false }, burn_it_to_the_ground: { on: false }, assassination_plot: { on: false }, the_dark_well: { on: false }, village_overrun: { on: false }, honor_duel_solo: { on: false },
};

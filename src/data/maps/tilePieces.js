// Map Tiles cut from the printed Map cards, turned so the way in (the green arrow)
// is at the bottom. Measured in board squares. A doorway is 2 squares wide.
// entry: middle of the way in. exits: middle of every other doorway, the side it
// faces, and the D6 numbers printed beside it. spot: open floor for the figures.
export const TILE_PIECES = {
  a_mining_room: { w: 6.38, h: 6.31, entry: [3.15, 6.13], spot: [3.33, 3.31], exits: [{ side: 'W', x: 0.18, y: 3.99, roll: '1-2' }, { side: 'N', x: 4.07, y: 0.17, roll: '3-4' }, { side: 'E', x: 6.22, y: 3.15, roll: '5-6' }] },
  a_rail_split: { w: 7.2, h: 6.31, entry: [4.14, 6.14], spot: [2.74, 2.94], exits: [{ side: 'W', x: 0.17, y: 3.27, roll: '1-2' }, { side: 'N', x: 2.22, y: 0.17, roll: '3-4' }, { side: 'E', x: 7.03, y: 2.17, roll: '5-6' }] },
  a_rail_tunnel: { w: 6.06, h: 5.45, entry: [3.11, 5.27], spot: [3.12, 2.88], exits: [{ side: 'W', x: 0.18, y: 2.2, roll: '1-3' }, { side: 'N', x: 4.94, y: 0.17, roll: '4-6' }] },
  a_reinforced_room: { w: 5.11, h: 6.29, entry: [1.85, 6.12], spot: [2.28, 3.01], exits: [{ side: 'N', x: 2.83, y: 0.17, roll: '1-3' }, { side: 'E', x: 4.92, y: 4.02, roll: '4-6' }] },
  blocked_rail: { w: 6.21, h: 6.44, entry: [3.75, 6.26], spot: [2.17, 3.44], exits: [{ side: 'N', x: 1.3, y: 0.18, roll: '1-3' }, { side: 'E', x: 6.06, y: 2.44, roll: '4-6' }] },
  campsite: { w: 4.62, h: 6.14, entry: [2.2, 5.96], spot: [2.14, 2.5], exits: [{ side: 'W', x: 0.19, y: 2.9, roll: '1-3' }, { side: 'E', x: 4.48, y: 3.08, roll: '4-6' }] },
  corner_passage_left: { w: 3.35, h: 3.35, entry: [2.28, 3.19], spot: [2.0, 1.4], exits: [{ side: 'W', x: 0.17, y: 1.01, roll: '' }] },
  corner_passage_right: { w: 3.57, h: 3.36, entry: [1.06, 3.16], spot: [1.48, 1.38], exits: [{ side: 'E', x: 3.42, y: 1.03, roll: '' }] },
  corrosive_pools: { w: 5.57, h: 6.38, entry: [2.27, 6.21], spot: [2.41, 3.9], exits: [{ side: 'W', x: 0.19, y: 2.25, roll: '1-2' }, { side: 'N', x: 2.4, y: 0.17, roll: '3-4' }, { side: 'E', x: 5.39, y: 3.25, roll: '5-6' }] },
  cross_passage: { w: 4.67, h: 4.62, entry: [2.3, 4.44], spot: [2.35, 2.57], exits: [{ side: 'W', x: 0.18, y: 2.28, roll: '' }, { side: 'N', x: 2.32, y: 0.17, roll: '' }, { side: 'E', x: 4.5, y: 2.32, roll: '' }] },
  cynder_ritual_room: { w: 7.38, h: 6.3, entry: [2.5, 6.11], spot: [3.4, 2.9], exits: [{ side: 'W', x: 0.21, y: 2.3, roll: '1-3' }, { side: 'E', x: 7.19, y: 2.88, roll: '4-6' }] },
  dark_stone_quarry: { w: 6.38, h: 5.54, entry: [4.05, 5.35], spot: [3.47, 2.75], exits: [{ side: 'W', x: 0.19, y: 3.14, roll: '1-2' }, { side: 'N', x: 3.24, y: 0.18, roll: '3-4' }, { side: 'E', x: 6.24, y: 4.07, roll: '5-6' }] },
  excavation_chamber: { w: 6.04, h: 4.79, entry: [2.41, 4.6], spot: [2.95, 2.19], exits: [{ side: 'W', x: 0.18, y: 1.34, roll: '1-3' }, { side: 'E', x: 5.86, y: 2.25, roll: '4-6' }] },
  long_passage: { w: 2.17, h: 4.58, entry: [1.01, 4.38], spot: [1.13, 1.8], exits: [{ side: 'N', x: 1.08, y: 0.16, roll: '' }] },
  lost_army_war_room: { w: 6.61, h: 5.61, entry: [2.07, 5.41], spot: [3.04, 2.6], exits: [{ side: 'E', x: 6.41, y: 2.04, roll: '1-6' }] },
  magma_river: { w: 6.15, h: 5.44, entry: [1.15, 5.28], spot: [3.28, 2.58], exits: [{ side: 'N', x: 3.02, y: 0.17, roll: '1-3' }, { side: 'E', x: 6.0, y: 3.24, roll: '4-6' }] },
  mid_passage: { w: 2.25, h: 3.76, entry: [1.07, 3.59], spot: [1.13, 1.76], exits: [{ side: 'N', x: 1.17, y: 0.16, roll: '' }] },
  rail_chutes: { w: 6.39, h: 5.49, entry: [3.21, 5.31], spot: [3.4, 3.03], exits: [{ side: 'W', x: 0.18, y: 3.11, roll: '1-2' }, { side: 'N', x: 3.24, y: 0.18, roll: '3-4' }, { side: 'E', x: 6.22, y: 3.23, roll: '5-6' }] },
  rickety_bridge: { w: 7.22, h: 6.37, entry: [4.03, 6.18], spot: [3.75, 3.14], exits: [{ side: 'W', x: 0.19, y: 2.25, roll: '1-2' }, { side: 'N', x: 3.22, y: 0.18, roll: '3-4' }, { side: 'E', x: 7.07, y: 3.26, roll: '5-6' }] },
  short_passage: { w: 2.21, h: 2.93, entry: [1.04, 2.76], spot: [1.1, 1.48], exits: [{ side: 'N', x: 1.13, y: 0.16, roll: '' }] },
  spiders_lair: { w: 4.65, h: 6.27, entry: [2.22, 6.09], spot: [2.26, 3.37], exits: [{ side: 'W', x: 0.18, y: 3.03, roll: '1-2' }, { side: 'N', x: 3.26, y: 0.17, roll: '3-4' }, { side: 'E', x: 4.47, y: 3.96, roll: '5-6' }] },
  storage_room: { w: 5.57, h: 6.38, entry: [3.12, 6.21], spot: [2.78, 4.15], exits: [{ side: 'W', x: 0.17, y: 3.97, roll: '1-2' }, { side: 'N', x: 2.43, y: 0.17, roll: '3-4' }, { side: 'E', x: 5.44, y: 2.37, roll: '5-6' }] },
  switch_curve: { w: 7.23, h: 7.16, entry: [4.81, 6.97], spot: [5.03, 3.63], exits: [{ side: 'W', x: 0.19, y: 2.13, roll: '1-3' }, { side: 'E', x: 7.09, y: 3.12, roll: '4-6' }] },
  t_junction_passage: { w: 4.67, h: 3.4, entry: [2.29, 3.22], spot: [2.44, 1.39], exits: [{ side: 'W', x: 0.18, y: 1.02, roll: '' }, { side: 'E', x: 4.5, y: 1.12, roll: '' }] },
  the_black_pool: { w: 5.46, h: 6.39, entry: [2.48, 6.17], spot: [2.75, 2.88], exits: [{ side: 'W', x: 0.23, y: 2.49, roll: '1-2' }, { side: 'N', x: 2.58, y: 0.2, roll: '3-4' }, { side: 'E', x: 5.27, y: 2.9, roll: '5-6' }] },
  the_devils_pit: { w: 5.56, h: 5.54, entry: [2.23, 5.37], spot: [2.39, 3.03], exits: [{ side: 'W', x: 0.17, y: 1.39, roll: '1-2' }, { side: 'N', x: 2.38, y: 0.16, roll: '3-4' }, { side: 'E', x: 5.39, y: 2.42, roll: '5-6' }] },
  the_track_stop: { w: 5.47, h: 5.91, entry: [1.97, 5.74], spot: [2.76, 2.86], exits: [{ side: 'N', x: 2.98, y: 0.17, roll: '1-3' }, { side: 'E', x: 5.29, y: 1.87, roll: '4-6' }] },
  underground_lake: { w: 5.02, h: 7.41, entry: [3.55, 7.24], spot: [1.77, 4.53], exits: [{ side: 'E', x: 4.85, y: 1.01, roll: '1-6' }] },
  vampire_nest: { w: 5.52, h: 6.04, entry: [2.76, 5.84], spot: [2.78, 2.72], exits: [] },
  waterfall_room: { w: 5.58, h: 6.38, entry: [2.25, 6.2], spot: [3.45, 3.42], exits: [{ side: 'W', x: 0.18, y: 3.11, roll: '1-2' }, { side: 'N', x: 3.3, y: 0.17, roll: '3-4' }, { side: 'E', x: 5.41, y: 3.27, roll: '5-6' }] },
  werewolf_den: { w: 5.06, h: 6.7, entry: [1.77, 6.51], spot: [2.51, 2.36], exits: [{ side: 'E', x: 4.89, y: 1.88, roll: '1-6' }] },
};

// Printed both ways round on one card: 1-3 turns left, 4-6 turns right.
export const TILE_TURNS = { corner_passage: ['corner_passage_left', 'corner_passage_right'] };

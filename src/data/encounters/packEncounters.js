// Encounters of the three 2025 Mission Packs, read off Bryan's scans of 31 December 2026. The flavor is shortened.
// The cards with a pack's Theme Icon are only for its Adventure card (see missionPackModes.js). The others are in their World's deck.
const p = (plain, when) => ({ plain, ...(when ? { when } : {}) });
const act = (action, text) => ({ action, text });
const pick = (label, ...rules) => ({ label, rules });
const PASS = { hero: 'pass' }, FAIL = { hero: 'fail' };
const make = (prefix, tag) => (id, name, tags, flavor, rules, rest = {}) => ({ id: prefix + id, name, tags: [...tag, 'Encounter', ...tags], flavor, ...(rules[0]?.label ? { choices: rules } : { rules }), ...rest });
const stay = { remainsInPlay: true }, two = { copies: 2 };
const cb = make('cobarri_', ['Jargono']), pd = make('prometheon_', ['Targa']), tt = make('tunnels_', ['Trederra', 'Tunnels']);

export const COBARRI_ENCOUNTERS = [
  cb('death_trap', 'Cobarri Death Trap', ['Active', 'Trap'], 'Something clicks under your foot. An array of wooden spikes swings down from above!',
    ['One Hero: Agility 6+. If passed, gain 40 XP. If failed, roll once on the Injury Chart.', act('Failed: every other Hero within 2 spaces', 'Take 2D6 Horror Hits.')]),
  cb('dripping_red', 'Dripping Red', ['Environment', 'Death'], 'A drip lands on your cheek. It is blood, and it comes from the bodies hanging in the trees.',
    ['Each Hero: Lore 6+. If passed, gain 25 XP and Recover 1 Grit. If failed, take D6 Sanity Damage, ignoring Willpower.']),
  cb('toxic_spore_trap', 'Toxic Spore Trap', ['Active', 'Trap'], 'A tripwire snaps, and a clay jar full of Fumu Fungus spores shatters overhead.',
    [p('Select a Random Hero. That Hero and every other Hero within 3 spaces:'), act('In the cloud', 'Take 1 Hit that does 5 Damage.'), act('In the cloud, also', 'Cunning 5+. If failed, gain 1 Bleeding marker.')]),
  cb('reflective_eyes', 'Reflective Eyes', ['Active', 'Dread'], 'The canopy closes over you. Far off in the dark, pairs of eyes glow. You are being watched.',
    [p('Roll a D6 for each Growing Dread card in the stack (no Grit). On a 1, that card is resolved now, and may not be canceled in any way.'), act('No Growing Dread cards in the stack', 'Draw a Growing Dread card.')]),
  cb('tangled_remains', 'Tangled Remains', ['Environment', 'Death'], 'Some poor soul is tied to a stake in the path, wrapped in vines and death totems.',
    ['Each Hero: Take 2 Horror Hits that do 2 Sanity Damage each.', p('Heroes on this Map Tile are -1 on all Willpower rolls.')], stay),
  cb('broken_eggs', 'Broken Eggs', ['Environment', 'Animal'], 'Large leathery eggs lie here, broken from the inside. One is still whole, and it rocks.',
    ['One Hero: Cunning 6+. If passed, gain 40 XP.', act('Failed: every Hero', 'Take D6 Horror Hits.'), p('Failed: the next time the Hold Back the Darkness roll is failed while on this Map Tile, Ambush Attack! Draw an Epic Threat.', FAIL)]),
  cb('skull_chimes', 'Skull Chimes', ['Environment', 'Death'], 'Hollow bones clank in the wind. Dozens of human skulls hang all around the clearing.',
    ['Each Hero: Take 3 Horror Hits that do 2 Sanity Damage each.', act('A Hero ends their Move on this Map Tile', 'Take 1 Horror Hit that does 2 Sanity Damage.')], stay),
  cb('eerie_silence', 'Eerie Silence', ['Environment', 'Silence'], 'Something is wrong. Then you notice: there is no sound at all. Something is about to happen.',
    ['One Hero: Luck 6+. If passed, gain 25 XP.', act('Passed: every Hero', 'Recover 1 Grit.'), p('Failed: roll a D6.', FAIL), p('1-2: Ambush Attack! The Common Enemies: Cobarri Headhunters.', FAIL), act('3-4', 'Draw a Darkness card.'), act('5-6', 'Draw D3 Growing Dread cards.')]),
  cb('bog_mist', 'Bog Mist', ['Environment', 'Poison'], 'A yellow mist rises past your knees, then your chest. Your eyes water, and the smell is awful.',
    [p('Models on this Map Tile may not target or be targeted by models more than 2 spaces away.'), act('The start of each turn: every Hero on this Map Tile', 'Take 1 Wound, ignoring Defense and Armor.')], stay),
  cb('hunters_call', "Hunter's Call", ['Active', 'Watched'], 'Something clicks above you, and a shriek answers it. The hunters are very close now.',
    [p('Place this by the Depth Track. The next time a Depth Event is rolled, discard this and treat that Depth Event as a double 1.'), p('Discard this if the Hero Party marker crosses into a new Stage of the Depth Track.')], stay),
];
/** The Advanced Encounter of the Cobarri Camp Site. */
export const COBARRI_JARGONO = [cb('headhunter_trophies', 'Headhunter Trophies', ['Environment', 'Death'], 'Skulls, weapons and shields hang from nets and vines: trophies of everyone the Cobarri have hunted.',
  ['Each Hero: Spirit 5+. If passed, draw a Loot card.', p('Failed: you are -D6 Sanity for the rest of this Adventure.', FAIL)])];
/** The Advanced Encounter of the Boat Landing. */
export const COBARRI_FORT = [make('fort_spanish_', ['Spanish'])('makeshift_dock', 'Makeshift Dock', ['Environment', 'Dread'], 'A small boat is tied up outside the fortress wall. The footprints in the sand are fresh, and not quite human.',
  ['Random Hero: Cunning 5+. If passed, draw a Gear card.', p('Failed: the next time a Growing Dread card would be drawn, instead Attack! Draw a Threat.', FAIL)])];

const DISTORT = 'While in play, Time Distortions that add or remove a die add or remove one extra die.';
export const PROMETHEON_ENCOUNTERS = [
  pd('time_ripple', 'Time Ripple', ['Active', 'Time'], 'The air ripples like heat, but it is cold here. And the ripple is moving closer.',
    ['Each Hero: Take D8 Sanity Damage, ignoring Willpower.', act('Then each Hero', 'Heal D8 Sanity.'), p(DISTORT)], stay),
  pd('flashing_countdown', 'Flashing Countdown', ['Active', 'Tech'], 'A green light scans you and a voice speaks. Then a red light starts to flash. It is a countdown!',
    [p('Draw a Map card and place that Tile at a Random open Door of this Room (move the Hero Party marker as normal, and place an Exploration Token if it is a Room).'), 'Each Hero: Agility 5+. If passed, gain 20 XP. If failed, take 2D6 Hits that do Damage equal to your Hero Level.', p('Passed: move to any space of the new Map Tile.', PASS)]),
  pd('footprints_in_the_frost', 'Footprints in the Frost', ['Environment'], 'Something with two toes walked here, eight or nine feet tall. The frost has only started to cover the prints.',
    ['One Hero: Cunning 6+. If passed, gain 40 XP.', act('Passed with no 1s rolled: every Hero', 'Recover 1 Grit.'), p('Failed: the next Exploration Token revealed gains an Attack unless it has a Clue Icon.', FAIL)]),
  pd('arcing_plasma_cable', 'Arcing Plasma Cable', ['Environment', 'Hazard'], 'A thick cable whips around the dark room, spitting plasma at everything.',
    ['Each Hero: Agility 5+. If passed, gain 20 XP. If failed, gain 1 Bleeding marker.', p('Failed, with any 1s rolled: you must make the test again.', FAIL)]),
  pd('prometheon_chamber', 'Prometheon Chamber', ['Environment', 'Tech'], 'Alcoves for something large, with hoses and wires to recharge it. They are all empty.',
    ['Each Hero: Lore 4+. If passed, gain 10 XP.', act('For each 6+ rolled', 'Draw a Loot card.')]),
  pd('future_echoes', 'Future Echoes', ['Active', 'Time'], 'Ghostly figures move around you. They are you, and none of this has happened. Not yet.',
    ['Each Hero: Lore 5+.', p('Passed: once during this Adventure, at any time, prevent up to 5 Wounds a Hero is about to take, or let each Hero Recover a Grit.', PASS), p('Failed: take D3 Paradox Tokens. For each one you still have at the end of the Adventure, roll on the Paradox Table.', FAIL)]),
  pd('unstable_energy', 'Unstable Energy', ['Active', 'Radiation'], 'A glowing device hums among broken crates and twisted bodies. It shakes you from the inside.',
    ['Each Hero takes D3 Corruption Hits.', act('A Hero starts their Activation on this or an adjacent Map Tile', 'Take 1 Corruption Hit. Take 1 Horror Hit that does 3 Sanity Damage.'), p('Heroes on this or an adjacent Map Tile roll 2 extra dice for Scavenging.')], stay),
  pd('blast_marks', 'Blast Marks', ['Environment', 'Plasma'], 'The walls are burnt from a firefight. Something glints in the rubble.',
    ['Random Hero: Lore 4+.', act('Passed', 'Gain 1 Plasma Bomb Token.'), act('Failed, it explodes: you and every model next to you', 'Take D8 Wounds, ignoring Defense and Armor.')]),
  pd('ghosts_in_the_hall', 'Ghosts in the Hall', ['Active', 'Tech'], 'Blue figures run past and through you, looking back in horror. The last one is you.',
    ['One Hero: Spirit 5+. If failed, draw a Growing Dread card.', act('Passed', 'Draw D3 Scavenge cards.')]),
  pd('fire_of_the_gods', 'Fire of the Gods', ['Environment', 'Tech'], 'A tall brazier of burning plasma stands in an energy field. It is beautiful.',
    [p('Each Hero must choose:'), act('Take Fire from the Gods', 'Strength 6+. If passed, gain 40 XP. If failed, gain 1 Bleeding marker.'), act('Passed', 'Gain 1 Plasma Bomb Token.'), act('Or: This Power is Beyond Us', 'Heal 1 Sanity.')]),
];
/** The Advanced Encounters of the Detention Block and the Ancient Alien Device. */
export const PROMETHEON_LIBRARY = [pd('powered_detention_cells', 'Powered Detention Cells', ['Environment', 'Loot'], 'Three cells behind red energy. The third one sparks: whatever was in it has gotten out.',
  [pick('Open the Other Cells', 'One Hero: Lore 5+.', act('Passed: each Hero', 'Draw 2 Scavenge cards.'), act('For every 6+ rolled', 'Draw a Loot card.'), p('Failed: the next Threat card drawn is from a Random World, and 1 Threat Level higher than normal.', FAIL)),
    pick('Stay Vigilant', 'Each Hero: Spirit 5+. If passed, gain 15 XP and Recover 1 Grit. If failed, draw a Growing Dread card.')])];
export const PROMETHEON_NORSE = [make('norse_', ['Norse'])('otherworldly_machine', 'Otherworldly Machine', ['Environment', 'Targa'], 'A huge alien machine hums here, its metal parts turning around a core of blue energy.',
  [p('While any Hero is on this or an adjacent Map Tile, any time a Depth Event is triggered, roll an additional Random Depth Event as well.')], stay)];

/** Trederra on the surface, the Mines, and the new Trederran Tunnels deck. */
export const MONARCHY_TREDERRA = [
  make('trederra_', ['Trederra'])('tunnel_hatch', 'Tunnel Hatch', ['Environment', 'Hatch'], 'A rusted metal hatch lies in the rubble. It must lead down to the tunnels.',
    [p('Place a Hatch marker on this Map Tile, as close to the center of the Room as possible. A Hero on it may Explore down into the Trederra: Underground Tunnels.'), 'Random Hero: Luck 4+. If failed, Ambush Attack! Draw a Threat.', act('Passed: every Hero', 'Draw a Scavenge card.')]),
  make('trederra_', ['Trederra'])('toppled_statue', 'Toppled Statue', ['Environment', 'Ruin'], 'The statue of a great war hero lies in pieces. It seems right for this world.',
    ['Each Hero may draw a Scavenge card.', p('While any Hero is on this Map Tile, ALL spaces of the Depth Track count as Blood Spatter spaces.')], stay),
];
export const MONARCHY_MINES = [{ id: 'mine_frost_point', name: 'Frost Point', tags: ['Encounter', 'Environment', 'Frozen'], flavor: 'Ice covers the whole room. A dead prospector sits against a minecart, still holding an alien relic.',
  rules: ['One Hero: Strength 6+. If failed, take 2D6 Wounds, ignoring Defense.', act('Passed', 'Take D6 Corruption Hits. Draw 2 Artifact cards.'), p('Passed: keep 1 of the 2. It gains Frost Curse: whenever the Hold Back the Darkness roll is failed, take Peril Die Hits. Whenever it is passed, Recover a Grit on the D6 roll of 5+.', PASS), p('Failed: another Hero may attempt this test (once for each Hero).', FAIL)] }];
export const TUNNEL_ENCOUNTERS = [
  tt('dead_raiders', 'Dead Raiders', ['Environment', 'Death'], 'A pile of dead soldiers, from the last push into these tunnels. Something useful may be in there.',
    [act('Each Hero may', 'Luck 5+. If failed, take D6 Horror Hits that do 2 Sanity Damage each.'), p('Passed: gain 1 starting Side Bag Token. If any 6s were rolled, draw an Artifact card instead.', PASS), act('Failed, with any 1s rolled', 'Take 3 Corruption Hits.')]),
  tt('flag_of_the_frost_phoenix', 'Flag of the Frost Phoenix', ['Environment', 'Monarchy'], 'A crimson banner hangs from an iron pole. A dozen dead soldiers lie under it.',
    ['One Hero: Lore 6+. If failed, draw a Growing Dread card.', act('Passed: every Hero', 'Draw a Loot card.'), act('Failed: every Hero', 'Take D6 Horror Hits.'), p('Then put the Trederran Monarchy Faction card into play. It replaces any Faction card already in play.')]),
  tt('trederran_drilling_machine', 'Trederran Drilling Machine', ['Environment', 'Mining'], 'A huge drill is half buried in the rock wall, in the middle of boring a new tunnel.',
    ['Random Hero: Luck 5+.', act('Passed: every Hero', 'Draw a Loot card.'), act('Failed: every Hero', 'Draw a Scavenge card.'), p('Failed, with any doubles rolled: also trigger the matching Depth Event(s).', FAIL)], two),
  tt('exhausted_ore', 'Exhausted Ore', ['Environment', 'Mining'], 'The ore ran out long ago. Rotting timbers hold up what is left of the ceiling.',
    ['Each Hero: Luck 4+.', act('Passed', 'Draw a Scavenge card.'), p('Passed with any 6s: D3 Scavenge cards instead.', PASS), act('For every 1 rolled by anyone: all Heroes', 'Take 3 Hits that do 2 Damage each.')], two),
  tt('trench_hatch', 'Trench Hatch', ['Environment', 'Hatch'], 'A rusted ladder goes up to a small hatch in the ceiling.',
    [p('Place a Hatch marker on this Map Tile, as close to the center of the Room as possible. A Hero on it may Explore up into Trederra.'), 'Random Hero: Luck 4+. If failed, Ambush Attack! Draw a Threat.', act('Passed: every Hero', 'Draw a Scavenge card.')]),
  tt('tunnel_firefight', 'Tunnel Firefight', ['Active', 'Fight'], 'Bullets ricochet off the walls. You have run into a fight between two raiding parties.',
    ['Each Hero: Agility 5+. If passed, gain 15 XP. If failed, take D8 Wounds, ignoring Defense.', act('Then each Hero', 'Luck 5+. If passed, draw a Loot card.')]),
  tt('radioactive_pools', 'Radioactive Pools', ['Environment', 'Hazard'], 'Purple water glows in pools all over the floor, and the heat of it is not natural.',
    [act('Each Hero may search a pool', 'Take D6 Corruption Hits.'), p('Draw as many Scavenge cards as Hits. If the D6 was 5+, draw 3 Loot cards instead.'), act('A Hero ends their Move on this Map Tile', 'Take 2 Corruption Hits.')], stay),
  tt('mutants_in_the_dark', 'Mutants in the Dark', ['Active', 'Fight'], 'Something rustles in the dark doorways. Then mutated soldiers burst out from all sides!',
    [p('Every Hero takes 2D6 Hits that do Damage equal to their Hero Level. First, make a 4+ test with any Skill. Each success cancels 1 of these Hits and is 15 XP.'), act('For each success', 'Gain 15 XP.'), act('For each Hit left', 'Take 1 Hit that does Damage equal to your Hero Level.')]),
  tt('staging_area', 'Staging Area', ['Environment', 'Supplies'], 'An old gas lamp burns over battle plans and maps. The supply crates are mostly empty.',
    ['Each Hero: Cunning 5+.', p('Passed: gain 25 XP or 1 starting Side Bag Token.', PASS), p('More than half passed: look at the next Exploration Token, and put it back on the top or the bottom of the stack.'), act('More than half failed', 'Ambush Attack! Draw a Threat.')]),
  tt('pressure_mine', 'Pressure Mine', ['Active', 'Trap'], 'Click. A red light glows under your foot. If you move, it goes off.',
    [pick('Disarm the Mine', p('A Random Hero is the Target. The Target, or another Hero on their Map Tile, makes the test.'), 'One Hero: Cunning 5+. If passed, gain 50 XP.', act('Failed: the Target', 'Roll once on the Injury Chart.'), act('Failed: all other Heroes on that Map Tile', 'Take 2D6 Wounds, ignoring Defense.')),
      pick('Leap for Cover', 'Random Hero: Agility 5+.', act('Passed', 'Take D6 Wounds, ignoring Defense.'), act('Failed', 'Roll once on the Injury Chart.'), p('Failed: this Injury roll uses only D6+1.', FAIL))]),
  tt('soldiers_camp', "Soldier's Camp", ['Environment', 'Camp'], 'Bedrolls, packs, and a fire with rations still cooking. They left just now, in a hurry.',
    ['Each Hero: Cunning 4+.', p('Passed: gain 1 starting Side Bag Token.', PASS), 'If any Hero failed this test, Ambush Attack! Draw a Threat card.']),
  tt('creaking_timbers', 'Creaking Timbers', ['Environment', 'Collapse'], 'Dust falls from the beams. They are split and sagging, and could give way any moment.',
    [act('The Hold Back the Darkness roll is failed: all Heroes on this Map Tile', 'Take D6 Hits.')], stay),
];

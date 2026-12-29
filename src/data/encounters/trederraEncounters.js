// Trederra Encounters (No Man's Land), read off Bryan's scans of 27 December 2026.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });
const c = (id, name, tags, flavor, rules, rest = {}) => ({ id: 'trederra_' + id, name, tags: ['Trederra', 'Encounter', ...tags], flavor, rules, ...rest });

export const trederraEncounters = [
  c('strangle_wire', 'Strangle Wire', ['Environment', 'Hazard'], 'Muddy coils of vicious strangle wire cover the ground here, fixed to posts driven deep into the stone. Several bodies hang, tattered and tangled in the spiraling wire; unlucky souls that believed they could get across.',
    [p('Any time a Hero tries to move out of a space of this Map Tile, they must first make an Escape 3+ test. If failed, their Move ends.'), act('Failed the Escape test', 'Take D3 Wounds, ignoring Defense.')], { copies: 2, remainsInPlay: true }),
  c('air_raid_sirens', 'Air Raid Sirens', ['Active'], 'Loud sirens blare out across the ruins; the noise coming from loudspeakers affixed high up on the sides of buildings and tall posts, positioned throughout the city. You cover your ears to block out the piercing wails, but overhead, you see dark shapes of aircraft in the sky, as explosions begin to erupt all around!',
    ['Each Hero: Cunning 5+. If passed, gain 20 XP. If failed, take 2D6 Wounds, ignoring Defense, and gain D3 Stunned markers.'], { copies: 2 }),
  c('tattered_flag', 'Tattered Flag', ['Environment', 'Faction'], 'Billowing in the wind, a tattered and burnt flag waves atop a steel spike, driven into the broken rock here. Bodies litter the ground, a mix of rival Nations that fought and died for this burned out husk of a city.',
    [p('Draw a Trederran Faction card to see which Nation won here. It replaces any Faction card already in play.'), p('Also roll for Discovery now, but do not add a Patrol marker.')]),
  c('carrion_beetles', 'Carrion Beetles', ['Active', 'Swarm'], 'Swarming up out of gaps in the rubble, a flood of carrion beetles carpets the ground, gnashing and chewing through anything they touch as they search for fallen bodies to feed upon!',
    [{ test: { stats: ['Strength'], target: 4, foes: '4' }, who: 'each' }, 'For each foe defeated, gain 10 XP.', 'For each foe not defeated, take 3 Wounds, ignoring Defense.']),
  c('fallout', 'Fallout', ['Environment', 'Radiation'], 'Large particles of ash and dust float through the air here, raining down from above; the radioactive fallout from a massive Dark Stone bomb detonated nearby.',
    [p('At the start of each turn, every Hero in Trederra rolls a D6. Discard this card when the Hero Posse marker enters the next stage of the Depth Track.'), act('Rolled 1 or 2', 'Take 1 Corruption Hit.')], { remainsInPlay: true }),
  c('burned_bodies', 'Burned Bodies', ['Environment', 'Death'], 'The acrid smell of charred flesh fills your nostrils, threatening to make you gag. Lingering black smoke rises, from the embers of a heaping pile of burnt corpses, still crackling and sizzling with residual flames within.',
    ['Each Hero takes 3 Horror Hits.', act('A Willpower save was failed (once for each)', 'Take D3 Wounds, ignoring Defense and Armor.')]),
  c('toxic_waste', 'Toxic Waste', ['Environment', 'Radiation'], 'This area is polluted beyond what you have previously seen. Barrels are tipped over, pouring green ooze into large puddles, and the air burns your eyes and nose with an overwhelming stench of chemicals.',
    [p('Drop 6 Radiation markers from at least a foot above this Map Tile. Each goes in the space most of it landed in. Remove any that missed the board.'), act('A marker missed the board (once for each)', 'Each Hero takes 1 Corruption Hit.')]),
  c('call_for_help', 'Call For Help', ['Active', 'Tech'], 'As you approach the rubble up ahead, you hear static coming from a small metal box with a dish attached to it. It seems to be some sort of communications device! A garbled voice calls out for reinforcements to come to their position.',
    [p('Roll a D6 for each Patrol marker on the Depth Track. On 1 or 2, add another Patrol marker. Do not roll for Discovery.')]),
  c('mass_grave', 'Mass Grave', ['Environment', 'Death'], 'Losing your footing, you slip on some loose gravel and tumble down an embankment into a wide ditch. Collecting your wits at the bottom, you come to the horrifying realization that you are surrounded by countless bodies of fallen soldiers, filling the trench!',
    ['Random Hero: Spirit 6+. If passed, gain 25 XP. If failed, take 2D6 Sanity Damage, ignoring Willpower.']),
  c('rumbling_of_a_steel_beast', 'Rumbling of a Steel Beast', ['Active'], 'With a growling roar, the ground begins to vibrate, shaking loose bits of rock and gravel from the rubble all around you. "Hide!" Scattering, you find a place to take cover amongst the ruins, just as a massive steel machine bursts through the side of a nearby building wall; its massive treads grinding their way ever closer to your position.',
    ['Each Hero: Luck 5+. If passed, gain 20 XP.', act('Heroes who failed (once for each Patrol marker on the Depth Track)', 'Take 1 Hit that does 3 Damage.')]),
  c('sniper', 'Sniper!', ['Environment', 'Death'], 'There is a stillness in the air. Everything is quiet, almost peaceful. A loud crack echoes through the streets as a single rifle shot strikes the ground just in front of you. "SNIPER!"',
    ['Random Hero: Luck 5+. If passed, gain 20 XP. If failed, take 2D6 Wounds, ignoring Defense.']),
  c('crashed_bi_wing', 'Crashed Bi-Wing', ['Active', 'Fire'], 'A column of smoke rises from a crumpled pile of wreckage just ahead. As you get closer, you discover the flaming debris of a crashed air ship! Spotting movement amongst the smoke, you race to see if there are any survivors.',
    ['One Hero: Strength 6+. If passed, gain 30 XP and draw an Artifact. If failed, take Peril Die Hits.']),
  c('shadow_storm', 'Shadow Storm', ['Active', 'Storm'], 'Dark clouds form overhead as a nasty looking, shadow storm rolls in from the horizon. The wind blows hot, and green lightning arcs across the sky. Better find cover, and soon!',
    [p('Any time the Hold Back the Darkness roll is failed, one Random Hero who is not on an Interior Map Tile is struck by green lightning. This card may be canceled as though it were a Darkness card.'), act('Struck by lightning', 'Take D6 Wounds, ignoring Defense. Take D3 Corruption Hits.')], { remainsInPlay: true }),
  // Spider pack, scanned 29 December 2026.
  { id: 'trederra_webbed_egg_sacks', name: 'Webbed Egg Sacks', tags: ['Encounter', 'Environment', 'Attack'], flavor: 'Thick webs hold large, leathery egg sacks to the walls and floor. You lean in, and the nearest one bulges as something moves inside.', effects: ['Each Hero: Cunning 6+. If passed, gain 25 XP. If failed, gain D3-1 Webbed markers.', 'If half or more of the Heroes failed this test, Attack! 2 Peril Dice Trench Spiders and 2 Egg Sacks'] },
];

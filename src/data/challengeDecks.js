// Challenge Packs, read off Bryan's scans of 27 December 2026. Their cards belong to their own Mission and are never mixed
// into the normal decks: nothing here is imported by the world decks. While the
// While the
// Mission is on, utils/challenge.js draws from these plus a few normal cards.
const swarm = 'Swarm - These Enemies move through other models.';
const armored = 'Pack Hunters - While there are any Sand Crabs on the board, all Slashers have Armor 5+.';
const nest = 'Void Nest - Whenever a Void Hive rolls to spawn a Void Swarm, it makes an additional roll, spawning a Void Spider on a D6 roll of 5+. Caustic Bile - Void Spiders may make Melee Attacks up to 2 spaces away.';
const ground = 'Bursting From the Ground - Always Attacks from Ambush.';
const threat = (name, level, enemies, rules, copies = 1) => ({ copies, id: `cp2_${name}_${level}`.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name, level, world: 'Mines', rules, enemies: enemies.map(([quantity, enemy]) => ({ name: enemy, quantity })) });
const encounter = (id, name, flavor, rules) => ({ id: 'cp2_' + id, name, tags: ['Encounter', 'Challenge'], flavor, rules });
const p = (plain) => ({ plain });

export const CHALLENGES = {
  rampage_at_black_rock: {
    pack: 'Challenge Pack 2', name: 'Challenge', ownThreats: 3, ownDarkness: 5,
    boss: 'The Devil of Black Rock',
    threats: [
      threat('Devouring Swarm', 'low', [['D3+1', 'Flesh Mites'], ['2 Peril Die', 'Void Spiders']], swarm, 2),
      threat('Devouring Swarm', 'medium', [['Peril Die', 'Flesh Mites'], ['Peril Die+6', 'Void Spiders']], swarm, 2),
      threat('Devouring Swarm', 'high', [['6', 'Flesh Mites'], ['12', 'Void Spiders']], swarm, 2),
      threat('Armored Hunting Pack', 'low', [['D3', 'Slashers'], ['1', 'Sand Crabs']], armored),
      threat('Armored Hunting Pack', 'medium', [['3', 'Slashers'], ['D3', 'Sand Crabs']], armored),
      threat('Armored Hunting Pack', 'high', [['3', 'Slashers'], ['3', 'Sand Crabs']], armored.replace('Armor 5+.', 'Armor 5+ and +2 Combat.')),
      threat('Void Tide', 'low', [['2 Peril Die', 'Void Spiders'], ['Peril Die', 'Void Swarms'], ['1', 'Void Hive']], nest),
      threat('Void Tide', 'medium', [['Peril Die+6', 'Void Spiders'], ['2 Peril Die', 'Void Swarms'], ['1', 'Void Hive']], nest),
      threat('Void Tide', 'high', [['Peril Die+6', 'Void Spiders'], ['Peril Die+6', 'Void Swarms'], ['D3', 'Void Hive']], nest),
      threat('Bestial Eruption', 'low', [['1', 'Dark Stone Scorpion'], ['1', 'Sand Crabs']], ground),
      threat('Bestial Eruption', 'medium', [['1', 'Dark Stone Scorpion'], ['D3', 'Sand Crabs']], ground + ' If only 1 Sand Crab spawns, add 1 additional Dark Stone Scorpion.'),
      threat('Bestial Eruption', 'high', [['2', 'Dark Stone Scorpion'], ['3', 'Sand Crabs']], ground),
    ],
    // The Epic Threat is always the boss. Give it out in the lair.
    epic: [threat('The Devil of Black Rock', 'epic', [['1', 'The Devil of Black Rock']], '')],
    darkness: [
      { id: 'cp2_infected_scratch', name: 'Infected Scratch', copies: 2, tags: ['Darkness', 'Challenge'], effect: 'One Random Hero that currently has at least 1 Wound takes this card as an Injury. Infection: any time you take a Wound (after Defense, Armor, etc.) it counts as 2 Wounds. If KO\'d by Wounds, roll Injury using only a D8. It can no longer be canceled as a Darkness card, lasts beyond this Adventure and must be healed as an Injury.' },
      { id: 'cp2_endless_waves', name: 'Endless Waves', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: 'During the next Fight, whenever an XL or smaller Enemy is killed, roll a D6 (may not be modified or Re-rolled). On 1 or 2, add a new Enemy of that type to the board, placed like the rest of that Enemy Group.' },
      { id: 'cp2_unnatural_evolution', name: 'Unnatural Evolution', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: 'At the start of their Activation, every Hero takes 1 basic Hit for each Enemy adjacent to them (or 3 Hits for each Large size or bigger Enemy adjacent). These Hits do 2 Damage each.' },
    ],
    encounters: [
      encounter('ominous_chitters', 'Ominous Chitters', 'A chitter echoes through the dark ahead. A much louder one answers, from the room you just left.',
        [p('Each Hero chooses one of their Skills and makes a 5+ test with it. Then use the buttons below.'), { action: 'Heroes who passed', text: 'Gain 20 XP.' }, { action: 'Heroes who failed', text: 'Take 2D6 Horror Hits.' }, { action: 'A 1 was rolled, pass or fail (once for each 1)', text: 'Take D6 Horror Hits.' }]),
      encounter('shredded_remains', 'Shredded Remains', 'Among torn clothes and maggots is a silver flask you know. This was your old friend and partner.',
        [p('No Grit on this test.'), 'Random Hero: Spirit 6+.', p('Passed: +1 Combat and +1 Shot for the rest of the Adventure. Failed: -1 on all Willpower rolls for the rest of the Adventure.')]),
      encounter('stalking_in_the_dark', 'Stalking in the Dark', 'Something is moving in the shadows, and it is following you.',
        ['Each Hero: Cunning 6+. If passed, gain 25 XP. If failed, draw a Growing Dread card.']),
      encounter('splintered_bones', 'Splintered Bones', 'Gnawed bones cover the ground. Whatever ate these people bit straight through their armor.',
        ['Each Hero: Lore 6+. If passed, gain 15 XP.', p('For each Hero that failed, all Enemies are +1 Damage on their Attacks during the next Fight.')]),
      encounter('fetid_lair', 'Fetid Lair', 'Violet light pours from cracks in the floor, and the smell of rot is everywhere. Evil lives here.',
        [p('Each Hero chooses 3 different Skills and makes these tests in order: 5+, then 6+, then 6+ with at least 2 rolls of 6+.'), { action: 'A test was passed (once for each)', text: 'Gain 15 XP. Gain 1 starting Side Bag Token.' }, { action: 'A test was failed (once for each)', text: 'Roll once on the Mutation chart.' }]),
    ],
    traits: [
      { name: 'Shredding', text: 'Combat Hits are +2 Damage each and ignore Armor.', stats: { meleeDamage: 2 } },
      { name: 'Corrosive Ichor', text: 'Whenever one of these is killed (or takes at least 3 Wounds during an Attack), every Hero adjacent to it takes D6 Hits that do 2 Wounds each.', stats: { xp: 5 } },
      { name: 'Unleashed', text: "Gains +X Combat, where X is the difference between its Initiative and the Target's Initiative (minimum +1)." },
      { name: 'Savage Ferocity', text: 'All successful Melee To Hit rolls count as 2 Combat Hits each. To Hit rolls of 6+ count as 3 Combat Hits instead. Any ability triggered by a To Hit roll counts for all Combat Hits from that roll.', stats: { initiative: 2 } },
      { name: 'Unstoppable', text: "Moves through other models and ignores the first 3 Wounds it would take during each Hero's Attack." },
    ],
  },
};

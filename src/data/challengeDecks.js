import { TAKOBAKE_EPIC, TAKOBAKE_THREATS } from './enemies/fortressThreats.js';
import { TAKOBAKE_TRAITS } from './enemies/fortressCards.js';
// Challenge Packs, read off Bryan's scans. Their cards belong to their own Mission and are never mixed
// into the normal decks: nothing here is imported by the world decks. While the
// Mission is on, utils/challenge.js draws from these plus a few normal cards.
const swarm = 'Swarm - These Enemies move through other models.';
const armored = 'Pack Hunters - While there are any Sand Crabs on the board, all Slashers have Armor 5+.';
const nest = 'Void Nest - Whenever a Void Hive rolls to spawn a Void Swarm, it makes an additional roll, spawning a Void Spider on a D6 roll of 5+. Caustic Bile - Void Spiders may make Melee Attacks up to 2 spaces away.';
const ground = 'Bursting From the Ground - Always Attacks from Ambush.';
const threat = (name, level, enemies, rules, copies = 1) => ({ copies, id: `cp2_${name}_${level}`.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name, level, world: 'Mines', rules, enemies: enemies.map(([quantity, enemy]) => ({ name: enemy, quantity })) });
const encounter = (id, name, flavor, rules) => ({ id: 'cp2_' + id, name, tags: ['Encounter', 'Challenge'], flavor, rules });
const p = (plain) => ({ plain });

const cp1 = (name, level, ...rest) => { const t = threat(name, level, ...rest); return { ...t, id: t.id.replace('cp2_', 'cp1_') }; };
const hellNest = 'Hell Nest - Any time the Rats Nest would spawn 3 or more Scourge Rats, it spawns 1 new Hell Vermin instead.';
const bodies = 'Possessing Bodies - At the end of every turn, roll 2 dice for each Spectral Horde in play. For each roll of 5+, add 1 new Hungry Dead to an empty space adjacent to it.';

/** From the Depths of Darkness card supplement. It has the Challenge skull and no setting symbol, so every Challenge Mission shuffles it in, and nothing else does. */
export const SHARED_CHALLENGE_DARKNESS = [
  { id: 'cp_darkness_released', name: 'Darkness Released', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: 'While the Darkness is in the middle Stage of the Depth Track or higher, all Non-Epic Threats are one Threat Level higher than normal.' },
];
export const CHALLENGES = {
  hell_bound: {
    // Scanned 29 December 2026: 5 Threats for each level and 5 Darkness cards.
    pack: 'Challenge Pack 1', name: 'Challenge', ownThreats: 3, ownDarkness: 5,
    boss: 'Heretic Preacher', traitForAll: true,
    threats: [
      cp1('Hell Swarm', 'low', [['D3', 'Hell Vermin'], ['Peril Die', 'HellBats']], '', 2),
      cp1('Hell Swarm', 'medium', [['3', 'Hell Vermin'], ['6', 'HellBats']], '', 2),
      cp1('Hell Swarm', 'high', [['3', 'Hell Vermin'], ['6', 'HellBats']], 'From Hell - These Enemies have +3 Health each.', 2),
      cp1('Broken Pact', 'low', [['D3+1', 'Hellfire Succubi'], ['Peril Die', 'HellBats']], ''),
      cp1('Broken Pact', 'medium', [['Peril Die', 'Hellfire Succubi'], ['6', 'HellBats']], ''),
      cp1('Broken Pact', 'high', [['6', 'Hellfire Succubi'], ['6', 'HellBats']], 'Dark Bargain - At the start of each turn, every Hero takes D3 Corruption Hits and may Recover a Grit on the D6 roll of 5+.'),
      cp1('Tide of Vermin', 'low', [['1', 'Hell Vermin'], ['Peril Die', 'Scourge Rats'], ['1', 'Rats Nest']], hellNest),
      cp1('Tide of Vermin', 'medium', [['D3', 'Hell Vermin'], ['6', 'Scourge Rats'], ['1', 'Rats Nest']], hellNest),
      cp1('Tide of Vermin', 'high', [['3', 'Hell Vermin'], ['2 Peril Die', 'Scourge Rats'], ['1', 'Rats Nest']], hellNest),
      // Comes up once the app has a Spectral Horde sheet. Until then the draw skips it.
      cp1('Legions of the Damned', 'low', [['1', 'Spectral Horde'], ['Peril Die', 'Hungry Dead']], bodies),
      cp1('Legions of the Damned', 'medium', [['D3', 'Spectral Horde'], ['2 Peril Die', 'Hungry Dead']], bodies),
      cp1('Legions of the Damned', 'high', [['3', 'Spectral Horde'], ['Peril Die+6', 'Hungry Dead']], bodies),
    ],
    epic: [{ ...cp1('Heretic Preacher and 1 Threat Card', 'epic', [['1', 'Heretic Preacher']], ''), extras: [{ heroes: 'all', name: 'Threat Card', quantity: '1' }] }],
    darkness: [
      { id: 'cp1_soul_crush', name: 'Soul Crush', copies: 2, tags: ['Darkness', 'Challenge'], effect: 'Each Hero takes a number of Hits equal to the current position of the Darkness marker on the Depth Track, that do Damage equal to your Hero Level.' },
      // Scanned 1 January 2027. The fifth card of this pack.
      { id: 'cp1_unholy_malediction', name: 'Unholy Malediction', tags: ['Darkness', 'Insanity', 'Challenge'], effect: 'Every Hero must immediately roll once on the Madness table. At the end of the Adventure, each Hero may use 1 Grit to remove this Madness.',
        rules: ['Each Hero must roll once on the Madness Chart.', p('At the end of the Adventure, each Hero may use 1 Grit to remove this Madness.')] },
      { id: 'cp1_in_the_grip_of_darkness', name: 'In the Grip of Darkness', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: "When drawn, each Hero must Exhaust D3 Items they have with a 'Once per...' ability. While in play, Exhausted Items may not be Readied." },
      { id: 'cp1_piercing_the_veil', name: 'Piercing the Veil', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: "Heroes may not make Armor rolls. Each time a Hero is KO'd, all Heroes are -2 Sanity until the end of the Adventure (to a minimum of 1)." },
    ],
    encounters: [],
    traits: [{ name: 'Bound by Darkness', text: 'Tainted Blood - For each Wound a Hero does to this Enemy (after Defense, Armor, etc.), that Hero takes 1 basic Hit back. Those Hits are +1 Damage if this Enemy has any Elite abilities, and an extra +2 Damage if it is Brutal.', stats: { initiative: 2, combat: 1, shots: 1, keywords: ['Unholy'], xp: 5 } }],
  },
  takobake_assault: {
    // Scanned 29 December 2026: 15 Threats, the Epic, 3 Darkness cards and 5 Traits.
    pack: 'Challenge Pack 3', name: 'Challenge', ownThreats: 3, ownDarkness: 7, boss: 'Takobake Blade Master', traitFor: 'Takobake', traitNote: 'Army of the Takobake',
    threats: TAKOBAKE_THREATS, epic: TAKOBAKE_EPIC,
    darkness: [
      { id: 'cp3_terrifying_assault', name: 'Terrifying Assault', tags: ['Darkness', 'Challenge'], remainsInPlay: true, effect: 'All Horror Hits do 1 extra Sanity Damage each. All Large Size or bigger Enemies gain an additional Fear (2).' },
      { id: 'cp3_volley_of_gunfire', name: 'Volley of Gunfire', copies: 2, tags: ['Darkness', 'Challenge'], effect: 'Roll a 6 dice Ranged Attack against each Hero, hitting on rolls of 4+. These Hits do 3 Damage each (or 6 Damage on each To Hit roll of 6+).',
        rules: [p('Roll 6 dice against each Hero. Every 4+ is a Hit.'), { action: 'For each 4 or 5', text: 'Take 1 Hit that does 3 Damage.' }, { action: 'For each 6', text: 'Take 1 Hit that does 6 Damage.' }] },
    ],
    encounters: [], traits: TAKOBAKE_TRAITS,
  },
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

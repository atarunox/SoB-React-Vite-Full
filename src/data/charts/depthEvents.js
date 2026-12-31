// Depth Event charts from Bryan's scans. Doubles on the Hold Back the Darkness roll
// cause the event with that number instead of moving the Darkness.
import { VILLAGE_DEPTH_EVENTS } from '../townLocations/FeudalVillage/expanded.js';
import { VOID_STORM } from '../missions.js';
import { playsAs } from '../worldCards.js';
import { deckWorlds } from '../../utils/themes.js';
const RECOVER = "KO'd Heroes may immediately Recover, rolling for their Injury/Madness and Healing 2D6 Wounds/Sanity (any mix) as normal for Recovering.";
const same = [
  { name: 'Ambush Attack!', flavor: 'There are fiendish creatures and demons in the dark places of the world!', effect: 'Ambush Attack! Draw a Threat card.' },
  { name: 'Dark Dread', flavor: 'Things are looking more and more bleak by the moment!', effect: 'Draw a Growing Dread card.' },
  { name: 'Creeping Darkness', flavor: 'The Darkness is always searching for a way out.', effect: 'Move the Darkness 2 steps forward on the Depth Track.' },
];
const RESOLVE = { name: 'Stubborn Resolve', flavor: "This place is horrible and unforgiving, but you're not about to give up without a fight!", rules: ['Each Hero may heal D6 Health/Sanity (any mix) or recover 1 Grit.', { plain: RECOVER }], effect: 'Each Hero may immediately Heal D6 Wounds/Sanity (any mix) or Recover 1 Grit. ' + RECOVER };
const number = (list) => list.map((e, i) => ({ roll: i + 1, ...e }));
export const DEPTH_EVENTS = {
  'Forbidden Fortress': number([...same,
    { name: 'Splintered Collapse', flavor: 'The broken ceiling of the fortress gives way above you.', effect: 'Each Hero in the Fortress immediately takes 3 Hits that do 2 Damage each.', rules: ['Each Hero takes 3 Hits that do 2 Damage each.'] },
    { name: 'Echoing Laughter', flavor: 'Booming laughter echoes through the fortress and chills you to the bone.', effect: 'Each Hero in the Fortress immediately takes 3 Horror Hits that do 2 Sanity Damage each.', rules: ['Each Hero takes 3 Horror Hits that do 2 Sanity Damage each.'] },
    RESOLVE,
  ]),
  'Belly of the Beast': number([...same,
    { name: 'Bursting Pustules', flavor: 'Pustules on the walls swell up and burst, showering you in burning fluids.', effect: 'Every Hero must roll a D6. On the roll of 1, 2, or 3, gain a Bleeding marker.', rules: [{ plain: 'Every Hero rolls a D6.' }, { action: 'Rolled 1, 2, or 3', text: 'Gain 1 Bleeding marker.' }] },
    { name: 'Raining Mucus', flavor: 'The hot, wet air turns into a rain of sticky, itching mucus.', effect: 'Weather. While in the Belly of the Beast, a Hero takes 1 automatic Horror Hit at the start of each turn (stacks if rolled multiple times).',
      rules: [{ plain: 'Stays in play: while in the Belly of the Beast, a Hero takes 1 automatic Horror Hit at the start of each turn. It stacks.' }, { action: 'Start of a turn: every Hero in the Belly of the Beast', text: 'Take 1 Horror Hit.' }] },
    { name: 'Fight for Survival', flavor: 'Every step in this living world is a struggle, but you push on.', effect: 'Each Hero may Recover Grit up to their Max. ' + RECOVER, rules: ['Each Hero may recover all Grit.', { plain: RECOVER }] },
  ]),
  Mines: number([...same,
    { name: 'Falling Rubble', flavor: 'The rocky ceiling of the mine shaft is unstable and prone to collapse.', effect: 'Each Hero immediately takes D6 Hits.' },
    { name: 'Terrifying Shriek', flavor: 'A shriek of pain and suffering echoes through the mine, chilling you to the bone.', effect: 'Each Hero immediately takes D6 Horror Hits.' },
    RESOLVE,
  ]),
  'Targa Plateau': number([...same,
    { name: 'Blizzard', flavor: 'The icy chill turns to whipping winds as a blizzard sets in!', effect: 'Weather. While in the Targa Plateau, a Hero takes 1 automatic Hit at the start of each turn.',
      rules: [{ plain: 'Stays in play: while in the Targa Plateau, a Hero takes 1 automatic Hit at the start of each turn.' }, { action: 'Start of a turn: every Hero in the Targa Plateau', text: 'Take 1 Hit.' }] },
    { name: 'Echoes of Death', flavor: 'For a moment, ghostly figures of a long-dead race can be seen. One of them stops... and looks back at you.', effect: 'One Random Hero immediately takes 2D6 Horror Hits.' },
    { name: 'Treasures of the Past', flavor: 'Though the ancient city has long been abandoned, valuable items can still be found.', effect: 'Each Hero may immediately draw a Loot card. ' + RECOVER,
      rules: ['Each Hero may draw a Loot card.', { plain: RECOVER }] },
  ]),
  'Caverns of Cynder': number([...same,
    { name: 'Fires of Cynder', flavor: 'The corrupting flames of Cynder erupt all around, burning the Heroes!', effect: 'Each Hero in Cynder takes D3 Burning Markers and 1 Corruption Point, ignoring Willpower.',
      rules: ['Each Hero gains D3 Burning markers.', 'Each Hero takes 1 Corruption Point, ignoring Willpower.'] },
    { name: 'The Burden of Judgement', flavor: 'Shrieks of agony and torment echo through your mind as the dark eye of judgement falls on you, scrutinizing your worthiness.', effect: 'Each Hero in Cynder immediately takes 2 Sanity Damage, ignoring Willpower, for each Corruption Point he has.',
      rules: [{ plain: "Count each Hero's Corruption Points." }, { action: 'For each Corruption Point', text: 'Take 2 Sanity Damage, ignoring Willpower.' }] },
    { name: 'Flicker of Hope', flavor: 'A flicker of hope can be seen through the flashing flames... you must press on!', effect: 'Each Hero may immediately remove any Burning Markers they have as well as to either Heal 2D6 Wounds/Sanity (any mix) or remove D6 Corruption Points. ' + RECOVER,
      rules: [{ plain: 'Each Hero may remove any Burning markers, then pick one of these.' }, { action: 'Heal', text: 'Heal 2D6 Health/Sanity (any mix).' }, { action: 'Lose Corruption', text: 'Remove D6 Corruption Points.' }, { plain: RECOVER }] },
  ]),
  'The Canyons': number([...same,
    { name: 'Rockslide', flavor: 'The Canyon cliffs are unstable and prone to rockslides.', effect: 'Each Hero immediately takes D3 Hits that do 3 Damage each.' },
    { name: 'A Feeling of Being Watched', flavor: "You can't shake the feeling that you are being watched from the cliff sides.", effect: 'The next Attack in the Canyons is automatically an Ambush. If that is already the case, instead Ambush Attack! Draw a Threat card.',
      rules: [{ plain: 'The next Attack in the Canyons is automatically an Ambush.' }, { action: 'That was already the case', text: 'Ambush Attack! Draw a Threat card.' }] },
    RESOLVE,
  ]),
  'Blasted Wastes': number([...same,
    { name: 'Twin Suns', flavor: 'The twin suns of the Blasted Wastes move at a brisk pace, and can be unforgiving.', effect: 'Advance the Sun Track one position.' },
    { name: 'Magnetic Arcing', flavor: 'Magnetic pulses disrupt and arc off of electrical equipment.', effect: 'Every Hero immediately takes 2 Hits for every Tech Item or Tech Token they carry.',
      rules: [{ plain: 'Count the Tech Items and Tech Tokens each Hero carries.' }, { action: 'For each Tech Item or Tech Token', text: 'Take 2 Hits.' }] },
    { name: 'Weather the Storm', flavor: 'All things must pass, even in the hostile and barren wastelands of this alien prison world.', effect: 'Discard any Weather or Storm currently in play. Every Hero may Recover 1 Grit. ' + RECOVER,
      rules: [{ plain: 'Discard any Weather or Storm currently in play.' }, 'Every Hero recovers 1 Grit.', { plain: RECOVER }] },
  ]),
  'Derelict Ship': number([...same,
    { name: 'Hull Breach', flavor: 'Explosions rock the ship as a Hull Breach tears open nearby!',
      effect: "Space. Select a Random Hero's Map Tile, and a Random Exit on that Map Tile (either an open Door or an End Cap) to find the location of the Hull Breach (Re-roll a new Hero if no valid exits on the Map Tile). Roll a D6 to determine the Size of the Breach. Every Hero is immediately pulled a number of spaces equal to the Size along the shortest path toward it (starting with the Hero closest to the Breach). Every Hero also takes a number of Hits equal to the Size of the Breach. Any Hero moved into one of the two spaces of the open Door/End Cap is pulled through, taking 2D6 Wounds, ignoring Defense, before clawing their way back inside the ship. The Breach is then sealed by a forcefield.",
      rules: [{ plain: "Select a Random Hero's Map Tile and a Random Exit on it (an open Door or an End Cap). Pick a new Hero if there is no valid exit." }, { plain: 'Roll a D6 for the Size of the Breach. Pull every Hero that many spaces along the shortest path toward it, starting with the closest Hero.' }, { action: 'Every Hero: once for each point of Size', text: 'Take 1 Hit.' }, { action: 'Moved into one of the two spaces of the open Door or End Cap', text: 'Take 2D6 Wounds, ignoring Defense.' }, { plain: 'The Breach is then sealed by a forcefield.' }] },
    { name: 'Echoes of Death', flavor: 'A wave of pure terror washes over you, flickering flashes of nightmares in your mind!', effect: 'Each Hero takes D6 Horror Hits. If the total Sanity Damage taken is equal to or greater than the number of Heroes in the Posse, also add a Growing Dread card to the stack.',
      rules: ['Each Hero takes D6 Horror Hits.', { action: 'Total Sanity Damage was at least the number of Heroes', text: 'Draw a Growing Dread card.' }] },
    { name: 'Hope for the Future', flavor: "Seeing how far technology has advanced gives you hope for humanity's future.", effect: 'Each Hero may immediately Heal 2D6 Wounds/Sanity (any mix) or cancel a Darkness or Growing Dread card on the D6 roll of 4+. ' + RECOVER,
      rules: [{ action: 'Heal', text: 'Heal 2D6 Health/Sanity (any mix).' }, { plain: 'Or: a Hero rolls a D6 instead. On 4+, cancel a Darkness or Growing Dread card.' }, { plain: RECOVER }] },
  ]),
  Jargono: number([...same,
    { name: 'Volley of Arrows', flavor: 'A volley of serpentman arrows rains down from the treetops above!', effect: 'Each Hero in Jargono takes 3 Hits. Any Hero that takes 1 or more Wounds also gains a Poison marker.',
      rules: ['Each Hero takes 3 Hits.', { action: 'Took 1 or more Wounds from this', text: 'Gain 1 Poison marker.' }] },
    { name: 'Tribal Drums', flavor: 'In the distance you hear the war drums of a savage tribe, louder with every step you take.', effect: 'Each Hero in Jargono must discard 1 Grit or take D6 Sanity Damage with no Willpower saves.',
      rules: [{ action: 'Discard Grit', text: 'Lose 1 Grit.' }, { action: 'Or keep it', text: 'Take D6 Sanity Damage, ignoring Willpower.' }] },
    { name: 'Fountain of Life', flavor: 'A wellspring bubbles up here, rejuvenating all that touches its waters!', effect: 'Each Hero may immediately Heal 2D6 Wounds/Sanity (any mix) and remove any Poison markers on them. ' + RECOVER,
      rules: ['Each Hero may heal 2D6 Health/Sanity (any mix).', { plain: 'Each Hero may also remove any Poison markers.' }, { plain: RECOVER }] },
  ]),
  // The Ancient Gate Mission uses this one in every World.
  'Void Storm': VOID_STORM,
  'Feudal Village': VILLAGE_DEPTH_EVENTS.map(({ text, ...e }) => ({ ...e, effect: text, ...(e.roll === 6 && { rules: ['Each Hero may heal D6 Health/Sanity (any mix) or recover 1 Grit.', { plain: RECOVER }] }) })),
  Town: number([
    { name: 'Rooftop Ambush!', flavor: 'Bandits! On the roof!', effect: 'Immediately add D3 Bandits to the board, each on a Random Building\'s Rooftop. They use Bandit Rifles instead of Bandit Pistols (as in the Shootout in the Streets Mission). For any of these Bandits that cannot be placed, move the Darkness forward 1 space on the Depth Track instead.' },
    { name: 'Building Fire!', flavor: 'One of the buildings in Town has caught fire!', effect: 'Roll a Random Building and place a marker on it to show it is burning. Any model that ends their Move in a space of that Building (unless on the Rooftop) takes D6 Wounds, ignoring Defense.',
      rules: [{ plain: 'Roll a Random Building and place a marker on it to show it is burning.' }, { action: 'Ended their Move in that Building (not on the Rooftop)', text: 'Take D6 Wounds, ignoring Defense.' }] },
    { name: 'Creeping Darkness', flavor: 'The Darkness is always searching for a way in.', effect: 'Move the Darkness 2 steps forward on the Depth Track.' },
    { name: 'Blinding Sun', flavor: 'The burning sun beats down from above, glaring in your eyes and making you squint.', effect: 'Until the end of the Turn, all Heroes are -1 on their To Hit Rolls (6+ still counts as a Critical Hit).' },
    { name: 'Screaming in the Distance', flavor: 'A scream of pain and suffering echoes in the distance, chilling you to the bone.', effect: 'Each Hero immediately takes D6 Horror Hits.' },
    { name: 'A Line is Drawn', flavor: "Somebody's got to save this Town and you're not about to give up now!", rules: ['Each Hero may heal D6 Health/Sanity (any mix) or recover 1 Grit.', { plain: RECOVER }], effect: 'Each Hero may immediately Heal D6 Wounds/Sanity (any mix) or Recover 1 Grit. ' + RECOVER },
  ]),
};
/** The chart for a World, or null while it has not been scanned. */
// The Haunted and Island Castles, Fire Caves and the like borrow another World's chart.
// The Valley of the Serpent Kings uses the Jargono chart only when the DM joined the two.
export const depthChart = (at) => { const world = deckWorlds(playsAs(at)).find((w) => DEPTH_EVENTS[w]) || playsAs(at); return DEPTH_EVENTS[/^(?:Swamps of )?Jargono$/.test(world) ? 'Jargono' : !world || world === 'City of the Ancients' ? 'Mines' : world] || null; };

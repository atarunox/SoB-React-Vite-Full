// Depth Event charts from Bryan's scans. Doubles on the Hold Back the Darkness roll
// cause the event with that number instead of moving the Darkness.
const RECOVER = "KO'd Heroes may immediately Recover, rolling for their Injury/Madness and Healing 2D6 Wounds/Sanity (any mix) as normal for Recovering.";
const same = [
  { name: 'Ambush Attack!', flavor: 'There are fiendish creatures and demons in the dark places of the world!', effect: 'Ambush Attack! Draw a Threat card.' },
  { name: 'Dark Dread', flavor: 'Things are looking more and more bleak by the moment!', effect: 'Draw a Growing Dread card.' },
  { name: 'Creeping Darkness', flavor: 'The Darkness is always searching for a way out.', effect: 'Move the Darkness 2 steps forward on the Depth Track.' },
];
const RESOLVE = { name: 'Stubborn Resolve', flavor: "This place is horrible and unforgiving, but you're not about to give up without a fight!", rules: ['Each Hero may heal D6 Health/Sanity (any mix) or recover 1 Grit.', { plain: RECOVER }], effect: 'Each Hero may immediately Heal D6 Wounds/Sanity (any mix) or Recover 1 Grit. ' + RECOVER };
const number = (list) => list.map((e, i) => ({ roll: i + 1, ...e }));
export const DEPTH_EVENTS = {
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
export const depthChart = (world) => DEPTH_EVENTS[!world || world === 'City of the Ancients' ? 'Mines' : world] || null;

// The Henchman Exploration Chart, from Bryan's scan. Text is shortened.
//   rules follow the wording CardActions carries out.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });
const near = (text) => [act('Heroes next to him', text)];

export const HENCHMAN_CHART = [
  { from: 2, to: 2, name: 'Sorry... I had no choice!', cancels: false, rules: ['Ambush Attack! Draw a Threat card.', p('He betrays you and runs off. Remove him.')] },
  { from: 3, to: 5, name: 'Gruesome Fate', cancels: false, fate: true, text: 'He is killed horribly. Roll for his Gruesome Fate.' },
  { from: 6, to: 6, name: "We're all going to die!", cancels: true, fate: 'maybe', text: 'He takes D6 Sanity Damage, ignoring Willpower. If that kills him, roll for his Gruesome Fate.' },
  { from: 7, to: 7, name: 'How much further?', cancels: true, fate: 'maybe', text: 'He takes D6 Wounds, ignoring Defense. If that kills him, roll for his Gruesome Fate.' },
  { from: 8, to: 11, name: 'All Clear!', cancels: true },
  { from: 12, to: 12, name: 'Boss... I think I found something!', cancels: true, rules: ['Each Hero draws a Loot card.'] },
];
export const checkItOut = (roll) => HENCHMAN_CHART.find((r) => roll >= r.from && roll <= r.to) || null;

export const GRUESOME_FATES = {
  11: { name: 'Soul Sucked Out', rules: ['Each Hero takes D6 Horror Hits.'] },
  12: { name: 'Outlaw Booby Trap', rules: [p('Replace him with a Dynamite Token that blows up in his space.')] },
  13: { name: 'Outlaw Shotgun Trap', rules: near('Take D3 Wounds, ignoring Defense.') },
  14: { name: 'Outlaw Spike Trap', rules: [p('Roll a D6 for the next group of Enemies that attacks. On 1, 2 or 3 they Ambush.')] },
  15: { name: 'Crushed by a Boulder', rules: ['Each Hero takes 2 Horror Hits.'] },
  16: { name: 'Crumbling Ground', rules: [p('Put a marker in his space: it is now an impassable pit that does not block Line of Sight. For a Basic Henchman, choose a space next to the Hero who used him.')] },
  21: { name: 'Ripped Apart From Within', rules: ['Ambush Attack! D3+1 Tentacles.'] },
  22: { name: 'Pulled into the Shadows', rules: [act('Heroes not on the same Map Tile as the Lantern', 'Take 4 Horror Hits.')] },
  23: { name: 'Stolen by the Flesh Stalker', rules: ['Move the Darkness 1 space forward.'] },
  24: { name: 'Fountain of Blood', rules: ['Each Hero takes 2 Sanity Damage, ignoring Willpower.'] },
  25: { name: 'Ripped Apart by Void Hounds', rules: [p('Every Hero rolls a D6.'), act('Rolled 1 or 2', 'Lose 1 Grit.')] },
  26: { name: 'Instantly Aged', rules: [act('Heroes on his Map Tile', 'Take 2 Horror Hits.')] },
  31: { name: 'Flesh Melted Off', rules: [p('All Heroes are -2 Move during their next Activation.')] },
  32: { name: 'Dissolved by Acidic Spores', rules: ['Each Hero takes 2 Horror Hits.'] },
  33: { name: 'Liquified Bones', rules: ['Each Hero: Luck 5+. If failed, take D3 Wounds, ignoring Defense.'] },
  34: { name: 'Tempted by a Succubus', rules: ['Move the Darkness 1 space forward.'] },
  35: { name: 'Frozen Solid', rules: [p('The next Hold Back the Darkness roll is -2.')] },
  36: { name: 'Devoured by a Child of Sarrow', rules: [p('Every Hero must drink a Whiskey Token if they have one.')] },
  41: { name: 'HellBat Larvae', rules: ['Ambush Attack! Peril Die HellBats.', p('No HellBats? Roll again.')] },
  42: { name: 'False Alarm', rules: [p('He is not killed! Leave him in place. If he is at 0, he goes back to 1 Health/Sanity.')] },
  43: { name: 'Transformation', rules: [p("Add an extra Low Threat to the Heroes' next Fight.")] },
  44: { name: 'The Dark Whispers', rules: ['Draw a Growing Dread card.'] },
  45: { name: 'Possessed by Madness', rules: [p('Shuffle every discard pile back into its deck.')] },
  46: { name: 'Duel with Death', rules: [p('Every Hero rolls a D6.'), act('Rolled 1, 2 or 3', 'Lose 1 Grit.')] },
  51: { name: 'Slicing Blades', rules: near('Take 2 Hits.') },
  52: { name: 'Bursting Boils', rules: near('Take 2 Horror Hits.') },
  53: { name: 'The Itching', rules: near('Take 1 Corruption Hit.') },
  54: { name: 'Turned to a Pile of Ash', rules: near('Take 2 Wounds, ignoring Defense.') },
  55: { name: 'Stolen by Night Terror', rules: ['Move the Darkness 1 space forward.'] },
  56: { name: 'Void Pit', rules: [p('Put a marker in his space.'), act('A Hero ended their move on that Map Tile', 'Take D3 Horror Hits.')] },
  61: { name: 'Void Spider Eruption', rules: ['Ambush Attack! 6 Void Spiders.', p('No Void Spiders? Roll again.')] },
  62: { name: 'Possessed by Demon', rules: ['Random Hero takes D3 Corruption Hits.'] },
  63: { name: 'Mind Worm Infestation', rules: ['Each Hero: Spirit 5+. If failed, take 3 Hits and 3 Horror Hits.'] },
  64: { name: 'Dark Stone Fever', rules: ['Random Hero loses D3 Dark Stone.'] },
  65: { name: 'Exposed as a Mimic Beast', rules: ['Random Hero takes D6 Wounds, ignoring Defense.'] },
  66: { name: "Voice of Beli'al", rules: ['Draw D3 Growing Dread cards.'] },
};

/** The Ashigaru Exploration Chart, scanned 29 December 2026: the same 2D6 results, and these other fates. */
const ASHIGARU = {
  12: { name: 'Ninja Booby Trap', rules: [p('Replace him with a Bomb Token that blows up in his space.')] },
  13: { name: 'Elemental Fire Trap' }, 14: { name: 'Ninja Spike Trap' }, 15: { name: 'Crushed by a Stone Block' },
  21: { rules: ['Ambush Attack! D3+1 Acidic Tentacles.'] },
  25: { name: 'Ripped Apart by Temple Dogs' }, 34: { name: 'Tempted by a Nure-Onna' },
  36: { name: 'Devoured by a Child of Sorrow', rules: [p('Every Hero must drink a Sake Token if they have one.')] },
  41: { name: 'Acid Blob Belly', rules: ['Ambush Attack! 1 Acid Blobs.', p('No Acid Blob? Roll again.')] },
  46: { name: 'One More Head for the Red Ronin' },
  61: { name: 'Spectral Eruption', rules: ['Ambush Attack! 1 Spectral Horde.', p('No Spectral Horde? Roll again.')] },
};
export const fatesFor = (ashigaru) => (ashigaru ? Object.fromEntries(Object.entries(GRUESOME_FATES).map(([k, f]) => [k, { ...f, ...ASHIGARU[k] }])) : GRUESOME_FATES);

export const ALLIES = [{ name: 'Armored Ashigaru', kind: 'Advanced Ally · Feudal · Soldier', cost: '$150 per Adventure',
  stats: 'Initiative 2 · Move 4 · Combat 2 · Range 5+ · Melee 4+ · Health 8 · Defense 4+ · Sanity 5 · Willpower 4+ · Corruption Resistance 2',
  rules: [['Spear (2 hands)', 'Combat Hits may go to Enemies up to 2 spaces away, with +1 Damage against models that are not adjacent.'], ['Armored Conscript', 'Armor 5+.'], ['Skills and Items', 'Value of 1 in every Skill. Carries and uses up to 1 Weight of Items.'],
    ['Check it Out!', 'Once per turn one Ashigaru may try to cancel a Depth Event, or a Growing Dread or Darkness card as it is played. They roll on their own Ashigaru Exploration Chart.']] }];

// Two small Enemy decks read off Bryan's scans of 1 January 2027: the Hideous Mutations of the Scafford Gang, and the Dark Sermons of the Heretic Preacher.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });
const TOUGH = 'Tough - Immune to Critical Hits.';
// He no longer shoots: he moves and targets like a normal Melee Enemy.
const MELEE = { loses: ['Shootout', 'Scafford Pistols', 'Firefight'] };

/** Each card changes one model. It is tracked as its own group in the Fight. */
export const HIDEOUS_MUTATIONS = [
  { name: 'Phase Jitter', text: `Phased Echoes - Can only be Hit on To Hit rolls of 6+.\n${TOUGH}`, stats: { keywords: ['Void'], xp: 10 } },
  { name: "Stench of Kar'coza", text: 'Ancient Stench - Every Hero on the same Map Tile takes D6 Hits at the start of their Activation, and is -1 on all of their To Hit rolls (rolls of 6+ still count as Critical Hits).', stats: { xp: 20 } },
  { name: 'Void Blast', text: 'Void Blast - At the end of this Enemy\'s Move, place a Sanity marker on it and roll a D6. On the roll of 4+, remove them all. Its target takes D6 Hits that do 2 Damage each for every marker removed.', stats: { keywords: ['Void'], xp: 15 } },
  { name: 'Writhing Mass', text: 'Whipping Tentacles - At the end of its Move, every Hero within 3 spaces takes 3 automatic Hits that do 2 Damage each.', stats: { xp: 15 }, ...MELEE },
  { name: 'Hulking Beast', text: 'Mindless Rage - Changes targets each turn.', stats: { double: 'all', combat: 3, meleeDamage: 3, set: { size: 'Large', xp: [10, 5] } }, ...MELEE },
  { name: 'Void Beacon', text: 'Void Beacon - While this Enemy is alive, roll a D6 at the end of each turn. On the roll of 1, 2, or 3, draw a Darkness card.', stats: { keywords: ['Darkness', 'Void'], xp: 10 } },
  { name: 'Necro Flesh', text: 'Necro Flesh - Any Hero starting their Activation adjacent takes 3 Hits and 3 Horror Hits.', stats: { defense: 1, xp: 15 } },
  { name: 'Raging Regeneration', text: 'Regeneration (2) - Heals 2 Wounds at the start of each turn.\nRegrowth - When killed (unless by an Explosive), roll a D6. On the roll of 1, 2, 3, or 4, it stands back up with that much Health left. XP is awarded each time it is killed.' },
];
/** The same cards for "Ol One Eye", who draws one at the start of each turn and keeps it until the end of that turn. */
export const MUTATION_DRAWS = HIDEOUS_MUTATIONS.map((c) => {
  const s = c.stats || {}, line = [s.double && 'Double Health', s.combat && `+${s.combat} Combat`, s.meleeDamage && `+${s.meleeDamage} Damage`, s.defense && `+${s.defense} Defense`, c.loses && 'Loses his Ranged Attack and Shootout'].filter(Boolean).join(', ');
  return { id: 'mutation_' + c.name.toLowerCase().replace(/[^a-z]+/g, '_'), name: c.name, text: [c.text, line && line + '.'].filter(Boolean).join('\n') };
});

const sermon = (id, name, cost, rules) => ({ id: 'sermon_' + id, name, cost, rules });
export const DARK_SERMONS = [
  sermon('emissary_of_darkness', 'Emissary of Darkness', 2, [p("Until the end of the turn, the Spellcaster's To Hit rolls of 6+ ignore Defense. If they already ignore Defense, those Hits do +D6 Damage instead.")]),
  sermon('unholy_scripture', 'Unholy Scripture', 1, ['Each Hero takes D6 Horror Hits that do 2 Sanity Damage each.']),
  sermon('the_devils_legion', "The Devil's Legion", 2, [p("All Enemies Heal 3 Wounds. They are also +2 Combat and Tough (Immune to Critical Hits) until the start of the Spellcaster's next Activation.")]),
  sermon('corrupting_voice', 'Corrupting Voice', 3, [act("Heroes on the Spellcaster's Map Tile", 'Take D3 Corruption Hits.'), act('Or if adjacent to the Spellcaster', 'Take D6 Corruption Hits.'), p('A Hero who takes 1 or more Corruption Points from this may not make any Attacks until the end of their next Activation.')]),
  sermon('burning_chains', 'Burning Chains', 1, ['Each Hero: Strength 6+. If failed, gain D3 Burning markers.', p('A Hero who failed may not move until the end of their next Activation.')]),
  sermon('wreathed_in_flame', 'Wreathed in Flame', 1, [p('The Spellcaster Heals D6 Wounds (or 2D6 if Brutal) and is Armor 4+ until the start of its next Activation.')]),
];
/** How much Unholy Faith he has each turn: "Unholy Faith: 3", or the 4 of Dark Prophet. */
export const unholyFaith = (text) => Math.max(0, ...[...String(text).matchAll(/Unholy Faith(?: value of|:)? (\d+)/gi)].map((m) => Number(m[1])));

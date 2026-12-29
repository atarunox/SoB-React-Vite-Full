// Heroic Effort cards, from the "Heroic Defenders Card Supplement" (scanned 28 December 2026).
// An optional mode for small or struggling Posses. rules: what the DM can apply, in the wording CardActions carries out.
const p = (plain) => ({ plain });
const act = (action, text) => ({ action, text });
const card = (id, name, when, text, rules, rest = {}) => ({ id, name, when, text, rules, copies: 1, ...rest });
export const HEROIC_EFFORTS = [
  card('inspiration', 'Inspiration', 'During your Activation', 'Make an additional Attack. This may be the same or a different form of Attack.', [], { copies: 2 }),
  card('coordinated_attack', 'Coordinated Attack', 'Any time', 'Choose one other Hero. Both you and the chosen Hero may each add +D6 Damage to one Hit during your next Activation. If only a single Hero, instead add +D6 Damage to each of your Hits during your next Attack.', [], { copies: 2 }),
  card('rally', 'Rally', 'Any time', 'Heal 2D6 Wounds/Sanity (any mix).', [act('The Hero who played it', 'Heal 2D6 Health/Sanity (any mix).')], { copies: 2 }),
  card('just_cause', 'Just Cause', 'Any time', 'You gain Armor 5+ and Spirit Armor 5+ until the end of the next Fight (or the current one).', [], { gives: { Armor: '5+', 'Spirit Armor': '5+' } }),
  card('hero_of_the_hour', 'Hero of the Hour', 'Any time', 'Cancel a Depth Event, Darkness, or Growing Dread card as it is played/drawn. Then roll a D6 for each Darkness card that Remains in Play and Growing Dread in the stack. Cancel that card on the roll of 3+.', []),
  card('shrug_it_off', 'Shrug it Off', 'Any time', 'Prevent all Wounds/Sanity Damage you are about to take.', []),
  card('stand_fast', 'Stand Fast', 'Any time', 'Choose one: Every Hero may Recover a Grit, or you may Recover Grit up to your Max Grit.', [act('Either: every Hero', 'Recover 1 Grit.'), act('Or: the Hero who played it', 'Recover all Grit.')]),
  card('wont_stay_down', "Won't Stay Down", "Start of a Turn, if you are KO'd", 'You may stand back up, Healing 2D6 (any mix) as normal, and do not need to roll for an Injury/Madness. (If you are the only Hero on the board, this card may be played as a Revive Token for you instead.)', [], { ko: true }),
  card('back_from_the_brink', 'Back From the Brink', "Any time, or when you would be KO'd", "Remove D6 Corruption and/or discard an Injury/Madness. Or play when you would be KO'd: until the next time the Hold Back the Darkness roll is failed, any time you would be KO'd, you are instead reduced to 1 Wound or 1 Sanity (whichever would have KO'd you; or both).", [act('The Hero who played it', 'Remove D6 Corruption Points.'), p('To discard an Injury or Madness, tap Remove on it under Hero > Conditions.')]),
  card('too_hot_to_handle', 'Too Hot to Handle', 'Start of a Fight', 'Until the end of the Fight, you gain both: At the start of each Turn, gain 1 Dynamite/Bomb Side Bag Token on the D6 roll of 5+. Free Attack (Once per Turn): Throw Dynamite/Bomb.', []),
  card('on_a_roll', 'On a Roll', 'Any time', 'Until the end of the next Fight (or the current one), whenever you use a Grit, you immediately Recover a Grit on the D6 roll of 4+.', []),
  card('watch_yourself', 'Watch Yourself', 'Any time', 'All Heroes gain Cover 4+ until the end of the turn. (Each Hit you would take is prevented on the D6 roll of 4+.)', []),
];
export const heroicCard = (id) => HEROIC_EFFORTS.find((c) => c.id === id) || null;

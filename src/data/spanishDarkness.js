// The Spanish Fort Darkness deck (16 cards) and Growing Dread deck (8), read off Bryan's scans of 30 December 2026.
// Used when the Mission starts in the Spanish Fort. See utils/homeDecks.js.
import { SPANISH } from '../utils/settingNames.js';
const plain = (text) => ({ plain: text });
const act = (action, text) => ({ action, text });
const idOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const card = (name, tags, effect, more = {}) => ({ id: 'spa_' + idOf(name), name, tags: ['Darkness', ...tags], effect, remainsInPlay: false, home: SPANISH, ...more });
const boost = (keywordFilter, effects) => ({ remainsInPlay: true, statModifiers: { keywordFilter, effects } });

export const SPANISH_DARKNESS = [
  // Depths of Darkness card supplement (its Spanish half), scanned 31 December 2026.
  card("Shadow's Grip", [], 'Attach this card to a Random Hero. While attached, you may not Recover or gain Grit or Ability Tokens. Discard when the Darkness crosses into a new Stage of the Depth Track.', { copies: 2, remainsInPlay: true }),
  card('Under Siege', [], 'Whenever the Hold Back the Darkness roll is failed, every Hero takes 3 Hits that do 2 Damage each. Discard when the Hero Party marker crosses into a new Stage of the Depth Track.', { remainsInPlay: true }),
  card('Losing Yourself to Madness', ['Insanity'], 'Every Hero takes Horror Hits equal to the current position of the Darkness on the Depth Track. For every Blood Spatter and Growing Dread space below the Darkness on the Track, also take 1 Corruption Hit.',
    { rules: ['Each Hero takes Horror Hits equal to the current position of the Darkness on the Depth Track.', act('For each Blood Spatter and Growing Dread space below the Darkness', 'Take 1 Corruption Hit.')] }),
  card('Shadows Within', ['Corruption'], 'Every Hero must roll a D6 for each Corruption and Mutation they have. For each roll of 1 or 2, move the Darkness marker forward a space on the Depth Track.',
    { rules: [plain('Every Hero rolls a D6 for each Corruption Point and Mutation they have.'), act('For each 1 or 2 rolled', 'Move the Darkness 1 space forward.')] }),
  card('Fallen Empire', [], 'Roll a D6 for each Team Ability card. Discard it on the D6 roll of 1 or 2. Every Hero that is Keyword Soldier, Tribal, or Otherworld must also discard all Grit and Ability Tokens they have.',
    { rules: [plain('Roll a D6 for each Team Ability card. Discard it on a 1 or 2.'), act('Each Hero with Keyword Soldier, Tribal or Otherworld', 'Lose all Grit.'), plain('They also discard all their Ability Tokens.')] }),
  card('Cursed by the Gods', ['Myth', 'Curse'], 'Attach this card to a Random Hero. While attached, you are -1 Defense. Whenever the Hold Back the Darkness roll is failed, move this card to a different Random Hero.', { remainsInPlay: true }),
  // Juan Delgado promo cards, scanned 1 January 2027.
  card('Uncertain Fate', ['Dread'], 'For every Growing Dread card currently in the stack, each Hero takes 1 Corruption Hit. If there are no Growing Dread cards in the stack, add 3 Growing Dread cards to the stack instead.',
    { rules: ['Each Hero takes 1 Corruption Hit for each Growing Dread card in the stack.', act('There were none in the stack', 'Draw 3 Growing Dread cards.')] }),
  // Cobarri Headhunters Mission Pack, scanned 31 December 2026.
  card('Hidden Cobarri Trap', ['Trap', 'Serpentmen'], 'Every Hero must make a Cunning 6+ test. If failed, take D8 Wounds, ignoring Defense.', { copies: 2, rules: ['Each Hero: Cunning 6+. If failed, take D8 Wounds, ignoring Defense.'] }),
  card('Hissing Hate', ['Boost', 'Serpentmen'], 'All Serpentmen and Beast Enemies are +2 Health and gain Fear (1). A Hero starting their Activation adjacent takes 1 Horror Hit.', boost(['Serpentmen', 'Beast'], { health: 2 })),
  card('Trail of Blood', ['Death'], 'Whenever a Clue is found, draw a Darkness card.', { remainsInPlay: true }),
  card('Wrath and Ruin', [], 'Heroes need to roll 1 higher than normal for their Armor rolls (rolls of 6+ still succeed).', { remainsInPlay: true }),
  card('Wretched Corruption', ['Corruption'], "Every Hero immediately takes 2 Wounds or 2 Sanity Damage (Hero's choice), ignoring Defense/Willpower, for each Corruption Point they currently have (any mix). Any Hero that has no Corruption instead takes 4 Corruption Hits.",
    { copies: 2, rules: [plain('For each Corruption Point you have, choose one:'), act('Wounds', 'Take 2 Wounds, ignoring Defense.'), act('Or Sanity', 'Take 2 Sanity Damage, ignoring Willpower.'), act('A Hero with no Corruption', 'Take 4 Corruption Hits.')] }),
  card('Flickering Light', [], 'Every Hero immediately takes Voices in the Dark (D6 Horror Hits). For each Sanity Damage taken from this, also take 1 Corruption Hit.',
    { copies: 2, flavor: 'When the light goes out, the Darkness gets in.', rules: ['Each Hero takes D6 Horror Hits.', act('For each Sanity Damage taken from this', 'Take 1 Corruption Hit.')] }),
  card('"To War!"', ['Boost'], 'All Enemies are +2 Damage on their Attacks.', { remainsInPlay: true, statModifiers: { effects: { damage: 2 } } }),
  card("The King's Domain", ['Serpentmen'], 'Each Hero must discard 1 Grit (or Ambition) in deference to the Serpent King, or be cursed. If cursed, for the rest of this Adventure, any time you take 1 or more Wounds, you take 1 extra (after Armor, Endurance, etc).',
    { rules: [act('Pay', 'Lose 1 Grit.'), plain('Or discard 1 Ambition. If you do neither you are cursed: for the rest of this Adventure, any time you take 1 or more Wounds, you take 1 extra (after Armor, Endurance, etc).')] }),
  card('Dwelling in Darkness', ['Attack'], 'Roll a D6 for each unexplored Doorway on every Map Tile with at least one Hero on it (no Grit). For each roll of 1 or 2, Ambush Attack! Draw a Threat card.',
    { rules: [plain('Roll a D6 for each unexplored Doorway on every Map Tile with at least one Hero on it (no Grit).'), act('For each 1 or 2 rolled', 'Ambush Attack! Draw a Threat card.')] }),
  card('Enemy Territory', ['Exploration'], 'Whenever a Hero Looks Through a Door, immediately make a Hold Back the Darkness test, outside of the normal Turn Sequence.', { remainsInPlay: true }),
  card('Cold Blooded', ['Boost', 'Serpentmen'], 'All Serpentmen Enemies do +1 Damage on their Attacks and are +2 Health.', boost('Serpentmen', { damage: 1, health: 2 })),
  card('Closing In', ['Danger'], 'Whenever the Hold Back the Darkness roll is failed, place D6 Sanity Damage here (or D3 if only 1 or 2 Heroes). Any time Enemies are placed on the board, move all Sanity Damage from here to the Heroes, divided as they see fit (ignoring Willpower).', { remainsInPlay: true }),
  card('Echoes of the Dead', ['Ghost'], 'Each Hero takes D6 Horror Hits. If a 1 or 2 was rolled, that Hero must also discard a Side Bag Token, stolen by the devious spectres.', { rules: ['Each Hero takes D6 Horror Hits.', plain('If a 1 or 2 was rolled for the number of Hits, that Hero must also discard a Side Bag Token.')] }),
  card('Rising Shadows', ['Attack'], 'Ambush Attack! Peril Die+2 Creeping Shadows (or 2 Peril Dice Creeping Shadows if 5-6 Heroes).',
    { flavor: 'Death hides in the shadows until you are weakest.', rules: [act('1-4 Heroes', 'Ambush Attack! Peril Die+2 Creeping Shadows.'), act('5-6 Heroes', 'Ambush Attack! 2 Peril Dice Creeping Shadows.')] }),
  card('Cursed Voyage', ['Curse'], 'Every Hero must discard 1 Grit or 1 Ambition token. Any Hero that cannot, takes D3 Corruption Hits.', { rules: [act('Pay', 'Lose 1 Grit.'), plain('A Hero may discard 1 Ambition instead.'), act('A Hero that cannot', 'Take D3 Corruption Hits.')] }),
  card('Tribal Assault', ['Boost', 'Tribal', 'Beast'], 'All Tribal and Beast Enemies are +1 Initiative and +1 Combat/Shot.', { remainsInPlay: true }),
  card('Fight for Survival', ['Curse'], 'Each Hero must make a Cunning 6+ test. If successful, gain 20 XP and Recover a Grit. If failed, all Enemies do +1 Damage on their Attacks against you until the end of the Adventure.',
    { rules: ['Each Hero: Cunning 6+. If passed, gain 20 XP. Recover 1 Grit.', { plain: 'If failed, all Enemies do +1 Damage on their Attacks against you until the end of the Adventure.', when: { hero: 'fail' } }] }),
];

const dread = (name, flavorText, effect, more = {}) => ({ id: 'spa_dread_' + idOf(name), name, flavorText, effect, home: SPANISH, ...more });
const SPACE = 'It moved onto a Blood Spatter or Growing Dread space: every Hero';
export const SPANISH_DREAD = [
  dread('Dreaded Knowledge', 'The Darkness rises all around, and no army could hold it back for long.', 'The Darkness moves 1 step forward on the Depth Track. If this moves it onto a Blood Spatter or Growing Dread space, every Hero also takes D6 Sanity Damage, ignoring Willpower.',
    { copies: 2, rules: ['Move the Darkness 1 space forward.', act(SPACE, 'Take D6 Sanity Damage, ignoring Willpower.')] }),
  dread('Darkest Night', 'Shadows reach out across the world and swallow everything they touch.', 'The Darkness moves 1 step forward on the Depth Track. If this moves it onto a Blood Spatter or Growing Dread space, the Heroes must discard a Random Team Ability card or take 3 Corruption Hits each.',
    { rules: ['Move the Darkness 1 space forward.', plain('If this moves it onto a Blood Spatter or Growing Dread space, discard a Random Team Ability card, or:'), act('Every Hero', 'Take 3 Corruption Hits.')] }),
  dread('The Evil Within', "You look at your friends. Did they ever like you? They just want your loot.", 'The Hero with the fewest Artifact cards (and the least Gold, if tied) immediately lashes out, momentarily overcome with jealousy! Every other Hero immediately takes D6 Hits that do 2 Damage each.',
    { rules: [plain('Find the Hero with the fewest Artifact cards (and the least Gold, if tied).'), act('Every other Hero', 'Take D6 Hits that do 2 Damage each.')] }),
  dread('Last Stand', 'This is the final hour. The horrors take shape before your eyes.', 'During the next Fight (or the current one), whenever the Hold Back the Darkness roll is failed, add D3-1 Creeping Shadows to the Fight as an Ambush (or D6-2 if 5 or 6 Heroes).', { remainsInPlay: true }),
  dread("Time's End", 'The ancient calendars said this day would come.', 'For the rest of this Adventure, whenever the Darkness moves forward a space on the Depth Track, every Hero takes 2 Sanity Damage, ignoring Willpower.',
    { remainsInPlay: true, rules: [plain('Stays in play for the rest of this Adventure.'), act('Whenever the Darkness moves forward a space: every Hero', 'Take 2 Sanity Damage, ignoring Willpower.')] }),
  dread('Encroaching Madness', 'Your mind frays at the edges, and the voices call you by name.', 'For the rest of this Adventure, on any turn that the Hold Back the Darkness roll is failed, Heroes may not use abilities on their Starting Upgrade card (any Item and stat changes remain unchanged).', { remainsInPlay: true }),
  dread('The Smell of Hell', 'Decay, burning char, and despair. Your heart begs you to leave.', 'Every Hero takes 1 Hit and 1 Horror Hit for each Map card in all discard piles. For every Blood Spatter and Growing Dread space the Darkness has passed on the Depth Track (not including the space it is on), move the Hero Party marker 1 space forward.',
    { rules: [act('For each Map card in all discard piles: every Hero', 'Take 1 Hit. Take 1 Horror Hit.'), act('For each Blood Spatter or Growing Dread space the Darkness has passed (not the one it is on)', 'Move the Hero Party 1 space forward.')] }),
];

// The Norse Darkness deck (15 cards) and Growing Dread deck (8), read off Bryan's scans of 30 December 2026 (Gates of Valhalla),
// and the 4 Darkness cards of the Greek Champion pack.
// Used when the Mission starts in the Norse Lands. See utils/homeDecks.js.
import { NORSE } from '../utils/settingNames.js';
const plain = (text) => ({ plain: text });
const act = (action, text) => ({ action, text });
const idOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const maker = (prefix, home) => (name, tags, effect, more = {}) => ({ id: prefix + idOf(name), name, tags: ['Darkness', ...tags], effect, remainsInPlay: false, ...(home ? { home } : {}), ...more });
const card = maker('norse_', NORSE);
const boost = (keywordFilter, effects) => ({ remainsInPlay: true, statModifiers: { keywordFilter, effects } });
const stay = { remainsInPlay: true };

// The Greek Champion's cards have no story text, only rules that any deck can use. They speak of Myth and legend, so they are
// shuffled into the Norse deck (full of Myth Enemies) and the Western one (the Greek Champion's own setting).
const greek = (home) => {
  const g = maker('greek_', home);
  return [
    g('Shadow and Myth', ['Boost', 'Myth'], 'All Myth and Demon Enemies are +2 Health and do +1 Damage on their Attacks. All Enemies on the next Threat card drawn gain the Keyword Myth.',
      { copies: 2, ...stay, statModifiers: { keywordFilter: ['Myth', 'Demon'], effects: { health: 2, damage: 1 } } }),
    g('Battles of Legend', [], 'The next Threat card drawn is one Threat Level higher than normal. If currently in a Fight, instead draw a Threat and add it to this Fight as an Ambush.',
      { rules: [act('In a Fight now', 'Ambush Attack! Draw a Threat card.'), plain('Not in a Fight: the next Threat card drawn is one Threat Level higher than normal.')] }),
    g("Hero's Hubris", ['Insanity'], 'Whenever a Hero makes a To Hit, Defense, or Willpower roll and does not roll any 6+, that Hero must use a Grit (if able) to Re-roll ALL of the dice.', stay),
  ];
};
export const GREEK_DARKNESS = greek();

export const NORSE_DARKNESS = [
  // Depths of Darkness card supplement (its Norse half), scanned 31 December 2026.
  card('Cold Fury', ['Boost', 'Combat'], 'Whenever the Hold Back the Darkness roll is failed, put a Sanity marker here. All Enemies are +1 Damage on their Attacks for each Sanity marker here. Discard at the end of a Fight.', { copies: 2, ...stay }),
  card('Crack of Thunder', ['Thunderforged'], 'All Heroes must make a Strength 5+ test. If successful, gain 15 XP. If failed, take a number of Hits equal to your Hero Level that do D8 Damage each. These Hits ignore Armor.',
    { rules: ['Each Hero: Strength 5+. If passed, gain 15 XP.', { plain: 'If failed, take a number of Hits equal to your Hero Level that do D8 Damage each. These Hits ignore Armor.', when: { hero: 'fail' } }] }),
  card('Uncontrolled Rage', ['Insanity'], 'Attach this card to a Random Hero. While attached, at the start of your Activation each Turn, take 1 Horror Hit for each Grit and Ability Token you have. Discard when the Darkness crosses into a new Stage of the Depth Track.', stay),
  card('Icy Vengeance', ['Boost', 'Undead'], 'All Undead Enemies gain +1 Health and Retribution (1): whenever an adjacent Hero assigns a Hit to this Enemy, it deals 1 basic Hit back to that Hero (1 Damage each).', boost('Undead', { health: 1 })),
  card('A Bitter Cold', ['Weather', 'Ice'], 'Any time a Hero would Recover a Grit, place it here instead. Discard when there are more Grit here than there are Heroes in the Hero Party.', stay),
  card('Sinister Illusions', ['Insanity', 'Magik'], 'Every Hero takes a number of Hits equal to their own Spirit. These Hits do D6 Damage each.', { flavor: 'Your friends turn to you with dead faces, and you lash out.', rules: [plain('Every Hero takes a number of Hits equal to their own Spirit. These Hits do D6 Damage each.')] }),
  // Prometheon Defenders Mission Pack, scanned 31 December 2026.
  card('Ancient Secrets', ['Targa', 'Ancient'], 'Remove D6 Archive markers from the Depth Track. For each marker removed in this way, every Hero takes 2 Wounds and 2 Sanity Damage, ignoring Defense/Willpower. If no markers were removed, instead add D3 Growing Dread cards to the stack.',
    { copies: 2, rules: [plain('Remove D6 Archive markers from the Depth Track.'), act('For each marker removed: every Hero', 'Take 2 Wounds, ignoring Defense. Take 2 Sanity Damage, ignoring Willpower.'), act('No markers were removed', 'Draw D3 Growing Dread cards.')] }),
  card('Time Slip', ['Time'], 'The first time each Turn that a Hero rolls a die of a number that does not match a die on this card (not including for a Hold Back the Darkness roll), move that die to this card. Whatever the die was being rolled for is left with a 0 result. If more than one, Hero\'s choice. When there are 6 dice on this card, discard it.', stay),
  card('Knowledge is Power', ['Targa', 'Ancient'], 'Add 1 Library Knowledge to the Hero Party Campaign Log. Then, for each Library Knowledge the Hero Party has, draw a Growing Dread card and add it to the stack.',
    { rules: [plain('Add 1 Library Knowledge.'), act('For each Library Knowledge the Hero Party now has', 'Draw a Growing Dread card.')] }),
  card('Divine Judgement', ['Myth'], 'While a Hero has 2 or more Corruption Points, they may not Heal Wounds.', { ...stay, flavor: 'The gods are watching, and they are judging you.' }),
  card('Draugar Assault', ['Draugar'], 'Every Hero takes 4 Hits that each do Damage equal to your Hero Level, ignoring Defense. Heroes may make an Agility 5+ test, canceling one Hit for each 5+ rolled.',
    { copies: 2, flavor: 'The angry dead come stumbling out of the dark.', rules: [plain('Each Hero may make an Agility 5+ test. Each 5+ rolled cancels one of 4 Hits.'), plain('Each Hit that is left does Damage equal to your Hero Level, ignoring Defense. Armor still works.'), act('For each Hit not canceled, and for each Hero Level you have', 'Take 1 Wound, ignoring Defense.')] }),
  card('In the Shadow of Death', [], 'Every Hero immediately loses all Grit and Ability Tokens they currently have. For each marker lost in this way, that Hero also takes 1 Sanity Damage, ignoring Willpower.',
    { rules: ['Each Hero takes 1 Sanity Damage, ignoring Willpower, for each Grit they currently have.', 'Each Hero loses all Grit.', plain('Also discard every Ability Token you have (Rage, Fury, Faith and so on), and use the button below for each one.'), act('For each Ability Token discarded', 'Take 1 Sanity Damage, ignoring Willpower.')] }),
  card('Hellborn Fury', ['Boost', 'Hellborn'], 'All Hellborn Enemies are +2 Initiative and +1 Combat. When an Enemy Group enters play, roll a D6. On the roll of 4+, they gain Keyword Hellborn.', boost('Hellborn', { initiative: 2, combat: 1 })),
  card('Angry Hordes', [], 'The next time a Threat card is drawn for a Fight, draw an extra Low Threat card to add to that Fight (or an extra Med Threat card if 5-6 Heroes).'),
  card('Gremian Infestation', ['Attack'], 'Ambush Attack! Peril Die+3 Gremians (or 12 Gremians if 5-6 Heroes).',
    { flavor: 'Nasty little Gremians get into the dark corners of every world.', rules: [act('1-4 Heroes', 'Ambush Attack! Peril Die+3 Gremians.'), act('5-6 Heroes', 'Ambush Attack! 12 Gremians.')] }),
  card('Unknown Shores', ['Wilderness'], 'Heroes roll one less die on all Skill Tests (Spirit, Lore, etc), to a minimum of one.', stay),
  card('Cold and Calculating', ['Boost', 'Robot', 'Frozen'], 'All Robot and Frozen Enemies do +1 Damage on their Attacks.', boost(['Robot', 'Frozen'], { damage: 1 })),
  card('Stand Against Darkness', ['Curse'], 'Each Hero must make a Spirit 5+ test. If successful, gain 15 XP. If failed, you are -1 on all of your Willpower rolls until the end of the Adventure.',
    { rules: ['Each Hero: Spirit 5+. If passed, gain 15 XP.', { plain: 'If failed, you are -1 on all of your Willpower rolls until the end of the Adventure.', when: { hero: 'fail' } }] }),
  card('Roar of the Hell Bear', ['Wilderness'], 'Whenever the Hero Party marker moves onto a special space of the Depth Track, every Hero takes D6 Horror Hits. Discard when the Nothing Here Scavenge card has been drawn a number of times equal to the number of Heroes in play.',
    { ...stay, rules: [act('The Hero Party moves onto a special space of the Depth Track: every Hero', 'Take D6 Horror Hits.'), plain('Discard when Nothing Here has been drawn as many times as there are Heroes.')] }),
  card('Savage Things', ['Boost', 'Size'], 'Enemies that are Large Size or bigger now have +1 Combat and their To Hit rolls of 6+ do +2 Damage each.', { copies: 2, ...stay }),
  card('Forged for Battle', ['Boost', 'Construct', 'Robot'], 'Discard the top card of every deck currently in play. For every Gear and Artifact card in all discard piles, Construct and Robot Enemies are +1 Damage on their Attacks (max +5).', stay),
  card('Ancient Secrets', ['Mystery'], 'Each Hero must immediately roll once to Hold Back the Darkness, outside of the normal turn sequence. Treat these as normal Hold Back the Darkness rolls in every way.'),
  ...greek(NORSE),
];

const dread = (name, flavorText, effect, more = {}) => ({ id: 'norse_dread_' + idOf(name), name, flavorText, effect, home: NORSE, ...more });
export const NORSE_DREAD = [
  dread('Memories of Tomorrow', 'You see the end of everything, and no shaking of your head will clear it away.', 'All Heroes are -1 Initiative for the rest of this Adventure (minimum of 1).', stay),
  dread('The Last Gasp', 'We were so busy fighting each other that we never saw what was waiting underneath.', 'During the next Fight (or the current one), all Enemies have +2 Combat, and +1 Shot if they have a Ranged Attack.', stay),
  dread('Ancient Mysteries', 'The shadows here are full of evil, whispering secrets nobody should know.', 'The Darkness moves 1 step forward on the Depth Track. If this moves it onto a Blood Spatter or Growing Dread space, every Hero also takes D3 Corruption Hits.',
    { copies: 2, rules: ['Move the Darkness 1 space forward.', act('It moved onto a Blood Spatter or Growing Dread space: every Hero', 'Take D3 Corruption Hits.')] }),
  dread('Shockwaves from the Void', 'A blast of Void energy tears through the world. Something awful has happened, or is about to.', 'For each Corruption Point and Mutation a Hero currently has, they take 2 Wounds and 2 Sanity Damage, ignoring Defense and Willpower.',
    { rules: ['Each Hero takes 2 Wounds, ignoring Defense, for each Corruption Point they currently have.', 'Each Hero takes 2 Sanity Damage, ignoring Willpower, for each Corruption Point they currently have.', 'Each Hero takes 2 Wounds, ignoring Defense, for each Mutation they currently have.', 'Each Hero takes 2 Sanity Damage, ignoring Willpower, for each Mutation they currently have.'] }),
  dread('Beyond the Dreams of Man', 'Between the worlds the Void goes on and on, folding time into endings and beginnings.', 'Swap the positions of the Hero Party marker and the Darkness marker on the Depth Track.'),
  dread('All Sagas Must End', 'The end of all things is closer than it has ever been. That is how the story goes.', 'Every Hero takes a number of basic Hits equal to their Hero Level. For each failed Defense roll, instead of taking a Wound, the Hero loses 1 Health permanently. Armor and Shields may not prevent this.',
    { rules: [plain('Every Hero rolls Defense against a number of Hits equal to their Hero Level. Armor and Shields may not prevent this.'), act('For each failed Defense roll', 'Lose 1 Health permanently.')] }),
  dread('Oath of the Hellborn', 'They traded their souls for power and riches, and were born again into the Darkness.', 'For the rest of this Adventure, all Enemies (except Robots and Hazards) gain Retribution (2): whenever an adjacent Hero assigns a Hit to this Enemy, it deals 2 basic Hits back to that Hero (1 Damage each). If an Enemy already has Retribution, this adds to it.', stay),
];

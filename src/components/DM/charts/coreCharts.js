// The printed 2D6 Injury and Madness Charts, from Bryan's scans. The D66 charts
// beside this file are the Hexcrawl ones. A saved result keeps `chart: '2D6'`,
// because some names are on both charts with different effects.
const set = (list) => list.map((e) => ({ ...e, chart: '2D6' }));
export const CORE_CHARTS = {
  Injury: set([
    { roll: 2, name: 'Ripped Apart', flavor: 'You are torn to pieces or crushed beyond recovery.', effect: 'Your Hero is Dead.', rules: { heroDead: true } },
    { roll: 3, name: 'Internal Bleeding', flavor: 'Wiping blood from your mouth, you assure everyone that you are fine.', effect: "Any further Injury Chart rolls are only made on a single D6. This Injury is -1 to the roll to Heal during Surgery at the Doc's Office.", rules: { lowRolls: 'Injury' } },
    { roll: 4, name: 'Mangled Hand', flavor: 'One of your hands is twisted and broken.', effect: 'You have one less hand for equipping Items each turn. Two-handed Weapons may still be used, but they cannot get Critical Hits.', rules: { handsAvailableDelta: -1, noCritWithInjuredHand: true } },
    { roll: 5, name: 'Gouged Eye', flavor: 'Your vision is blurred and cloudy.', effect: 'You cannot get Critical Hits with your Ranged Attacks.', rules: { noCrit: { ranged: true } } },
    { roll: 6, name: 'Slashed Leg', flavor: 'A deep and painful cut runs across your leg.', effect: 'You are -1 Move (minimum of 1).', effects: { Move: -1 } },
    { roll: 7, name: 'Concussion', flavor: 'You have a headache that won\'t quit!', effect: 'Until the start of the next Adventure, you are -1 Initiative and roll one less die on all Skill Tests.', effects: { Initiative: -1 }, rules: { skillDiceDelta: -1 } },
    { roll: 8, name: 'Crushed Arm', flavor: 'Your arm has been bent and crushed a bit.', effect: 'You are -1 Combat.', effects: { Combat: -1 } },
    { roll: 9, name: 'Broken Collar Bone', flavor: 'It sure hurts! You find yourself cringing a lot from the pain.', effect: 'You are -1 Max Grit.', effects: { Grit: -1 } },
    { roll: 10, name: 'Chest Wound', flavor: "It's kind of painful to even breathe.", effect: 'You are -1 Initiative.', effects: { Initiative: -1 } },
    { roll: 11, name: 'Wind Knocked Out', flavor: "It's a little hard to catch your breath, but you'll be ok.", effect: 'There is no long lasting effect.' },
    { roll: 12, name: 'New Scars', flavor: 'In a lot of ways, you look tougher!', effect: 'You are +1 Max Grit.', effects: { Grit: 1 } },
  ]),
  Madness: set([
    { roll: 2, name: 'Lost to the Darkness', flavor: 'You slip into a catatonic state that you are unlikely to ever recover from.', effect: 'Your Hero is, for all intents and purposes, considered to be Dead.', rules: { heroDead: true } },
    { roll: 3, name: 'Delusions', flavor: 'Your fractured state of mind is in shambles.', effect: 'Any further Madness Chart rolls are only made on a single D6. This Madness is -1 to the roll to Heal during an Exorcism of Madness at the Church.', rules: { lowRolls: 'Madness', exorcismHarderMinus1: true } },
    { roll: 4, name: 'The Itching', flavor: "Why isn't anyone else scratching?!?", effect: 'At the start of each turn, you take 1 Hit, as you claw at your skin.' },
    { roll: 5, name: "It's Coming for You!", flavor: 'How does it know your name?!?', effect: 'Whenever the Hold Back the Darkness roll is failed (including doubles that would fail), you take D3 Sanity Damage, ignoring Willpower saves.', rules: { hbtFailD3SanityNoWP: true } },
    { roll: 6, name: 'Paranoia', flavor: "They're out to get you... all of them!", effect: 'Anytime you want to Scavenge or Explore a Doorway, you must first roll a D6. On the roll of 1, 2, or 3 you cannot.', rules: { scavengeExploreFailOn123: true } },
    { roll: 7, name: 'Open to the Void', flavor: 'You feel the ebb and flow of the Void energy all around you.', effect: 'You no longer get a Willpower save to prevent Corruption Hits.', rules: { noWillpowerVsCorruption: true } },
    { roll: 8, name: 'The Chills', flavor: 'It feels like you are freezing... on the inside!', effect: 'When Scavenging, ignore the first 6 you roll on the Scavenge test.', rules: { scavengeIgnoreFirstSix: true } },
    { roll: 9, name: 'Hallucinations', flavor: 'Tendrils of darkness writhe in every corner of your eye.', effect: 'Any time you would draw a Loot card, roll a D6. On the roll of 1, you instead take 1 Sanity Damage, ignoring Willpower.', rules: { lootOneCausesSanity: true } },
    { roll: 10, name: 'Hearing Voices', flavor: "They're telling you to kill... again!", effect: 'Any time you end your Move adjacent to another Hero, roll a D6. On the roll of 1 or 2, that Hero takes 3 Hits as you lash out at them!' },
    { roll: 11, name: 'Get a Grip!', flavor: "You're fine... everything's fine... right?", effect: 'There is no long lasting effect.' },
    { roll: 12, name: "I've Seen Things...!", flavor: "You've come back from the brink of madness... and you are stronger for it!", effect: 'You are +1 Max Grit.', effects: { Grit: 1 } },
  ]),
};

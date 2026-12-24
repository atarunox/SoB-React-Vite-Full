// Scafford Gang — Scafford Lieutenant deck.
// Transcribed verbatim from the official Flying Frog cards (2015 / 2021 promo).
//
// Lieutenants are "extra Scafford Gang models" that augment the gang during a
// Fight; they inherit the base gang's combat profile and add the Health / stat
// mods and special abilities below. They are kept as a distinct deck so they do
// not collide with any full-enemy "Scaffold" entries already in mineEnemies.js.
//
// Keywords carry both spellings seen in the project ("Scafford" on the cards,
// "Scaffold" in the older data) so either routes/groups correctly.

const KW = ["Scafford", "Scaffold", "Lieutenant", "Outlaw", "Human"];

export const scaffordLieutenants = [
  {
    name: "Ol 'One Eye' Jackson",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 10,
    statMods: "Defense +1",
    xp: "15 +5 each",
    abilities: [
      "Extra Scafford Gang model with Health 10, Defense +1. XP: 15 +5 each.",
      "Void Eye – At the start of each turn, one Random Hero in Ol 'One Eye' Jackson's Line of Sight takes D6 Corruption Hits.",
      "Band of Misfit Mutants – All other Scafford Gang models in this Fight are +2 Health and +2 Combat. This effect persists even if Ol 'One Eye' Jackson is killed.",
    ],
    source: "© 2015 Flying Frog Productions",
  },
  {
    name: "Captain Burns",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 12,
    statMods: "+2 Shots",
    xp: "10 +5 each",
    abilities: [
      "Extra Scafford Gang model with +2 Shots, Health 12. XP: 10 +5 each.",
      "\"Give 'em Hell Boys!\" – All Scafford Gang models (including himself) gain +2 Shots while using their Firefight Ability.",
    ],
    source: "© 2015 Flying Frog Productions",
  },
  {
    name: "'Stone Face' McCoy",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 15,
    xp: "10 +5 each",
    abilities: [
      "Extra Scafford Gang model with Health 15. XP: 10 +5 each.",
      "Stone Cold Stare – Heroes on the same Map Tile may not Recover Grit.",
      "Tough – Immune to Critical Hits.",
      "Ruthless Ways – Scafford Gang To Hit rolls of 6 ignore the target's Defense.",
    ],
    source: "© 2015 Flying Frog Productions",
  },
  {
    name: "'Fast Draw' Jeb Scafford",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 10,
    statMods: "Range To Hit 3+",
    xp: "10 +5 each",
    abilities: [
      "Extra Scafford Gang model with Health 10, Range To Hit 3+. XP: 10 +5 each.",
      "Supernatural Senses – All Scafford Gang models (including himself) are +2 Initiative.",
      "Dead Eye – 'Fast Draw' Jeb Scafford's To Hit rolls of 6 do an additional +D6 Damage.",
    ],
    source: "© 2015 Flying Frog Productions",
  },
  {
    name: "'Silver Back' Pa Scafford",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 7,
    xp: "10 +5 each",
    abilities: [
      "Extra Scafford Gang model with Health 7. XP: 10 +5 each.",
      "'Ol Sum Bit' – Pa Scafford has Tough (Immune to Critical Hits) and Endurance (1) (takes no more than 1 Wound per Hit).",
      "Ear Horn – While Pa Scafford is on the board, Heroes collect Noise Markers. Only targets Heroes with 1 or more Noise.",
      "Blunderbuss – Replaces Scafford Pistols with the following Ranged Attack: Range 5, Shots *, Damage D8. Uses the D8 To Hit. * Has Shots equal to the number of Noise markers on the target.",
    ],
    source: "© 2021 Flying Frog Productions (Promo-486)",
  },
  {
    name: "Sgt. Bunker",
    title: "Scafford Lieutenant",
    type: "Lieutenant",
    keywords: KW,
    Size: "Medium",
    health: 15,
    statMods: "+1 Shot/Combat",
    xp: "10 +5 each",
    abilities: [
      "Extra Scafford Gang model with +1 Shot/Combat, Health 15. XP: 10 +5 each.",
      "Rebel Yell – Roll a D6 at the start of the Scafford Gang's Activation. On a roll of 4+, they ignore Shootout and their Ranged Attacks this turn, moving and targeting normally for Melee Attacks. They also gain +5 Move and +2 Combat for this Activation.",
    ],
    source: "© 2015 Flying Frog Productions",
  },
];

export default scaffordLieutenants;

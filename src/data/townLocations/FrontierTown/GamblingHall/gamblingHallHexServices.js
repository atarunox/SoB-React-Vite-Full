// src/data/townLocations/FrontierTown/GamblingHall/gamblingHallHexServices.js
// Hexcrawl (fan expansion) Gambling Hall services. Gated by the hexEnabled House
// Rule via the 'hexServices' category id (see TownTab). Mechanics in
// utils/locationHandlers/hexServices.js performHexService().
export default [
  {
    id: 'hx_gh_side_bets',
    name: 'Side Bets',
    type: 'Service',
    source: 'Hexcrawl',
    cost: { gold: 0 },
    tags: ['Hexcrawl', 'Gambling'],
    limit: 'oncePerVisit',
    rules: {
      text: [
        'Bet on another Hero in Town who is performing a Skill Test of difficulty 4+.',
        'Bet they SUCCEED: gain $25 for each die that passes (only if more pass than fail); otherwise lose $25 per failing die.',
        'Bet they FAIL: gain $25 for each failing die (only if more fail than pass); otherwise lose $25 per passing die.',
        'Resolve the ally\u2019s test, then choose the outcome to settle the wager.',
      ],
    },
  },
  {
    id: 'hx_gh_cheat',
    name: 'Cheat',
    type: 'Service',
    source: 'Hexcrawl',
    cost: { gold: 0 },
    tags: ['Hexcrawl', 'Gambling'],
    limit: 'oncePerVisit',
    rules: {
      text: [
        'For the rest of the day, on any Gambling action here you may take D3 Corruption Hits to add/subtract one D6 to a roll (min 1), or substitute out one die.',
        'If you ever roll a 1 on a manipulated test you are caught: roll on the Injury Chart, gain 2 Unwanted Attention, and no one may visit this Location until the end of your next Adventure.',
        'This action enables cheating for the visit; apply the Corruption cost each time you use it.',
      ],
    },
  },
];

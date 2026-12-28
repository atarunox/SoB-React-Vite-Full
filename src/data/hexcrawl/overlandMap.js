// The Hexcrawl Overland Map (v0.8, by Graeme Henson): where its Mines and Towns stand.
// Everything is measured on a picture 1900 wide. Hexes have a flat left and right
// side, and every second row is half a hex to the right. A hex is 6 miles.
// Numbers are those of the printed D20 Mine and Town charts.
export const OVERLAND = { image: '/assets/images/overland/frontier.webp', w: 1900, h: 1229, hexW: 66.58, hexH: 57.66, x0: -33, y0: 38.5 };

const mine = (n, name, c, r, x, y) => ({ kind: 'mine', n, name, c, r, x, y });
const town = (n, name, c, r, x, y) => ({ kind: 'town', n, name, c, r, x, y });
export const MINES = [
  mine(4, 'The Badlands', 3, 2, 165, 153), mine(5, "Gregor's Gulch", 8, 0, 498, 41), mine(6, 'Mt. La Terra', 9, 6, 566, 384), mine(7, 'Hell Mouth', 20, 0, 1299, 41),
  mine(8, "Glory's Anthem", 27, 1, 1800, 94), mine(9, "Cake's Cave", 5, 10, 301, 617), mine(10, 'Clayton Ravine', 5, 17, 335, 1018), mine(11, 'Mt. La Pointe', 11, 11, 733, 670),
  mine(12, 'Ranae Pointe', 13, 20, 834, 1190), mine(13, 'The Tombs', 19, 20, 1232, 1190), mine(14, "Arzhakov's Gate", 17, 17, 1132, 1017), mine(15, "Phillip's Hill", 17, 13, 1133, 788),
  mine(16, "Scrogg's Bog", 27, 17, 1799, 1019), mine(17, "Old Ed's Mine", 25, 12, 1633, 733), mine(18, "Conradt's Claim", 23, 8, 1497, 499), mine(19, 'Sierra Magallanes', 27, 5, 1798, 327),
  mine(20, 'Ruins of Brimstone', 21, 4, 1366, 268),
];
export const TOWNS = [
  town(2, 'Masthead', 12, 1, 799, 97), town(3, 'Fort Burk', 14, 4, 899, 267), town(4, 'West Witold', 1, 9, 68, 560), town(5, 'Hill Town', 5, 6, 299, 384), town(6, 'Serafin', 11, 7, 733, 446),
  town(7, 'Fringe', 14, 6, 900, 389), town(8, "Wood's End", 1, 17, 65, 1019), town(9, "Larberg's Landing", 7, 20, 433, 1190), town(10, "Stone's Crossing", 9, 18, 569, 1076), town(11, 'Lestina', 8, 14, 499, 847),
  town(12, 'Last Chance', 16, 1, 1068, 97), town(13, 'Fort Lopez', 15, 8, 965, 501), town(14, 'Adlerville', 14, 14, 897, 844), town(15, "Flamme's Folly", 18, 7, 1197, 443), town(16, 'Fort Landy', 18, 11, 1199, 671),
  town(17, "Conradt's Claim", 22, 9, 1466, 554), town(18, "Wilshin's Lodge", 21, 14, 1368, 847), town(19, "Seto's Mill", 26, 13, 1730, 790), town(20, 'San Miguel Mission', 25, 10, 1631, 610),
];
export const mineOf = (n) => MINES.find((m) => m.n === Number(n)) || null;
/** The D20 Mine chart. 1 to 3 are not a place of their own. */
export const MINE_CHART = { 1: 'Any Mine you choose', 2: 'The nearest Mine', 3: 'The last Mine you visited' };

/** What the Town Tracker prints for the smaller places. Every other Town has up to 8 Locations. */
const FORT = { kind: 'Fort', max: 4, always: ['frontierOutpost'], noTrait: true }, CAMP = { kind: 'Camp', max: 2, always: [] };
export const TOWN_LIMITS = { 3: FORT, 13: FORT, 16: FORT, 15: CAMP, 17: CAMP, 20: { kind: 'Settlement', max: 1, always: ['church'], noTrait: true } };

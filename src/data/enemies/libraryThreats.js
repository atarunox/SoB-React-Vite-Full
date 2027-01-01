// The OtherWorld and Epic Threats of The Library (Norse Targa Plateau) and the Norse Epic deck, read off Bryan's scans of 30 December 2026.
// `copies` is how many were on the pages. The Shadow Lurkers are drawn only once they have a sheet.
import { LIBRARY, NORSE } from '../../utils/settingNames.js';
const bands = ['1-2', '3-4', '5-6'];
const SHEET = { 'Librarian Prime': 'Targa Librarian', 'Shadow Wolves': 'Fenris Wolves', 'Nomadic Yeti': 'Hell Bear', 'Frost Tentacles': 'Tentacles', 'Damaged Archive Guardian': 'Archive Guardian' };
const line = (heroes, name, quantity, more = {}) => ({ heroes, name, quantity: String(quantity), sheet: SHEET[name] || name, ...(SHEET[name] && { keepName: true }), ...more });
// One entry for 1-2, 3-4 and 5-6 Heroes: [quantity, more].
const scaled = (name, sets, rules = '', copies = 1) => ({ name, world: LIBRARY, level: null, rules, copies, extras: [], enemies: sets.map(([n, more], i) => line(bands[i], name, n, more)) });
const epic = (world, name, groups, rules = '', copies = 1, extras = []) => ({ name, world, level: 'epic', rules, copies, enemies: groups.map(([who, n, more]) => line('all', who, n, more)), extras: extras.map(([who, n]) => ({ heroes: 'all', name: who, quantity: n })) });
const health = (n) => ({ mod: { health: n } });
const YETI = 'Lurking - Always starts in Ambush.', STARVED = 'Starved: -3 Health.';
const PRIME = 'Librarian Prime - It has the stats of a Targa Librarian here. Add what your Librarian Prime card says.';

export const libraryThreats = [
  scaled('Setaris Ravagers', [['Peril'], ['6'], ['6', { elite: 1 }]]),
  scaled('Trun Gladiators', [['1'], ['D3', { arena: 'ifOne' }], ['3', { arena: true }]], '3-4 Heroes, if only 1 rolled, and 5-6 Heroes: each one Activates a second time during the turn, at Initiative -3.', 3),
  scaled('Centurions', [['Peril'], ['6'], ['6', { elite: 1 }]], '', 2),
  scaled('Archive Towers', [['2', { mod: { halfHealth: true } }], ['D3'], ['3', { mod: { shots: 2 } }]], '1-2 Heroes: Crumbling, they start with half their base Health. 5-6 Heroes: Charged, Lightning Blast is +2 Shots.', 2),
  scaled('Frost Tentacles', [['Peril'], ['2 Peril'], ['12']]),
  { name: 'Archive Collectors', world: LIBRARY, level: null, rules: '', copies: 1, extras: [], enemies: [
    line('1-2', 'Centurions', 'Peril'), line('1-2', 'Archive Towers', 1),
    line('3-4', 'Targa Librarian', 1), line('3-4', 'Centurions', 'Peril'),
    line('5-6', 'Targa Librarian', 1), line('5-6', 'Centurions', 'Peril'), line('5-6', 'Archive Towers', 'D3')] },
  scaled('Gremians', [['D6+2'], ['2 Peril'], ['12']]),
  scaled('Targa Librarian', [['1', health(-2)], ['1'], ['D3']], '1-2 Heroes: Damaged, -2 Health. 5-6 Heroes: if only 1 is rolled, it is a Librarian Prime.'),
  scaled('Shadow Wolves', [['1'], ['D3'], ['3']]),
  scaled('Shadow Lurkers', [['1'], ['D3'], ['3']]),
  scaled('Nomadic Yeti', [['1', health(-3)], ['1'], ['D3', { ifOne: 1 }]], `${YETI} 1-2 Heroes: ${STARVED}`),
  { ...scaled('Nomadic Yeti', [['1', health(-3)], ['2', health(-3)], ['3', health(-3)]], `${YETI} ${STARVED}`), name: 'Nomadic Yeti (Starved)' },
  scaled('Damaged Archive Guardian', [['1', { wounds: 20, mod: { combat: -1 } }], ['1', { wounds: 15 }], ['1', { wounds: 5 }]], 'It starts with 20 Wounds and -1 Combat (1-2 Heroes), 15 Wounds (3-4) or 5 Wounds (5-6).', 2),
  scaled('Harvester Drill Team', [['1'], ['2'], ['3']]),

  epic(LIBRARY, '1 Librarian Prime and 6 Centurions', [['Librarian Prime', 1], ['Centurions', 6]], PRIME),
  epic(LIBRARY, 'D3 Targa Librarians and Peril Die Centurions', [['Targa Librarian', 'D3'], ['Centurions', 'Peril']]),
  epic(LIBRARY, '2 Archive Guardians', [['Archive Guardian', 2]]),
  epic(LIBRARY, '1 Archive Guardian and D3 Archive Towers', [['Archive Guardian', 1], ['Archive Towers', 'D3']]),
  epic(LIBRARY, '1 Archive Guardian and 1 Threat', [['Archive Guardian', 1]], '', 1, [['Threat Card', 1]]),

  epic(NORSE, '1 Frost Giant', [['Frost Giant', 1]], '', 2),
  epic(NORSE, '1 Frost Giant and 1 Threat Card', [['Frost Giant', 1]], '', 1, [['Threat Card', 1]]),
  epic(NORSE, '2 Elite Threat Cards', [], '', 1, [['Elite Threat Card', 2]]),
  epic(NORSE, '3 Hell Bears', [['Hell Bear', 3]], 'Angry Pack - A Hell Bear is +1 Combat while adjacent to any other Hell Bears.'),
];

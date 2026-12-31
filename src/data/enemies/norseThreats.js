// The Norse Threat decks and the Troll Trait cards, read off Bryan's scans of 30 December 2026 (Gates of Valhalla and its Enemy Packs).
// `copies` is how many were on the pages. The Deathbringers and Fire Giants came with their own cards, for Cynder as well.
// A card is drawn only when its Enemies have a sheet in the app. The Draugar have none yet.
import { NORSE } from '../../utils/settingNames.js';

const SHEET = { 'Centurion Hunters': 'Centurions', 'Lesser Frost Giant': 'Frost Giant', 'Hungry Troll': 'Trolls', 'Lesser Fire Giant': 'Fire Giant' };
const line = ([name, quantity, more = {}]) => ({ heroes: 'all', name, quantity: String(quantity), sheet: SHEET[name] || name, ...(SHEET[name] ? { keepName: true } : {}), ...more });
const LEVEL = { Low: 'Low Threat Card', Med: 'Med Threat Card' };
const extra = (s) => { const [kind, n] = s.split(' '); return { heroes: 'all', name: LEVEL[kind], quantity: n }; };
const make = (level) => (name, groups = [], extras = [], rules = '', copies = 1) => ({ name, world: NORSE, level, rules, copies, enemies: groups.map(line), extras: extras.map(extra) });
const low = make('low'), med = make('medium'), high = make('high'), epic = make('epic');
const CYNDER = 'Caverns of Cynder', DEATH = 'Feljeagór Deathbringers';

const TROLL = { cards: ['troll'] }, TRAIT = 'Enemy Trait - Draw an Enemy Trait card for the Trolls.';
const HUNT = 'Hunter Protocol - These Centurions lose the Relentless Advance ability, but gain +2 Move.';
const CHAMPION = 'Champion - If only 1 Feljeagór Slayer, it gets a free Elite Ability.';
const twice = { mod: { doubleHealth: true } }, health = (n) => ({ mod: { health: n } });

export const norseThreats = [
  low('1 Fenris Wolf', [['Fenris Wolves', 1]], [], '', 2),
  low('1 Hell Bear', [['Hell Bear', 1]]),
  low('1 Hell Bear (Corrupted)', [['Hell Bear', 1, health(-3)]], [], 'Corrupted - The Hell Bear is -3 Health.'),
  low('Peril Die Hellborn Marauders', [['Hellborn Marauders', 'Peril']], [], '', 2),
  low('Peril Die Draugar', [['Draugar', 'Peril']], [], '', 2),
  low('1 Feljeagór Slayer', [['Feljeagór Slayers', 1]]),
  low('1 Feljeagór Slayer and 1 Low Threat', [['Feljeagór Slayers', 1, health(-3)]], ['Low 1'], 'Vanguard - The Feljeagór Slayer is -3 Health.'),
  low('1 Trun Gladiator', [['Trun Gladiators', 1]]),
  low('1 Troll', [['Hungry Troll', 1, TROLL]], [], `${TRAIT} Hungry - The Troll is reduced to Regeneration (2).`, 2),
  low('D6+2 Gremians', [['Gremians', 'D6+2']]),
  low('Peril Die Tentacles', [['Tentacles', 'Peril']]),
  low('D3 Centurion Hunters', [['Centurion Hunters', 'D3']], [], HUNT),

  med('6 Draugar', [['Draugar', 6]], [], '', 2),
  med('2 Hell Bears', [['Hell Bear', 2, health(-6)]], [], 'Heavily Corrupted - The Hell Bears are -6 Health.'),
  med('1 Hell Bear', [['Hell Bear', 1]]),
  med('D3 Fenris Wolves', [['Fenris Wolves', 'D3']], [], '', 2),
  med('6 Hellborn Marauders', [['Hellborn Marauders', 6]], [], '', 2),
  med('D3 Feljeagór Slayers', [['Feljeagór Slayers', 'D3', { ifOne: 1 }]], [], CHAMPION),
  med('1 Feljeagór Slayer and 2 Low Threats', [['Feljeagór Slayers', 1]], ['Low 2']),
  med('D3 Trun Gladiators', [['Trun Gladiators', 'D3', { arena: 'ifOne' }]], [], 'If only 1 Enemy rolled, it Activates a second time during the turn, at -3 Initiative.'),
  med('2 Peril Dice Gremians', [['Gremians', '2 Peril']]),
  med('1 Troll and Peril Die Gremians', [['Trolls', 1, TROLL], ['Gremians', 'Peril']], [], TRAIT),
  med('D3 Trolls', [['Trolls', 'D3', TROLL]], [], TRAIT, 2),
  med('2 Peril Dice Tentacles', [['Tentacles', '2 Peril']], [], '', 2),
  med('Peril Die Centurion Hunters', [['Centurion Hunters', 'Peril']], [], HUNT),

  high('3 Hell Bears', [['Hell Bear', 3, health(-6)]], [], 'Heavily Corrupted - The Hell Bears are -6 Health.'),
  high('D3 Hell Bears', [['Hell Bear', 'D3', { ifOne: 2 }]], [], 'Enraged - If only 1 Hell Bear, it gains 2 free Elite Abilities.'),
  high('6 Hellborn Marauders', [['Hellborn Marauders', 6, twice]], [], 'Fueled by Darkness - These Hellborn Marauders have double their base Health.', 2),
  high('6 Draugar', [['Draugar', 6, twice]], [], 'Restless for Battle - These Draugar have double their base Health.', 2),
  high('3 Feljeagór Slayers', [['Feljeagór Slayers', 3]]),
  high('D3 Feljeagór Slayers and 2 Med Threats', [['Feljeagór Slayers', 'D3', { ifOne: 1 }]], ['Med 2'], CHAMPION),
  high('1 Lesser Frost Giant', [['Lesser Frost Giant', 1]], [], 'Lesser Frost Giant - Its Health is only 10, +2 per Hero.'),
  high('12 Gremians', [['Gremians', 12]], [], 'From Nowhere - Always Attacks from Ambush. If already Ambushing, these Gremians also get a Free immediate Attack when placed.'),
  high('3 Trun Gladiators', [['Trun Gladiators', 3, { arena: true }]], [], 'Each one Activates a second time during the turn, at -3 Initiative.'),
  high('3 Trolls', [['Trolls', 3, { ...TROLL, mod: { health: 5 } }]], [], `${TRAIT} Angry - Trolls are +5 Health each.`),
  high('2 Med Threat Cards', [], ['Med 2']),
  high('12 Tentacles', [['Tentacles', 12]]),
  high('3 Fenris Wolves', [['Fenris Wolves', 3]], [], '', 2),

  low('1 Feljeagór Deathbringer', [[DEATH, 1]], [], '', 2),
  med('2 Feljeagór Deathbringers', [[DEATH, 2]], [], '', 2),
  high('3 Feljeagór Deathbringers', [[DEATH, 3]], [], '', 2),
  high('1 Lesser Fire Giant', [['Lesser Fire Giant', 1]], [], 'Lesser Fire Giant - Its Health is only 12, +1 per Hero.'),
  epic('3 Feljeagór Deathbringers', [[DEATH, 3]], [], 'Helstorm - While there are any Deathbringers on the board, Heroes must Re-roll 1 of their successful To Hit rolls per Attack.'),
  epic('D3 Fire Giants', [['Fire Giant', 'D3']], [], 'Fire Giant Assault - Every Map Tile with 1 or more Fire Giants on it is considered to be Burning! A Hero starting their Activation on a Burning Map Tile takes 2 basic Hits.'),
  epic('1 Fire Giant', [['Fire Giant', 1]]),
  { ...epic('1 Fire Giant', [['Fire Giant', 1]]), world: CYNDER },
  // Scaled Cynder Threats: 1, 2 or 3 Deathbringers, and 1 Fire Giant that is still half asleep for 1-2 Heroes.
  { name: DEATH, world: CYNDER, level: null, rules: '', copies: 2, extras: [], enemies: ['1-2', '3-4', '5-6'].map((heroes, i) => ({ ...line([DEATH, i + 1]), heroes })) },
  { name: 'Fire Giant', world: CYNDER, level: null, rules: '1-2 Heroes: Sleepy, the Fire Giant is -10 Health.', copies: 1, extras: [], enemies: [{ ...line(['Fire Giant', 1, health(-10)]), heroes: '1-2' }, { ...line(['Fire Giant', 1]), heroes: '3-6' }] },
];

export const TROLL_TRAITS = [
  { name: 'River Trolls', text: 'Black Claws - Troll Melee To Hit rolls of 6+ now ignore Defense.', stats: { health: 3 } },
  { name: 'Bridge Trolls', text: 'Hatred - When making a Melee Attack, uses its full Combat against every adjacent Hero.\nAngry Leap - Moves through other models and re-targets each turn. Instead of choosing targets normally, always moves to be adjacent to as many Heroes as possible.' },
  { name: 'Mountain Trolls', text: 'Deadly Aim - Trolls are now Ranged To Hit 4+ (or 3+ if already at Ranged To Hit 4+).', stats: { rangedAim: true } },
  { name: 'Ice Trolls', text: 'Cold Spite - Gains 1 Rage Token for each Wound it Heals with Regeneration. All of its Combat Hits are +1 Damage for each Rage it currently has.\nEndurance (4) - Takes no more than 4 Wounds from any single Hit.', stats: { keywords: ['Frozen'], xp: 5 } },
  { name: 'Cave Trolls', text: 'Rocky Skin - Defense 3.\nFast Throw - The Troll Throws Rocks ability is now +1 Shot.', stats: { set: { defense: 3 }, shots: 1, xp: 5 } },
];

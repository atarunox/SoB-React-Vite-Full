// The Spanish Fort Threat decks, and the scaled Threats of the Valley of the Serpent Kings, read off Bryan's scans of 30 December 2026.
// `copies` is how many were on the pages. A card is drawn only when its Enemies have a sheet in the app. Still without one:
// Drowned Dead (and Lost Explorers) and the Warden Mk VI.
import { SPANISH, VALLEY } from '../../utils/settingNames.js';

const bands = ['1-2', '3-4', '5-6'];
const SHEET = { 'Serpent King': "Serpent King on Ki'tarri Beast", 'Legendary Serpent King': "Serpent King on Ki'tarri Beast", 'Wild Croxin Beast': 'Croxin Beast', 'Temple Master': 'Temple Guard',
  'High Priest': 'Dark Acolytes', 'Children of the Swamp': 'Children of the Mountain', 'Swamp Tentacles': 'Tentacles', 'Lost Explorers': 'Drowned Dead', 'Venom Strike Ballista': 'VenomStrike Ballista' };
// [name, quantity] or [name, [1-2 Heroes, 3-4, 5-6]]
const line = ([name, quantity, more = {}]) => (Array.isArray(quantity) ? quantity : ['all']).flatMap((q, i) => {
  if (q == null) return [];
  const own = Array.isArray(quantity);
  return [{ heroes: own ? bands[i] : 'all', name, quantity: String(own ? q : quantity), sheet: SHEET[name] || name, ...(SHEET[name] ? { keepName: true } : {}), ...more }];
});
const LEVEL = { Low: 'Low Threat Card', Med: 'Med Threat Card', Threat: 'Threat Card', Elite: 'Elite Threat Card', World: 'World Threat Card' };
const extra = (s, heroes = 'all') => { const [kind, n] = s.split(' '); return { heroes, name: LEVEL[kind], quantity: n }; };
const make = (level, world) => (name, groups = [], extras = [], rules = '', copies = 1) => ({ name, world, level, rules, copies, enemies: groups.flatMap(line),
  extras: extras.flatMap((e) => (Array.isArray(e) ? e.map((s, i) => s && extra(s, bands[i])).filter(Boolean) : [extra(e)])) });
const low = make('low', SPANISH), med = make('medium', SPANISH), high = make('high', SPANISH), epic = make('epic', SPANISH), v = make(null, VALLEY), ve = make('epic', VALLEY);

const DREAD = 'Shroud of Dread - Draw a Growing Dread card and add it to the stack.';
const AMBUSH = 'Unexpected - Enters play as an Ambush. If already Ambushing, gains +2 Combat during the first turn of the Fight.';
const TRAIT = 'Enemy Trait - Draw an Enemy Trait card for the Drowned Dead.', ONLY3 = (who) => `Elite - If only 3 ${who}, they gain a free Elite ability.`;
const RIVAL = (n, m) => `Rival Enemies - Roll a D6: 1-3 = ${n}, 4-6 = ${m}.`, one = { elite: 1 };
const VETERAN = (who) => `Veteran Rivals - Three of these Rival Enemies start with a ${who} Artifact card each.`;
const VETERANS = (who) => `Veteran Rivals - Each Rival Enemy starts with 1 ${who} Artifact card and D3-1 Gear cards.`;
const TRIBES = [['Conquistadors', 'Spanish Fort'], ['Viking Raiding Party', 'Norse Lands'], ['Samurai War Party', 'Fortress'], ['Frontier Posse', 'Mine']];
// Half of the models (rounding up) get a Rival Specialty card each.
const SPECIAL = { Conquistadors: 'rivalSpanish', 'Viking Raiding Party': 'rivalNorse', 'Samurai War Party': 'rivalFeudal', 'Frontier Posse': 'rivalWest' };
const special = (who) => ({ split: 'half', cards: [SPECIAL[who]] });
const MK6 = 'Warden Mk VI Sentries';
const WAVES = 'Attack Waves - At the end of each turn, if there are any Enemies still on the board, add D6 Setaris Ravagers to the Fight if able.';

export const spanishThreats = [
  low('D3 Dread Inquisitors', [['Dread Inquisitors', 'D3']], [], DREAD),
  low('D3 Dread Inquisitors Ambush', [['Dread Inquisitors', 'D3']], [], AMBUSH),
  low('1 Swamp Stinger', [['Swamp Stingers', 1]]),
  low('1 Shadow Lurker', [['Shadow Lurkers', 1]], [], '', 2),
  low('1 Venom Strike Ballista', [['Venom Strike Ballista', 1]]),
  low('D3 Carnivorous Plants', [['Carnivorous Plants', 'D3']]),
  low('D3+1 Dark Acolytes', [['Dark Acolytes', 'D3+1']], [], '', 2),
  low('D3 Children of the Mountain', [['Children of the Mountain', 'D3']], [], '', 2),
  low('1 Harvester Drill Team', [['Harvester Drill Team', 1]], [], '', 2),
  low('D3+1 Lumia Vampires', [['Lumia Vampires', 'D3+1']], [], '', 2),
  low('Peril Die Feathered Serpents', [['Feathered Serpents', 'Peril']], [], '', 2),
  low('Peril Die Tentacles', [['Tentacles', 'Peril']]),
  low('Peril Die Drowned Dead', [['Drowned Dead', 'Peril']], [], `${TRAIT} Shambling - These Drowned Dead lose the Endless Horde ability.`, 2),
  low('Serpentmen Raiders: Peril Die Serpentmen Archers', [['Serpentmen Archers', 'Peril']]),
  low('Serpentmen Raiders: 1 Temple Guard', [['Temple Guard', 1]]),
  low('Peril Die Creeping Shadows', [['Creeping Shadows', 'Peril']]),
  low('Peril Die Setaris Ravagers', [['Setaris Ravagers', 'Peril']], [], '', 2),
  ...TRIBES.map(([who]) => low(`1-2 ${who} Rival Enemies`, [[who, '1|2', special(who)]], [], RIVAL(1, 2), 2)),

  med('Serpentmen Raiders: 6 Serpentmen Archers', [['Serpentmen Archers', 6]]),
  med('Peril Die Dread Inquisitors', [['Dread Inquisitors', 'Peril']], [], DREAD),
  med('Peril Die Dread Inquisitors Ambush', [['Dread Inquisitors', 'Peril']], [], AMBUSH),
  med('Peril Die Lumia Vampires', [['Lumia Vampires', 'Peril']], [], ONLY3('Lumia Vampires'), 2),
  med('Peril Die Drowned Dead', [['Drowned Dead', 'Peril']], [], TRAIT, 2),
  med('D3 Swamp Stingers', [['Swamp Stingers', 'D3']]),
  med('Peril Die Children of the Mountain', [['Children of the Mountain', 'Peril']], [], '', 2),
  med('D3 Shadow Lurkers', [['Shadow Lurkers', 'D3']], [], '', 2),
  med('D3 Harvester Drill Team', [['Harvester Drill Team', 'D3']], [], '', 2),
  med('1 Venom Strike Ballista and 1 Low Threat', [['Venom Strike Ballista', 1]], ['Low 1']),
  med('Peril Die Carnivorous Plants', [['Carnivorous Plants', 'Peril']]),
  med('2 Peril Dice Tentacles', [['Tentacles', '2 Peril']]),
  med('Serpentmen Raiders: D3 Temple Guard', [['Temple Guard', 'D3']]),
  med('Peril Die Dark Acolytes', [['Dark Acolytes', 'Peril']], [], ONLY3('Dark Acolytes'), 2),
  med('6 Feathered Serpents', [['Feathered Serpents', 6]], [], '', 2),
  med('Peril Die+3 Creeping Shadows', [['Creeping Shadows', 'Peril+3']]),
  med('6 Setaris Ravagers', [['Setaris Ravagers', 6]], [], '', 2),
  ...TRIBES.map(([who]) => med(`3-4 ${who} Rival Enemies`, [[who, '3|4', special(who)]], [], RIVAL(3, 4), 2)),

  high('6 Dread Inquisitors', [['Dread Inquisitors', 6]], [], DREAD),
  high('6 Dread Inquisitors Ambush', [['Dread Inquisitors', 6]], [], AMBUSH),
  high('6 Children of the Mountain', [['Children of the Mountain', 6]], [], '', 2),
  high('1 Venom Strike Ballista and 1 Med Threat', [['Venom Strike Ballista', 1]], ['Med 1']),
  high('3 Swamp Stingers', [['Swamp Stingers', 3, { ...one, mod: { combat: 2 } }]], [], 'Deadly Fast - Swamp Stingers are +2 Combat and gain a free Elite ability.'),
  high('3 Harvester Drill Team', [['Harvester Drill Team', 3]], [], '', 2),
  high('6 Lumia Vampires', [['Lumia Vampires', 6, one]], [], 'Elite - The Lumia Vampires gain a free Elite ability.', 2),
  high('3 Shadow Lurkers', [['Shadow Lurkers', 3]]),
  high('Serpentmen Raiding Party: 6 Serpentmen Archers and D3 Temple Guard', [['Serpentmen Archers', 6], ['Temple Guard', 'D3']]),
  high('Peril Die Drowned Dead and 6 Tentacles', [['Drowned Dead', 'Peril'], ['Tentacles', 6]], [], TRAIT),
  high('6 Dark Acolytes and 1 Low Threat Card', [['Dark Acolytes', 6]], ['Low 1'], '', 2),
  high('12 Tentacles', [['Tentacles', 12]]),
  high('6 Carnivorous Plants', [['Carnivorous Plants', 6]], [], 'Twisting Vines - The Tendril Vines ability now requires a Strength 6+ to resist.'),
  high('6 Feathered Serpents and 1 Med Threat Card', [['Feathered Serpents', 6]], ['Med 1'], "Chosen of Kotak - All Enemies in this Fight also gain the Feathered Serpent's Kotak's Protection Special Rule.", 2),
  high('6 Setaris Ravagers and 1 Low Threat', [['Setaris Ravagers', 6]], ['Low 1'], WAVES, 2),
  ...TRIBES.map(([who, from]) => high(`5-6 ${who} Rival Enemies`, [[who, '5|6', special(who)]], [], `${RIVAL(5, 6)} ${VETERAN(from)}`, 2)),

  epic('1 High Priest, Peril Die Dark Acolytes, and 1 Threat Card', [['High Priest', 1], ['Dark Acolytes', 'Peril']], ['Threat 1']),
  epic('2 Elite Threat Cards', [], ['Elite 2']),
  epic('Serpent King and 1 Threat', [['Serpent King', 1]], ['Threat 1']),
  epic('MkIIs Scout Tank', [['MkIIs Scout Tank', 1]]),
  epic('MkIIs Scout Tank and Peril Die Trederran Raiders', [['MkIIs Scout Tank', 1], ['Trederran Raiders', 'Peril']], [], '1 Threat Card instead if you do not have Trederran Raiders.'),
  ...TRIBES.map(([who, from]) => epic(`6 ${who} Rival Enemies`, [[who, 6, special(who)]], [], VETERANS(from))),

  // The Valley. These replace the standard Threats there.
  v('Swamp Stingers', [['Swamp Stingers', [1, 'D3', null]], ['Swamp Stingers', [null, null, 3], one]], [], '', 3),
  v('Children of the Swamp', [['Children of the Swamp', ['D3', 'Peril', 6]]], [], '', 2),
  v('Venom Strike Ballista', [['Venom Strike Ballista', 1]], [[null, 'Low 1', 'Med 1']], '', 2),
  v('Shadow Lurkers', [['Shadow Lurkers', [1, 'D3', 3]]]),
  v('Setaris Ravagers', [['Setaris Ravagers', ['Peril', 6, null]], ['Setaris Ravagers', [null, null, 6], one]]),
  v('Harvester Drill Team', [['Harvester Drill Team', [1, 2, 3]]]),
  v('Serpentmen Hunting Party', [['Serpentmen Archers', ['D3+1', 'Peril', 6], { mod: { initiative: 1, health: 2 } }], ['Temple Guard', [1, 2, 3], { mod: { initiative: 1, health: 2 } }]], [], 'Veteran Raiders - These Serpentmen all have +1 Initiative and +2 Health each. If defeated, each Hero may draw 1 extra Loot card.'),
  v('Lost Explorers', [['Lost Explorers', ['D3+1', 'Peril', 6]]]),
  v('Feathered Serpents', [['Feathered Serpents', ['Peril', 6, null]], ['Feathered Serpents', [null, null, 6], one]], [], '', 2),
  v('Wild Croxin Beast', [['Wild Croxin Beast', 1]], [], 'The Wild Croxin Beast is the same for all number of Heroes.'),
  v('Carnivorous Plants', [['Carnivorous Plants', ['D3', 'Peril', 6]]], [], '', 2),
  v('Swamp Tentacles', [['Swamp Tentacles', ['Peril', '2 Peril', 12]]]),
  v('Serpentmen Archers', [['Serpentmen Archers', ['Peril', 6, null]], ['Serpentmen Archers', [null, null, 6], one]], [], '', 2),
  v('Temple Guard', [['Temple Guard', [1, 'D3', null]], ['Temple Guard', [null, null, 3], one]], [], '', 2),
  ve('Legendary Serpent King and 1 Threat', [['Legendary Serpent King', 1, { cards: ['serpentLegend'] }]], ['Threat 1'], 'Draw a Legendary Serpent King card for him.'),
  ve('Serpent King and 1 Threat', [['Serpent King', 1]], ['Threat 1']),
  ve('Venom Strike Battery', [['Venom Strike Ballista', 2]], ['World 1']),
  ve('1 Venom Strike Ballista and 2 Threats', [['Venom Strike Ballista', 1]], ['Threat 2']),
  ve('1 Temple Master and Honor Guard', [['Temple Master', 1]], ['Elite 1'], 'Honor Guard - 1 Threat card (re-draw any that do not include Serpentmen). These Honor Guard gain a free Elite ability.'),
  ve('1 Croxin Beast', [['Croxin Beast', 1]]),
  ve('2 Croxin Beasts', [['Croxin Beast', 2]]),
  ve('D3 Croxin Beasts', [['Croxin Beast', 'D3']], [], 'Croxin Pit Thrashers - Every Croxin Beast makes a second Spiked Tail Attack each turn.'),
  ve('1 Croxin Beast and Peril Die Serpentmen Archers', [['Croxin Beast', 1], ['Serpentmen Archers', 'Peril']]),
  ve('3 Temple Guard and 2 Low Threat Cards', [['Temple Guard', 3]], ['Low 2']),
  // These belong to Trederra's and Cynder's own decks. The Thunderforged Titan and the tank have no sheet yet.
  make('epic', 'Trederra')('MkIIs Scout Tank and Peril Die Trederran Raiders', [['MkIIs Scout Tank', 1], ['Trederran Raiders', 'Peril']]),
  make('epic', 'Trederra')('MkIIs Scout Tank and Peril Die Legionnaires', [['MkIIs Scout Tank', 1], ['Trederran Legionnaires', 'Peril']]),
  make('epic', 'Caverns of Cynder')('Thunderforged Titan', [['Thunderforged Titan', 1]]),
  // The Warden Mk VI Enemy Pack.
  make('low', 'Mines')('1 Warden Mk VI Sentry', [[MK6, 1]]), make('medium', 'Mines')('D3 Warden Mk VI Sentries', [[MK6, 'D3']]), make('high', 'Mines')('3 Warden Mk VI Sentries', [[MK6, 3]]),
  make(null, 'Blasted Wastes')('Warden Mk VI Sentries', [[MK6, [1, 'D3', 3]]], [], '', 3), make(null, 'Derelict Ship')('Warden Mk VI Sentries', [[MK6, [1, 'D3', 3]]]),
  make('epic', 'Blasted Wastes')('3 Warden Mk VI Sentries', [[MK6, 3]], [], 'Extermination Factor - These Wardens are +1 Combat, as well as +1 Health per Hero.'),
];

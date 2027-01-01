// One list of Encounter decks, keyed by world name as the World cards print it.
import { WORLD_CARDS } from '../worldCards.js';
import { withCopies } from '../deckCopies.js';
import { mineEncounters } from './mineEncounters.js';
import { blastedWastesEncounters } from './wastesEncounters.js';
import { canyonEncounters } from './canyonEncounters.js';
import { targaEncounters } from './targaEncounters.js';
import { derelictShipEncounters } from './derelictShipEncounters.js';

import { withPrinted } from './encounterPrinted.js';
import { withTargets } from './encounterRules.js';
import { withFlavor } from './encounterFlavor.js';
import { cynderEncounters } from './cynderEncounters.js';
import { trederraEncounters } from './trederraEncounters.js';
import { fortressEncounters } from './fortressEncounters.js';
import { forestEncounters } from './forestEncounters.js';
import { bellyEncounters } from './bellyEncounters.js';
import { libraryEncounters, norseEncounters } from './norseEncounters.js';
import { spanishFortEncounters, valleyEncounters } from './valleyEncounters.js';
import { jargonoEncounters } from './jargonoEncounters.js';
import { COBARRI_FORT, COBARRI_JARGONO, MONARCHY_MINES, MONARCHY_TREDERRA, PROMETHEON_LIBRARY, PROMETHEON_NORSE, TUNNEL_ENCOUNTERS } from './packEncounters.js';
import { TUNNELS } from '../../utils/settingNames.js';

const MINES = withPrinted('Mines', mineEncounters);

const PRINTED = {
  'Caverns of Cynder': withTargets('Caverns of Cynder', withFlavor('Caverns of Cynder', cynderEncounters)),
  Jargono: withTargets('Jargono', withFlavor('Jargono', jargonoEncounters)),
  Mines: [...MINES, ...MONARCHY_MINES],
  'Blasted Wastes': withPrinted('Blasted Wastes', blastedWastesEncounters),
  'The Canyons': withPrinted('The Canyons', canyonEncounters),
  'Targa Plateau': withFlavor('Targa Plateau', targaEncounters),
  'Derelict Ship': withFlavor('Derelict Ship', derelictShipEncounters),
  Trederra: [...trederraEncounters, ...MONARCHY_TREDERRA],
  [TUNNELS]: TUNNEL_ENCOUNTERS,
  'Forbidden Fortress': fortressEncounters,
  'Forest of the Dead': forestEncounters,
  'Belly of the Beast': bellyEncounters,
  'Spanish Fort': [...spanishFortEncounters, ...COBARRI_FORT],
  // The Ragnarok stamp works the same way.
  'Norse Lands': [...norseEncounters.filter((c) => !c.stamp), ...PROMETHEON_NORSE],
  'The Library': [...libraryEncounters, ...PROMETHEON_LIBRARY],
  // The cards with the City of Gold stamp are only for that Adventure (see adventureModes.js).
  'Valley of the Serpent Kings': [...valleyEncounters.filter((c) => !c.stamp), ...COBARRI_JARGONO],
};
// A 2023 promo card, printed once for each of these Worlds. The Spanish Fort one is in valleyEncounters.js.
const CRUMBLING = { Mines: '', 'Targa Plateau': 'Targa', Jargono: 'Jargono', 'Caverns of Cynder': 'Cynder' };
for (const [world, tag] of Object.entries(CRUMBLING)) PRINTED[world] = [...PRINTED[world], {
  id: `promo_crumbling_stone_${(tag || 'mines').toLowerCase()}`, name: 'Crumbling Stone', tags: [...(tag ? [tag] : []), 'Encounter', 'Environment', 'Collapse'],
  flavor: 'With a crack like thunder, big chunks of rock come down from above.',
  rules: ['Each Hero: Agility 5+. If passed, gain 15 XP. If failed, take D6 Hits that do 2 Damage each.', { plain: 'Then place Rubble markers in empty spaces next to D3 Random Heroes. They block movement and Line of Sight. Never fully block the path: use the closest space that does not.' }],
}];
export const ENCOUNTER_DECKS = Object.fromEntries(Object.entries(PRINTED).map(([world, cards]) => [world, withCopies(world, cards)]));
for (const { name, as } of WORLD_CARDS) if (as && ENCOUNTER_DECKS[as]) Object.defineProperty(ENCOUNTER_DECKS, name, { value: ENCOUNTER_DECKS[as] }); // found by name, not listed twice

// Some OtherWorld tiles explicitly reference an encounter from the Mine deck.
export function advancedEncounter(name, deck) {
  if (!name) return null;
  const mine = name.endsWith(' (Mine)');
  const title = name.replace(/ \(Mine\)$/, '').trim().toLowerCase();
  return (mine ? [...MINES, ...MONARCHY_MINES] : deck).find(c => c.name?.trim().toLowerCase() === title) || null;
}

// One list of Encounter decks, keyed by world name as the World cards print it.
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
import { jargonoEncounters } from './jargonoEncounters.js';

const MINES = withPrinted('Mines', mineEncounters);

const PRINTED = {
  'Caverns of Cynder': withTargets('Caverns of Cynder', withFlavor('Caverns of Cynder', cynderEncounters)),
  Jargono: withTargets('Jargono', withFlavor('Jargono', jargonoEncounters)),
  Mines: MINES,
  'Blasted Wastes': withPrinted('Blasted Wastes', blastedWastesEncounters),
  'The Canyons': withPrinted('The Canyons', canyonEncounters),
  'Targa Plateau': withFlavor('Targa Plateau', targaEncounters),
  'Derelict Ship': withFlavor('Derelict Ship', derelictShipEncounters),
  Trederra: trederraEncounters,
  'Forbidden Fortress': fortressEncounters,
};
export const ENCOUNTER_DECKS = Object.fromEntries(Object.entries(PRINTED).map(([world, cards]) => [world, withCopies(world, cards)]));

// Some OtherWorld tiles explicitly reference an encounter from the Mine deck.
export function advancedEncounter(name, deck) {
  if (!name) return null;
  const mine = name.endsWith(' (Mine)');
  const title = name.replace(/ \(Mine\)$/, '').trim().toLowerCase();
  return (mine ? MINES : deck).find(c => c.name?.trim().toLowerCase() === title) || null;
}

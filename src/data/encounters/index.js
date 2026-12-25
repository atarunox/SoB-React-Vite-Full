// One list of Encounter decks, keyed by world name as the World cards print it.
import { mineEncounters } from './mineEncounters.js';
import { blastedWastesEncounters } from './wastesEncounters.js';
import { canyonEncounters } from './canyonEncounters.js';
import { targaEncounters } from './targaEncounters.js';
import { derelictShipEncounters } from './derelictShipEncounters.js';

export const ENCOUNTER_DECKS = {
  Mines: mineEncounters,
  'Blasted Wastes': blastedWastesEncounters,
  'The Canyons': canyonEncounters,
  'Targa Plateau': targaEncounters,
  'Derelict Ship': derelictShipEncounters,
};

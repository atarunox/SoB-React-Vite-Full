// How many Rival Enemies get a Rival Specialty card: the three levels of the printed rules card. Saved with the shared Adventure.
export const RIVAL_LEVELS = [
  { id: 'common', name: 'Common', text: 'no cards' },
  { id: 'standard', name: 'Standard', text: 'a card for half the models' },
  { id: 'heroic', name: 'Heroic', text: 'a card for every model' },
];
export const rivalLevel = (adventure) => (RIVAL_LEVELS.some((l) => l.id === adventure?.rivalCards) ? adventure.rivalCards : 'standard');
// The Threat rules run without the Adventure at hand. AdventureContext keeps this copy right.
let level = 'standard';
export const setRivalLevel = (adventure) => { level = rivalLevel(adventure); };
export const specialties = (count) => ({ common: 0, standard: Math.ceil(count / 2), heroic: count })[level];

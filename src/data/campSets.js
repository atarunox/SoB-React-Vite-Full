// The three Camps, and what differs between them. Each keeps its own Levels, Upgrades and Storage.
import { CAMP_DAILY, CAMP_ENTRIES, CAMP_HAZARDS, CAMP_LOCATIONS } from './trederranCamp.js';
import { VIKING_DAILY, VIKING_ENTRIES, VIKING_HAZARDS, VIKING_LOCATIONS } from './vikingCamp.js';
import { CONQUISTADOR_DAILY, CONQUISTADOR_ENTRIES, CONQUISTADOR_HAZARDS, CONQUISTADOR_LOCATIONS } from './conquistadorCamp.js';

/** town: the Town it is in townTypes.js. healer, forge: the Locations with the printed surgery and forge rules. attack: the test for the first Camp Hazard. */
export const CAMPS = {
  trederran: { id: 'trederran', name: 'Trederran Camp', town: 'camp', prefix: 'camp_', who: /^trederran/i, people: 'Trederran', healer: 'fieldHospital', attack: 'Cunning', deal: 'Bastos', search: 'search the craters?',
    locations: CAMP_LOCATIONS, entries: CAMP_ENTRIES, daily: CAMP_DAILY, hazards: CAMP_HAZARDS,
    strangers: [{ name: 'Lone Survivor', text: 'All Enemies have a free Elite ability. Every Hero may draw 1 extra Loot card at the end of each Fight.' },
      { name: 'Courier from Command', text: 'Whenever a Clue is found, add D3 Encounters to the Exploration Token. If the Mission is completed, roll a D6: on 1-3 draw 2 Gear cards, on 4-6 draw an Artifact.' }, { name: 'a Shadowy Soldier called Bastos' }] },
  viking: { id: 'viking', name: 'Viking Camp', town: 'vikingCamp', prefix: 'vike_', who: /^viking/i, people: 'Viking', healer: 'vikingHealer', forge: 'vikingForge', attack: 'Strength', deal: 'Fendinn', search: 'search the ruins?',
    locations: VIKING_LOCATIONS, entries: VIKING_ENTRIES, daily: VIKING_DAILY, hazards: VIKING_HAZARDS,
    strangers: [{ name: 'Warrior Maiden', text: 'All Enemies have a free Elite ability. Every Hero may draw 1 extra Loot card at the end of each Fight.' },
      { name: 'Traveling Skald', text: 'Whenever a Clue is found, add D3 Encounters to the Exploration Token. If the Mission is completed, roll a D6: on 1-3 draw 2 Gear cards, on 4-6 draw an Artifact.' }, { name: 'a Shadowy Traveler called Fendinn' }] },
  conquistador: { id: 'conquistador', name: 'Conquistador Camp', town: 'conquistadorCamp', prefix: 'conq_', who: /^conquistador/i, people: 'Conquistador', healer: 'anchoredShip', forge: 'spanishArmory', attack: 'Cunning', deal: 'the Dark Stranger', search: 'search the ruins?',
    locations: CONQUISTADOR_LOCATIONS, entries: CONQUISTADOR_ENTRIES, daily: CONQUISTADOR_DAILY, hazards: CONQUISTADOR_HAZARDS,
    strangers: [{ name: 'Aztec Scout', text: 'All Serpentmen Enemies are +1 Damage on their Attacks, but enter play with 2 Wounds on each.' },
      { name: 'Disoriented Explorer', text: 'Growing Dread cards may not be canceled in any way. Whenever one is added to the stack or revealed, every Hero may Recover a Grit.' }, { name: 'a Dark Stranger' }] },
};
const ALL = Object.values(CAMPS);
export const campSet = (camp) => CAMPS[camp?.kind] || CAMPS.trederran;
export const setForTown = (town) => ALL.find((c) => c.town === town) || null;
export const setForEntry = (id) => ALL.find((c) => String(id).startsWith(c.prefix)) || CAMPS.trederran;
export const campLocation = (id, camp) => campSet(camp).locations.find((l) => l.id === id) || null;
export const campEntry = (id) => setForEntry(id).entries.find((e) => e.id === id) || null;
/** Everything that can be owned, for the item search. */
export const goodsOf = (set) => set.entries.map((e) => e.item || e.upgrade).filter(Boolean);
/** The part of an id after the 5 letter prefix. */
export const bare = (id) => String(id).slice(5);

import { LIBRARY, NORSE, SPANISH, TUNNELS, VALLEY } from '../utils/settingNames.js';
import {includedWorld} from '../utils/expansions.js';
// The World cards. `rules` is what the printed card says (Bryan's scans of 29 December 2026).
//   as      a World that borrows another World's Map cards, Encounters and Depth Events.
//           Its Threats and Artifacts stay those of the World the Mission began in.
//   noDraw  only the Hexcrawl map is not one of the World cards.
const EARTH = 'Dangerous Earth Environment. Use the Map cards, Encounters and Depth Events of the World in brackets, but the normal Threats and Artifacts.';
const w = (name, worldType, rules, more = {}) => ({ id: 'world_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name, worldType, weather: null, effect: rules, rules, lootNote: 'Standard Loot deck.', ...more });
const WASTES_LOOT = 'Use Wasteland Loot for Blasted Wastes and Canyon.';

export const WORLD_CARDS = [
  w('Mines', 'Western', 'No special effects.'),
  w('Blasted Wastes', 'Western (OtherWorld)', 'Wasteland: whenever a natural 7 is rolled for the Hold Back the Darkness roll, all Heroes in the Blasted Wastes also take 1 Corruption Hit. Use the Wasteland Loot Deck here. Whenever a Hero draws one or more Loot cards, draw 1 extra.', { lootNote: WASTES_LOOT }),
  w('Jargono', 'OtherWorld', 'Any Attack is an Ambush on the D6 roll of 1, 2, or 3. Heroes are +2 on all rolls to Catch Your Breath.'),
  w('Targa Plateau', 'OtherWorld', 'Frigid Snow (Weather): Move rolls of 1 do 1 automatic Wound to a Hero with no Defense roll. Heroes recover a Grit on the Move roll of 1 or 2.', { weather: 'Frigid Snow' }),
  w('Caverns of Cynder', 'OtherWorld', "Intense Heat: at the start of a Hero's Activation, they take 1 Hit for every Clothing Item they currently have equipped. Heroes are +1 Max Grit."),
  w('Trederra', 'OtherWorld', 'Use Trederra Encounters and Threats.', { weather: 'Arcane Storms' }),
  w(TUNNELS, 'OtherWorld', 'Trederran Tunnels: uses the Mine Map Tiles, Map cards and Depth Events, its own Trederran Tunnels Encounters, and the Trederra Artifacts and OtherWorld Threats. Irradiated Debris: Nothing Here Scavenge cards do D3 Corruption Hits and draw a Loot card.', { tiles: 'Mines' }),
  w('Derelict Ship', 'OtherWorld', 'Interstellar Horror: whenever a Hold Back the Darkness roll is failed, the Hero (or Heroes) farthest from the Lantern hears "Voices in the Dark". Whenever a Hero Explores (Looks through a Door or successfully Scavenges), they may draw a Loot card on the D6 roll of 5+.'),
  w('The Canyons', 'Western', 'Deep Gulch: all Enemies are +1 Defense during the first turn of an Ambush. At the start of any Fight, every Hero may Recover a Grit on the D6 roll of 4+ each.', { lootNote: WASTES_LOOT }),
  w('Forbidden Fortress', 'Feudal Japan', 'No special effects.'),
  w('Haunted Castle', 'Feudal Japan', 'Spectral Apparitions: all Encounter cards that are Keyword Active gain the Keyword Ghost. Whenever a Ghost Encounter card is drawn, all Heroes take 2 Horror Hits. Braving the Night: whenever the Hero Party marker moves onto a Blood Spatter space of the Depth Track, every Hero may Recover a Grit on the D6 roll of 4+ each.', { as: 'Forbidden Fortress' }),
  w('Forest of the Dead', 'OtherWorld', 'Shadowy Realm: any time the Hold Back the Darkness roll is failed, every Hero takes 1 Horror Hit (or 2 Horror Hits if you are holding the Lantern). Heroes with Spirit 4 or higher are +1 Max Grit but -2 Sanity.'),
  w('Belly of the Beast', 'OtherWorld', 'Living World: as noted on the Map Cards, each Belly of the Beast Passage Map Tile triggers a Passage Encounter card on it when the Map Tile is placed.'),
  w('Fire Caves', 'Earth (Caverns of Cynder)', 'Heroes are -1 Corruption Resistance, but also +1 Max Grit and +1 to their max for any Ability Tokens they use. Whenever a Threat card is drawn, roll a D6. On the roll of 1, 2, or 3 add a Low Caverns of Cynder OtherWorld Threat as well.', { as: 'Caverns of Cynder', earth: EARTH }),
  w('Deep Forest', 'Earth (Forest of the Dead)', 'Whenever the Darkness moves one or more spaces on the Depth Track, every Hero may Recover a Grit on the D6 roll of 4+ each (no Re-rolls). If less than half the Heroes Recovered a Grit in this way, add a Growing Dread card to the stack.', { as: 'Forest of the Dead', earth: EARTH }),
  w('Island Castle', 'Earth (Forbidden Fortress)', 'Secret Panels: Ambushing Enemies are +1 on their To Hit rolls during their first Activation of a Fight. Also, each Map Tile may be Scavenged 1 extra time. Remote Island: once per turn, when a Hero draws a Gear card, they may choose to discard it and re-draw.', { as: 'Forbidden Fortress', earth: EARTH }),
  w('Dark Swamp', 'Earth (Swamps of Jargono)', 'Beast and Demon Enemies are +1 Combat. Heroes are +1 Damage on their Attacks against Beast and Demon Enemies. Heroes that are not on the same Map Tile as the Lantern are -1 on all of their Willpower rolls.', { as: 'Jargono', earth: EARTH }),
  // Scanned 30 December 2026. `printed` is the whole title on the card.
  w(SPANISH, 'Spanish', 'Abandoned Keep: Heroes roll 1 extra die when Scavenging in the Spanish Fort. The Dark Within: whenever the Hero Party marker crosses into a new Stage of the Depth Track, draw a Growing Dread card and add it to the stack.', { lootNote: 'Spanish Fort Loot deck.' }),
  w(VALLEY, 'OtherWorld (Spanish)', 'Sacred Valley: whenever the Hero Party marker crosses into a new Stage of the Depth Track, every Hero in the Swamps takes 1 Corruption Hit. Untold Riches: all Scavenge cards gain $10.', { printed: 'Swamps of Jargono - Valley of the Serpent Kings', lootNote: 'Spanish Fort Loot deck.' }),
  w(NORSE, 'Norse', "Dark Shadows: whenever the Darkness crosses into a new Stage of the Depth Track, every Hero takes D6 Horror Hits. Odin's Light: whenever the Hero Party crosses into a new Stage of the Depth Track, every Hero may Recover a Grit on the D6 roll of 4+.", { lootNote: 'Norse Loot deck.' }),
  w(LIBRARY, 'OtherWorld (Norse)', 'Data Collection: whenever a Depth Event is triggered, also add an Archive marker to the Depth Track. Knowledge Unbound: all Scavenge and Loot cards are worth +5 XP.', { printed: 'Targa Plateau - The Library', lootNote: 'Norse Loot deck.' }),
  w('Hexcrawl', 'Western (Overland)', 'Use Hexcrawl Overland/Terrain Encounters and Human Threats.', { noDraw: true }),
];
/** The World whose Map cards, Encounters, tiles and Depth Events are used. */
export const playsAs = (name) => WORLD_CARDS.find((c) => c.name === name)?.as || name;
/** The World whose Depth Events and Map Tiles it has. The Trederran Tunnels borrow those of the Mines, and nothing else. */
export const tilesOf = (name) => WORLD_CARDS.find((c) => c.name === name)?.tiles || playsAs(name);
export const worldCard = (name) => WORLD_CARDS.find((c) => c.name === name) || null;

/** The Worlds a random World card can lead to. */
export const drawableWorlds = (cards = WORLD_CARDS) => cards.filter((c) => !c.noDraw && includedWorld(c));

export default WORLD_CARDS;


// Optional campaign grouping; expand as needed.
export const WORLD_CARDS_BY_CAMPAIGN = {
  Default: WORLD_CARDS,
};

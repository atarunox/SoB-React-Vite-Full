// The Enemy Theme Adventure cards of the three 2025 Mission Packs, read off Bryan's scans of 31 December 2026. Used by adventureModes.js.
import { COBARRI_ENCOUNTERS, PROMETHEON_ENCOUNTERS } from './encounters/packEncounters.js';
const mode = (id, name, pack, enemy, few, deck, deckName, chance, rules) => ({
  id, name, pack, needs: [], traitAlways: true, ...(deck && { deck, deckName, ...(chance && { chance }) }),
  threat: { name, world: 'Mines', level: null, rules: '', enemies: [['1-2', few], ['3-4', 'Peril'], ['5-6', '6']].map(([heroes, quantity]) => ({ heroes, name: enemy, quantity, sheet: enemy })) },
  rules: [...(deck ? [[`${deckName} Encounters`, `Whenever you draw one or more Encounters, even in an OtherWorld, ${chance ? `roll a D6. On 1-${chance} also draw` : 'also draw'} one ${deckName} Encounter.`]] : []),
    ['Common Enemies', `Whenever a Threat card would be drawn, roll a D6. On 1-3 ${enemy} attack instead, with a Trait card.`], ...rules,
    ['Starting Heroes', 'A Hero who has never been on an Adventure may choose up to 3 starting Side Bag Tokens (at most 2 of the same).']],
});
export const MISSION_PACK_MODES = [
  mode('cobarri', 'Cobarri Adventure', 'Cobarri Headhunters', 'Cobarri Headhunters', 'D3+1', COBARRI_ENCOUNTERS, 'Cobarri', 3,
    [['Always Watching', 'Whenever a Passage Map Tile is placed, roll a D6 (no Grit). On 1 or 2, Ambush Attack! The Common Enemies.']]),
  mode('prometheon', 'Prometheon Adventure', 'Prometheon Defenders', 'Prometheon Defenders', 'D3', PROMETHEON_ENCOUNTERS, 'Prometheon', null,
    [['Time Distortion', 'Whenever 3 of a kind or more are rolled on any roll, flip those dice to their opposite face (1 and 6, 2 and 5, 3 and 4). If they are now lower, remove 1 of them. If higher, add 1 more die of that value. This happens before any Re-roll, and flipped dice do not cause another one.']]),
  mode('monarchy', 'Trederran Monarchy Adventure', 'Trederran Monarchy', 'Monarchy Iron Swords', 'D3+1', null, null, null,
    [['Scorched Earth', 'Whenever the Darkness moves onto a Growing Dread space, all Heroes take D6 Hits that do 2 Damage each. Whenever the Hero Party marker crosses into a new Stage of the Depth Track, all Heroes may draw a Loot card.']]),
];

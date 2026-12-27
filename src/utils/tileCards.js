// Finds the printed Map card and the cut-out tile for an explored tile.
import { MAP_DECKS } from '../data/maps/index.js';
import { TILE_PIECES, TILE_TURNS } from '../data/maps/tilePieces.js';

// Drawer draws store id, mission draws store key. Older saves may only have a name.
export function tileCard(row) {
  if (!row) return undefined;
  // Worlds without their own Map cards draw from the Mines deck.
  const mine = !row.world || row.world === 'City of the Ancients' || /\/maps\/mine\//.test(row.image || '');
  const deck = (mine ? null : MAP_DECKS[row.world]) || (mine ? MAP_DECKS.Mines : []);
  return deck.find((c) => c.id === (row.key || row.id)) || deck.find((c) => (row.image && c.image === row.image) || c.name === row.name);
}
export const tileImage = (row) => row?.image || tileCard(row)?.image || '';

// A tile without a picture is a plain square.
const PLAIN = { w: 4, h: 4, entry: [2, 4], spot: [2, 2], exits: [{ side: 'W', x: 0, y: 2, roll: '' }, { side: 'N', x: 2, y: 0, roll: '' }, { side: 'E', x: 4, y: 2, roll: '' }] };
/** { id, piece, turns } for an explored tile. `id` is null without a picture. */
export function pieceOf(row, turn = 0) {
  const card = tileCard(row);
  // Mines and Blasted Wastes both have a "cross_passage".
  const key = card && (MAP_DECKS['Blasted Wastes'].includes(card) ? 'bw_' : '') + card.id;
  const turns = TILE_TURNS[key];
  const id = turns ? turns[turn ? 1 : 0] : TILE_PIECES[key] ? key : null;
  return { id, piece: id ? TILE_PIECES[id] : PLAIN, turns: !!turns };
}
const FOLDER = { bw: 'blasted_wastes', cynder: 'cynder', jargono: 'jargono', canyon: 'canyon', ship: 'ship', targa: 'targa' };
export const pieceImage = (id) => `/assets/images/tiles/${id === 'cynder_ritual_room' ? 'mine' : FOLDER[id.split('_')[0]] || 'mine'}/${id}.webp`;

/**
 * Encounters that belong to tile n: [{ name, card, status, advanced }].
 * status: 'ready' is printed on the Map card and not played yet, 'play' is in force,
 * 'done' is over. The DM can set an advanced encounter by hand (`adv` in "fit:<n>").
 */
export function tileMarks(state, n) {
  const row = state?.mission?.tiles?.[n - 1];
  if (!row) return [];
  const plain = (s) => String(s || '').replace(/ \(Mine\)$/, '').trim().toLowerCase();
  const here = (state.mission.encounters || []).filter((e) => e.tile === n);
  const read = (json) => { try { return JSON.parse(json); } catch { return null; } };
  const out = here.filter((e) => e.activeCard).map((e) => ({ name: e.name, card: read(e.activeCard), status: 'play', advanced: false }));
  const name = row.advanced || row.advancedEncounter?.name || tileCard(row)?.advancedEncounter?.name;
  if (name) {
    const drawn = out.find((m) => plain(m.name) === plain(name)), set = state[`fit:${n}`]?.adv;
    const status = drawn ? 'play' : set || (here.some((e) => plain(e.name) === plain(name)) ? 'done' : 'ready');
    if (drawn) drawn.advanced = true; else out.push({ name, card: null, status, advanced: true });
  }
  return out;
}

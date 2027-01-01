// Finds the printed Map card and the cut-out tile for an explored tile.
import { MAP_DECKS } from '../data/maps/index.js';
import { twinOf } from './themes.js';
import { TILE_PIECES, TILE_TURNS } from '../data/maps/tilePieces.js';

const mineRow = (row) => !row.world || row.world === 'City of the Ancients' || /\/maps\/mine\//.test(row.image || '');
/** The Map deck a tile came from. Worlds without their own Map cards draw from the Mines deck. */
// A World printed twice (Jargono) looks in the other set last: the DM may have joined their decks.
const withTwin = (world) => (MAP_DECKS[world] && MAP_DECKS[twinOf(world)] ? [...MAP_DECKS[world], ...MAP_DECKS[twinOf(world)]] : MAP_DECKS[world]);
export const deckOf = (row) => (mineRow(row) ? null : withTwin(row.world)) || (mineRow(row) ? MAP_DECKS.Mines : []);

// Drawer draws store id, mission draws store key. Older saves may only have a name.
export function tileCard(row) {
  if (!row) return undefined;
  const deck = deckOf(row);
  return deck.find((c) => c.id === (row.key || row.id)) || deck.find((c) => (row.image && c.image === row.image) || c.name === row.name);
}
export const tileImage = (row) => row?.image || tileCard(row)?.image || '';

// A tile without a picture is a plain square.
const PLAIN = { w: 4, h: 4, entry: [2, 4], spot: [2, 2], exits: [{ side: 'W', x: 0, y: 2, roll: '' }, { side: 'N', x: 2, y: 0, roll: '' }, { side: 'E', x: 4, y: 2, roll: '' }] };
// The Entrance has no Map card. One Door leads on.
const ENTRANCE = { w: 4, h: 4, entry: [2, 4], spot: [2, 2], exits: [{ side: 'N', x: 2, y: 0, roll: '' }] };
/** { id, piece, turns } for an explored tile. `id` is null without a picture. */
export function pieceOf(row, turn = 0) {
  if (row?.key === 'start') return { id: null, piece: ENTRANCE, turns: 0 };
  const card = tileCard(row);
  // Mines and Blasted Wastes both have a "cross_passage".
  const key = card && (MAP_DECKS['Blasted Wastes'].includes(card) ? 'bw_' : '') + card.id;
  const turns = TILE_TURNS[key];
  const id = turns ? turns[Number(turn) % turns.length || 0] : TILE_PIECES[key] ? key : null;
  return { id, piece: id ? TILE_PIECES[id] : PLAIN, turns: turns?.length || 0 };
}
const FOLDER = { bw: 'blasted_wastes', cynder: 'cynder', jargono: 'jargono', canyon: 'canyon', ship: 'ship', targa: 'targa', fort: 'fortress', forest: 'forest', belly: 'belly', valley: 'valley', spanish: 'spanish', norse: 'norse', library: 'library' };
export const pieceImage = (id) => `/assets/images/tiles/${id === 'cynder_ritual_room' ? 'mine' : FOLDER[id.split('_')[0]] || 'mine'}/${id}.webp`;

// Encounters in play that let their tile be Scavenged more often, as printed.
// "+4" adds to the usual number. A test checks these against the cards.
export const SCAVENGE_TIMES = {
  'Lava Waterfalls': 5, 'Venting Steam': 3, Boneyard: 5, 'Bubbling Bog': 5, 'Martyrs for the Cause': 5, 'Flooded Passage': 3,
  'Acid Drips': 3, 'Buried Loot': 5, 'Fresh Salvage': '+4', 'Ocean of Bone': 5, 'Dark Stone Experiments': 5, 'Broken Barricades': '+3',
  'Bile Duct': '+2', 'Mucus Webs': '+2', 'Sacred Grounds': '+2',
};
/**
 * Scavenged markers on tile n: { done, max }. The revised rulebook (page 14) allows
 * 1 for 1-2 Heroes, 2 for 3-4 and 3 for 5-6, unless a card on the tile says more.
 */
export function scavenged(state, n, heroes = 1, extra = 0) {
  const usual = Math.min(3, Math.max(1, Math.ceil(heroes / 2)));
  const times = tileMarks(state, n).filter((m) => m.status === 'play').map((m) => SCAVENGE_TIMES[m.name.replace(/ \(Mine\)$/, '')]).filter(Boolean);
  const most = Math.max(usual, ...times.filter((t) => typeof t === 'number'));
  return { done: Math.max(0, Number(state?.[`fit:${n}`]?.scav) || 0), max: most + times.filter((t) => typeof t === 'string').reduce((a, t) => a + Number(t), extra) };
}

/** A Prospector with Eagle Eye may Scavenge each tile once more: 1 or 0. */
export const eagleEye = (posse = []) => (posse.some((h) => (h.selectedClassCard || h.classCard)?.id === 'eagle_eye') ? 1 : 0);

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
  const out = here.filter((e) => e.activeCard).map((e) => ({ name: e.name, card: read(e.activeCard), choice: e.choice ?? null, status: 'play', advanced: false }));
  const name = row.advanced || row.advancedEncounter?.name || tileCard(row)?.advancedEncounter?.name;
  if (name) {
    const drawn = out.find((m) => plain(m.name) === plain(name)), set = state[`fit:${n}`]?.adv;
    const status = drawn ? 'play' : set || (here.some((e) => plain(e.name) === plain(name)) ? 'done' : 'ready');
    if (drawn) drawn.advanced = true; else out.push({ name, card: null, status, advanced: true });
  }
  return out;
}

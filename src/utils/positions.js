// Which Map Tiles the Heroes, Enemies and Lantern are on.
// Tiles are numbered in the order they were explored: the first is 1.
//
// Each figure's place is its own field on the shared Adventure ("at:<id>"), so two
// phones moving two Heroes at once never undo each other. No saved place means the
// newest tile, so nobody has to be moved while the Posse stays together.
// A figure standing on the edge between two tiles is on both of them.
import { sameSavedValue } from './sameSavedValue.js';
import { survivors } from './battle.mjs';
import { isRealItem } from './items.js';
import { pieceOf } from './tileCards.js';
import { activeConditions, isDead } from './heroConditions.js';

const idOf = (h) => h?.id || h?.localId;
export const placeKey = (id, figure = null) => `at:${id}${figure == null ? '' : `:${figure}`}`;
export const linkKey = (tile) => `link:${tile}`;

export const tileCount = (state) => state?.mission?.tiles?.length || 0;
const valid = (state, list) => (Array.isArray(list) ? [...new Set(list)].filter((n) => Number.isInteger(n) && n >= 1 && n <= tileCount(state)) : []);

/** Tiles this Hero or Enemy group is on: usually one, two on an edge, none before the first tile. */
export function placeOf(state, id) {
  const saved = valid(state, state?.[placeKey(id)]);
  return saved.length ? saved : tileCount(state) ? [tileCount(state)] : [];
}
/** One figure of a group. It is with its group unless it was moved by itself. */
export function figurePlace(state, group, index) {
  const own = valid(state, state?.[placeKey(group.id, index)]);
  return own.length ? own : placeOf(state, group.id);
}
export function lanternPlace(state, posse) {
  const holder = lanternHolder(state, posse);
  return holder ? placeOf(state, idOf(holder)) : [];
}

/** Lower-numbered tiles this one is joined to. Normally the one explored just before it. */
export function linksOf(state, tile) {
  const saved = state?.[linkKey(tile)];
  if (Array.isArray(saved)) return valid(state, saved).filter((n) => n < tile);
  return tile > 1 ? [tile - 1] : [];
}
export const joined = (state, a, b) => a !== b && linksOf(state, Math.max(a, b)).includes(Math.min(a, b));
export const neighbours = (state, tile) => Array.from({ length: tileCount(state) }, (_, i) => i + 1).filter((n) => joined(state, n, tile));

/** 0 on the same tile, 1 on the next one, 2 further away. Null when nothing is placed yet. */
export function tilesApart(state, a, b) {
  if (!a.length || !b.length) return null;
  if (a.some((n) => b.includes(n))) return 0;
  return a.some((n) => b.some((m) => joined(state, n, m))) ? 1 : 2;
}

/** Move to a tile. `edge` keeps the tile it is on too, for a model across both. */
export function movePatch(state, id, tile, { edge = false, group = null, figure = null } = {}) {
  const here = figure == null ? placeOf(state, id) : figurePlace(state, group, figure);
  const from = edge && here.find((n) => joined(state, n, tile));
  const to = from ? [from, tile].sort((a, b) => a - b) : [tile];
  // Nothing saved means "with the Posse on the newest tile".
  const newest = figure == null && to.length === 1 && tile === tileCount(state);
  const patch = { [placeKey(id, figure)]: newest ? null : to };
  // Moving a whole group brings back figures that had been moved by themselves.
  if (group && figure == null) for (const key of Object.keys(state)) if (key.startsWith(placeKey(id) + ':') && state[key]) patch[key] = null;
  return patch;
}
// A map token represents just the figures on that tile. Only an explicit
// regroup may clear the independent positions of the rest of the pack.
export function moveFigures(state, group, indices, tile, edge = false) {
  const alive = survivors(group);
  if (!indices.length || indices.some(i => !alive.some(f => f.index === i))) throw Error('Figure changed');
  return Object.assign({}, ...indices.map(figure => movePatch(state, group.id, tile, {group,figure,edge})));
}

// Recompute both the affected keys and the destination. A group move can
// clear individual figures, and a changed doorway can invalidate an edge.
export function checkedMove(view, latest, makePatch, groupId) {
  const intended = makePatch(view);
  const patch = makePatch(latest);
  const keys = Object.keys(patch);
  if (groupId) keys.push(placeKey(groupId));
  if (!sameSavedValue(intended,patch) || keys.some(k=>!sameSavedValue(view[k],latest[k])))
    throw Error('Position changed');
  return patch;
}

export const gatherPatch = (state, ids, tile) => Object.assign({}, ...ids.map((id) => movePatch(state, id, tile)));

/**
 * A new tile is placed. It joins the tile most Heroes are on, and they go to it.
 * Anyone on another tile stays there.
 */
export function explorePatch(state, posse) {
  const newest = tileCount(state);
  if (!newest) return {};
  const at = new Map();
  const heroes = posse.filter((h) => !isDead(h));
  for (const h of heroes) for (const n of placeOf(state, idOf(h))) at.set(n, (at.get(n) || 0) + 1);
  const from = [...at].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? newest;
  const patch = { [linkKey(newest + 1)]: [from] };
  for (const h of heroes) {
    const here = placeOf(state, idOf(h));
    patch[placeKey(idOf(h))] = here.includes(from) ? null : here;
  }
  return patch;
}

/* ---------------- Light and Voices in the Dark ---------------- */

export function lanternOf(hero) {
  return Object.values(hero?.gear || {}).find((item) => item?.slot === 'Light Source' && item.id && !item.id.startsWith('empty-')) || null;
}
export function lanternHolder(state, posse = []) {
  const living = posse.filter((h) => !isDead(h));
  return living.find((h) => idOf(h) === state?.lanternBearerId) || living.find(lanternOf) || null;
}

const carries = (hero, name) => [...Object.values(hero?.gear || {}), ...(hero?.inventory || [])].some((i) => isRealItem(i) && i.name === name);
const says = (group, text) => survivors(group).length > 0 && abilityText(group).some((t) => text.test(t));
function abilityText(group) {
  const stats = group?.modifiedStats ?? group?.baseStats ?? {};
  return [...[].concat(stats.abilities ?? group?.baseStats?.abilities ?? []), ...(group?.eliteAbilityList ?? [])].map((a) => String(a?.text ?? a));
}

/** Horror Hits from Voices in the Dark for this Hero: 'D6', or as changed by a card. Null when immune. */
export function voicesHits(hero) {
  const names = activeConditions(hero).map((c) => c.name);
  if (names.includes('Glowing Skin')) return null;
  if (carries(hero, 'Hand Mirror')) return 'D3';
  return names.includes('Nyctophobia') ? '2D6' : 'D6';
}

/**
 * Does this Hero hear Voices in the Dark at the start of an Activation?
 * { hits, why } or null. Null too when nobody carries a light: the DM decides then.
 */
export function voicesFor(state, hero, posse, groups = []) {
  const here = placeOf(state, idOf(hero));
  const light = lanternPlace(state, posse);
  const hits = here.length && voicesHits(hero);
  if (!hits) return null;
  // Occultist: "All Heroes on the same Map Tile suffer Voices in the Dark, regardless of where the Old Lantern is."
  const caster = groups.find((g) => says(g, /heroes on the same map tile suffer voices in the dark/i)
    && survivors(g).some((f) => tilesApart(state, here, figurePlace(state, g, f.index)) === 0));
  if (caster) return { hits, why: `on the same tile as ${caster.name}` };
  const apart = tilesApart(state, here, light);
  if (apart == null) return null;
  // Creeping Shadows and Nyctophobia: the light only covers its own tile.
  const short = groups.some((g) => says(g, /light source only covers the map tile the lantern is on/i)) || activeConditions(hero).some((c) => c.name === 'Nyctophobia');
  return apart > (short ? 0 : 1) ? { hits, why: short ? 'not on the Lantern’s tile' : 'too far from the Lantern' } : null;
}

/** Matches: "Discard to ignore Voices in the Dark." Null when the Hero has none. */
export function spendMatches(hero) {
  const at = (hero?.inventory || []).findIndex((i) => isRealItem(i) && i.name === 'Matches');
  if (at < 0) return null;
  const item = hero.inventory[at];
  const qty = Number(item.quantity ?? item.qty) || 1;
  const field = item.quantity != null ? 'quantity' : 'qty';
  return { inventory: qty > 1 ? hero.inventory.map((i, n) => (n === at ? { ...i, [field]: qty - 1 } : i)) : hero.inventory.filter((_, n) => n !== at) };
}

/* ---------------- Fear, Terror and cards ---------------- */

/**
 * Is a Hero in reach of a group's Fear or Terror?
 * 'yes', 'no', or 'ask' when it depends on spaces, which only the table shows.
 */
export function horrorReach(state, hero, group, range) {
  if (range === 'all') return 'yes';
  const here = placeOf(state, idOf(hero));
  const near = survivors(group).map((f) => tilesApart(state, here, figurePlace(state, group, f.index))).filter((n) => n != null);
  if (!near.length) return 'ask';
  const apart = Math.min(...near);
  if (range === 'tile') return apart === 0 ? 'yes' : 'no';
  if (range === 'tileOrNext') return apart <= 1 ? 'yes' : 'no';
  // Fear needs the next space, which can be across the edge of a tile.
  return apart <= 1 ? 'ask' : 'no';
}

/**
 * Heroes a rule is about, when its text names a tile: { label, ids } or null.
 * `tile` is the tile the card is on. Only a starting pick, the DM can change it.
 */
export function heroesFor(text = '', state, posse, tile = null) {
  const on = (list) => posse.filter((h) => tilesApart(state, placeOf(state, idOf(h)), list) === 0).map(idOf);
  if (!tileCount(state)) return null;
  if (/not (?:currently )?on (?:the same map tile as the lantern|the lantern.s map tile)/i.test(text)) {
    const light = lanternPlace(state, posse);
    return light.length ? { label: 'Heroes away from the Lantern’s tile', ids: posse.map(idOf).filter((id) => !on(light).includes(id)) } : null;
  }
  if (/interior map tile/i.test(text)) return { label: 'Heroes not on an Interior Map Tile',
    ids: posse.map(idOf).filter((id) => !placeOf(state, id).some((n) => pieceOf(state.mission.tiles[n - 1]).piece.interior)) };
  if (!/\b(?:this|that) (?:map )?tile\b|\bthese \w* ?map tiles\b/i.test(text) || !/\bhero(?:es)?\b|\byou\b/i.test(text)) return null;
  const at = valid(state, [tile ?? tileCount(state)]);
  return at.length ? { label: `Heroes on tile ${at[0]}`, ids: on(at) } : null;
}

const HERE = /activation|end(?:s|ing)? (?:their|your|its) move|heroes on this map tile|each hero on this|while on this map tile/i;
/** Encounter rules still in play on a Hero's tile: [{ name, tile, text }]. */
export function tileRules(state, hero) {
  const here = placeOf(state, idOf(hero));
  const out = [];
  for (const e of state?.mission?.encounters || []) {
    if (!e.activeCard || !here.includes(e.tile)) continue;
    let card;
    try { card = JSON.parse(e.activeCard); } catch { continue; }
    const texts = [card.effect, card.effectText, ...[].concat(card.effects || [])].filter((t) => typeof t === 'string').flatMap((t) => t.split('\n'));
    for (const text of texts) if (HERE.test(text) && /this map tile/i.test(text)) out.push({ name: e.name, tile: e.tile, text: text.replace(/^- /, '') });
  }
  return out;
}

// Tile distance is guidance only. Exact range and line of sight are tabletop decisions.
/** Enemies split evenly between the closest standing Heroes: { heroId: [figure index] }. `first` gets the odd one. */
export function splitStrikes(state, group, posse, first, acted = []) {
  const up = posse.filter((h) => (h.currentHealth ?? 1) > 0 && (h.currentSanity ?? 1) > 0);
  const heroes = (up.length ? up : posse).slice().sort((a, b) => (idOf(b) === idOf(first)) - (idOf(a) === idOf(first)));
  const out = {}, choices = new Map();
  for (const h of heroes) for (const f of strikeOptions(state, group, h, acted)) if (!f.used) choices.set(f.index, [...(choices.get(f.index) || []), { id: idOf(h), distance: f.distance ?? 0 }]);
  for (const [index, list] of [...choices].sort((a, b) => a[0] - b[0])) {
    const near = Math.min(...list.map((o) => o.distance));
    const pick = list.filter((o) => o.distance === near).reduce((a, b) => ((out[b.id]?.length || 0) < (out[a.id]?.length || 0) ? b : a));
    (out[pick.id] ??= []).push(index);
  }
  return out;
}

export function strikeOptions(state, group, hero, used = []) {
  const here = placeOf(state, idOf(hero));
  return survivors(group).map(({index}) => {
    const on = figurePlace(state, group, index);
    return {index, on, distance:tilesApart(state, here, on), used:used.includes(index)};
  }).sort((a,b)=>Number(a.used)-Number(b.used) || a.distance-b.distance || a.index-b.index);
}

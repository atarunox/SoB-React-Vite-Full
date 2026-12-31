// Every item card the app knows, as one searchable list, and how the DM gives one to a
// Hero or takes one away. Entry: { key, name, kind, from, slot, text, card, token }.
// `token` ({ type, amount }) goes in the Side Bag instead of the inventory.
import { VOID_SECRETS } from '../data/items/dec28Cards.js';
import { gearCards } from '../data/items/gearCards.js';
import { mineArtifacts } from '../data/items/mineArtifacts.js';
import { otherWorldArtifacts } from '../data/items/otherWorldArtifacts.js';
import { personalItems } from '../data/items/personalItems.js';
import { STARTING_CARDS } from '../data/items/startingGear.js';
import { flattenTokens } from '../data/SidebagLibrary.js';
import { additionalCards } from './printedDecks.js';
import { equipItem, equippedItems, HANDS, isRealItem, newItem } from './items.js';
import { ANY, addCard, deckClass, deckOf, dropCard, newUid, owedDraws } from './heroDecks.js';
import { HERO_DECKS } from '../data/heroDecks.js';
import { sameSavedValue } from './sameSavedValue.js';
import { nextSideBag, tokenGrant } from './sideBag.js';

export const KINDS = ['Gear', 'Artifact', 'Town item', 'Side Bag Token', 'Personal Item', 'Starting gear', 'Void Secret'];

const flat = (v) => [v].flat(3).filter((x) => typeof x === 'string' && x.trim());
export const cardText = (c) => [...new Set([...flat(c.effects), ...flat(c.effect), ...flat(c.description), ...flat(c.text), ...flat(c.restrictions)])];
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘'"“”.]/g, '').replace(/[^a-z0-9+$]+/g, ' ').trim();

// Cards that only say to draw another card, or are done the moment they are drawn.
const isPointer = (c) => /^otherworld artifact\b/i.test(c.name);
// A shop also lists services, rituals and bounties. Those are not things to hold.
const SERVICE = /service|ritual|medical|bounty|gambling|combat|work|training|research|trade\b|saloon|entertainment/i;
const isGoods = (c) => !!c?.name && !SERVICE.test(c.category || '') && !SERVICE.test(c.type || '') &&
  (/gear|item|clothing|boost|transport|upgrade/i.test(c.type || '') || /token|clothing|hat|gear/i.test(c.category || '')) && !/scrap heap/i.test(c.name);
// "Gain 2 Hatchet Tokens" and then discard the card.
const oneUse = (c) => cardText(c).filter((t) => !/^gain \d+ .+ tokens?/i.test(t)).every((t) => /discard this card/i.test(t));

function entry(card, kind, from, token = null) {
  const text = cardText(card), slot = card.slot && card.slot !== 'None' ? card.slot : '';
  return { key: `${kind}:${from}:${card.id || card.name}`, name: card.name, kind, from, slot, text, card, token,
    find: { name: norm(card.name), all: norm([card.name, kind, from, slot, card.type, ...(card.tags || []), ...text].filter(Boolean).join(' ')) } };
}

/**
 * shops: [{ name, items }] of the Towns. scanned: { gear, artifact } saved from the scanner.
 * hexcrawl: also list the Hexcrawl's own cards.
 */
export function itemCatalog({ shops = [], scanned = {}, hexcrawl = false } = {}) {
  const list = [], tokens = new Map();
  const token = (name, from, card) => { const k = norm(name); if (!tokens.has(k)) tokens.set(k, entry({ ...card, id: null, name }, 'Side Bag Token', from, { type: name, amount: 1 })); };
  for (const t of flattenTokens()) token(t.name, 'Side Bag', { description: t.description });
  // A card can say "2 Bandage Tokens" for the Bandages in the bag.
  const inBag = (g) => ({ ...g, type: [...tokens.values()].find((t) => [norm(g.type), norm(g.type) + 's'].includes(norm(t.name)))?.name || g.type });
  const add = (cards, kind, from) => { for (const c of cards) if (c?.name && !isPointer(c)) {
    const grant = tokenGrant(c);
    list.push(entry(c, kind, from(c), grant && oneUse(c) ? inBag(grant) : null));
  } };
  add(gearCards.filter((c) => !c.unscanned && (hexcrawl || c.source !== 'Hexcrawl')), 'Gear', (c) => (c.source === 'Hexcrawl' ? 'Hexcrawl' : c.packId ? 'Optional pack' : c.gearHome ? c.gearHome + ' Gear deck' : c.feudal ? 'Fortress Gear deck' : 'Gear deck'));
  add(additionalCards(gearCards, scanned.gear || []), 'Gear', () => 'Scanned');
  add(mineArtifacts, 'Artifact', () => 'Mines');
  add(otherWorldArtifacts, 'Artifact', (c) => c.world || 'Other World');
  add(additionalCards([...mineArtifacts, ...otherWorldArtifacts], scanned.artifact || []), 'Artifact', (c) => c._world || 'Scanned');
  const sold = new Map();
  for (const { name, items } of shops) for (const c of items.filter(isGoods)) {
    const grant = tokenGrant(c);
    if (grant) token(grant.type, name, { effects: c.effects, description: c.description });
    // Two shops can sell the same thing.
    else { const same = norm(c.name) + '|' + cardText(c).map(norm).join('|'); if (!sold.has(same)) sold.set(same, entry(c, 'Town item', name)); }
  }
  list.push(...sold.values(), ...tokens.values());
  add(VOID_SECRETS, 'Void Secret', () => 'Void Secret');
  add(personalItems, 'Personal Item', () => 'Personal Items');
  add(STARTING_CARDS, 'Starting gear', () => 'Starting gear');
  // The same print can be in a deck twice.
  const seen = new Set(), print = (e) => [e.kind, e.from, e.slot, e.card.value, e.name, ...e.text].join('|');
  return list.filter((e) => !seen.has(print(e)) && seen.add(print(e))).sort((a, b) => a.name.localeCompare(b.name) || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
}

/** Every word has to be in the name, or start a word somewhere on the card. Names come first. */
export function searchItems(list, query, kind = '') {
  const q = norm(query), words = q.split(' ').filter(Boolean);
  const score = (f) => (f.name === q ? 0 : f.name.startsWith(q) ? 1 : ` ${f.name}`.includes(` ${q}`) ? 2 : words.every((w) => f.name.includes(w)) ? 3 : 4);
  return list.filter((e) => (!kind || e.kind === kind) && words.every((w) => e.find.name.includes(w) || ` ${e.find.all}`.includes(` ${w}`)))
    .map((e) => ({ e, s: q ? score(e.find) : 0 })).sort((a, b) => a.s - b.s).map((x) => x.e);
}

/* ---------------- Giving and taking away ---------------- */
const bagPatch = (hero, type, amount) => ({ sidebags: nextSideBag(hero, type, amount), sideBag: null, sideBagTokens: null });
export const bagOf = (hero) => nextSideBag(hero, '', 0);
const has = (hero, id) => [...(hero.inventory || []), ...Object.values(hero.gear || {})].some((i) => i?.id === id);

/** What one Hero gets: { token } or { item }, with an id of its own. */
export const gift = (e) => (e.deckCard ? { deckCard: { ...e.deckCard, uid: newUid() } } : e.token ? { token: e.token } : { item: newItem(e.card) });

export function givePatch(hero, { token, item, deckCard }) {
  if (!hero) return null;
  if (deckCard) {
    // It answers a draw the Hero is owed, if there is one.
    const owed = owedDraws(hero).find((d) => d.from.includes(deckCard.deck));
    return addCard(hero, owed?.key || ANY, deckCard.deck, { id: deckCard.id }, deckCard.uid);
  }
  if (token) return bagPatch(hero, token.type, token.amount);
  return has(hero, item.id) ? null : { inventory: [...(hero.inventory || []), item] };
}

/** Everything a Hero has: { where, item, slot } or { where, token }. */
export function belongings(hero) {
  if (!hero) return [];
  return [
    ...equippedItems(hero.gear).map(({ slot, item }) => ({ key: 'gear:' + slot, where: slot, slot, item, name: item.name })),
    ...(hero.inventory || []).map((item, i) => ({ key: `inv:${item?.id || i}:${i}`, where: 'Inventory', item, name: item?.name })).filter((x) => isRealItem(x.item)),
    ...bagOf(hero).items.map((t) => ({ key: 'bag:' + t.name, where: 'Side Bag', token: { type: t.name, amount: 1 }, name: t.name, qty: t.qty ?? 1 })),
  ].map((x) => ({ ...x, text: x.item ? cardText(x.item) : [], find: { name: norm(x.name), all: norm([x.name, x.where, ...(x.item ? [...cardText(x.item), ...(x.item.tags || [])] : ['token'])].join(' ')) } }));
}

/** Takes it away, worn or carried. Null when the Hero no longer has exactly that. */
export function takePatch(hero, { token, item, slot }) {
  if (!hero) return null;
  if (token) {
    const held = bagOf(hero).items.find((t) => norm(t.name) === norm(token.type));
    return held && (held.qty ?? 1) >= token.amount ? bagPatch(hero, held.name, -token.amount) : null;
  }
  const match = (x) => isRealItem(x) && sameSavedValue(x, item);
  if (!slot) {
    const index = (hero.inventory || []).findIndex(match);
    return index < 0 ? null : { inventory: hero.inventory.filter((_, i) => i !== index) };
  }
  if (!match(hero.gear?.[slot])) return null;
  const off = equipItem({ ...hero, inventory: [] }, slot, null);
  // Only the item itself comes off. Two-Handed, it was in both hands.
  return off && { gear: off.gear };
}

/** Undo of a gift: the Hero may have put it on in the meantime. */
export function ungivePatch(hero, { token, item, deckCard }) {
  if (deckCard) return hero && dropCard(hero, deckCard.uid);
  if (token || !hero) return takePatch(hero, { token });
  const worn = equippedItems(hero.gear).find((g) => g.item.id === item.id), carried = (hero.inventory || []).find((i) => i?.id === item.id);
  return worn ? takePatch(hero, worn) : carried ? takePatch(hero, { item: carried }) : null;
}

/** Undo of taking away: back where it was, or into the inventory when that place is taken. */
export function returnPatch(hero, { token, item, slot }) {
  const back = givePatch(hero, { token, item });
  if (!back || !slot) return back;
  const free = (item.twoHanded && HANDS.includes(slot) ? HANDS : [slot]).every((s) => !isRealItem(hero.gear?.[s]));
  return (free && item.id && equipItem({ ...hero, ...back }, slot, item.id)) || back;
}

/* ---------------- A stack of cards, by name ---------------- */
/**
 * Reads a list of card names (one on each line, or with ; between them) into rows of { name, options }.
 * "2x Pistol" is two rows. "Lucky Charm (Personal Item)" picks one kind when a name is on several cards.
 */
export function readStack(text, catalog) {
  const rows = [];
  for (const raw of String(text || '').split(/[\n;]+/)) {
    const m = /^\s*(?:(\d)\s*x\s+)?(.+?)\s*(?:\(([^)]+)\))?\s*$/i.exec(raw);
    if (!m || !norm(m[2])) continue;
    const named = (name) => catalog.filter((e) => e.find.name === norm(name)), whole = named(`${m[2]} ${m[3] || ''}`);
    let options = whole.length ? whole : named(m[2]);
    const kind = norm(m[3] || ''), only = kind && !whole.length ? options.filter((e) => norm(e.kind) === kind || norm(e.from) === kind || e.card.id === m[3]) : [];
    if (only.length) options = only;
    // The printed card comes before a Town shop's copy or starting gear of the same name.
    options = [...options].sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
    for (let i = 0; i < Math.min(9, Number(m[1]) || 1); i++) rows.push({ name: m[2].trim(), options });
  }
  return rows.slice(0, 80);
}
/** The Spells, Sermons, Tricks or Battle Tactics this Hero can hold, as entries for readStack. */
export const deckEntries = (hero) => (deckClass(hero)?.decks || []).flatMap((deck) => (HERO_DECKS[deck]?.cards || []).map((card) =>
  ({ ...entry(card, 'Hero deck', HERO_DECKS[deck].name), deckCard: { deck, id: card.id } })));
/** Which rows the Hero already has, copy for copy, so a second import adds nothing twice. */
export function alreadyHas(hero, rows) {
  const held = [...belongings(hero).filter((x) => x.item), ...deckOf(hero)].map((x) => norm(x.name));
  return rows.map((r) => { const at = held.indexOf(norm(r.options[0]?.name || r.name)); if (at < 0) return false; held.splice(at, 1); return true; });
}
/** Several gifts in one save, and the way back. */
export const giveAll = (hero, gifts) => { const next = gifts.reduce((h, g) => h && { ...h, ...givePatch(h, g) }, hero); return next && changed(hero, next); };
export function ungiveAll(hero, gifts) {
  let next = hero;
  for (const g of [...gifts].reverse()) { const patch = ungivePatch(next, g); if (!patch) return null; next = { ...next, ...patch }; }
  return changed(hero, next);
}
const changed = (a, b) => Object.fromEntries(Object.entries(b).filter(([k, v]) => v !== a[k]));

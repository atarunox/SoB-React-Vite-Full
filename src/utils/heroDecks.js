// A Hero's own Spells, Sermons, Tricks and Battle Tactics.
// Saved on the Hero: deckCards [{ uid, deck, id } or { uid, deck, own: {...} }], each with `from`,
// the draw it answers, and deckDraw while a draw waits for a choice.
import { NEMESIS_FURY } from '../data/legendHeroes.js';
import { DECK_CLASSES, DECK_UPGRADES, HERO_DECKS, newCardDecks } from '../data/heroDecks.js';
import { heroPool } from './heroPools.js';

export const ANY = 'extra';
const idOf = (h) => h?.id || h?.localId;
const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '').replace(/^sorceress$/, 'sorcerer');
const upgradeOf = (hero) => DECK_UPGRADES[(hero?.selectedClassCard || hero?.classCard)?.name];
const known = (deck, name) => HERO_DECKS[deck]?.cards.find((c) => c.name === name);

export function deckClass(hero) {
  const base = DECK_CLASSES[keyOf(hero?.heroClass)], up = upgradeOf(hero);
  if (!base) return up?.start ? up : null;
  return up ? { ...base, fixed: [...base.fixed, ...up.fixed] } : base;
}

/** Every card in the Hero's deck, with its text and numbers. */
export function deckOf(hero) {
  const cls = deckClass(hero);
  if (!cls) return [];
  // Vindictive Rage: every Gift costs 1 extra Favor.
  const dearer = (hero.nemesisFury || []).filter((n) => n === 1).length;
  return [
    ...cls.fixed.map(([deck, name]) => ({ ...(hero.deckNotes?.['fixed:' + name] || {}), ...known(deck, name), name, deck, uid: 'fixed:' + name, fixed: true })),
    ...(hero.deckCards || []).map((e) => ({ ...e.own, ...HERO_DECKS[e.deck]?.cards.find((c) => c.id === e.id), deck: e.deck, uid: e.uid, marks: e.marks, count: e.count, dice: e.dice, out: e.out }))
      .filter((c) => c.name).map((c) => (dearer && c.cost != null && c.deck.startsWith('gift') ? { ...c, cost: c.cost + dearer } : c)),
  ];
}

/** Draws this Hero is still owed: { key, from, draw, left, why }. */
export function owedDraws(hero) {
  const cls = deckClass(hero);
  if (!cls) return [];
  const have = (key) => (hero.deckCards || []).filter((e) => e.from === key).length;
  const rows = cls.start.map((s, i) => ({ key: 'start:' + i, from: s.from, draw: s.draw, keep: s.keep, why: 'Starting card' }));
  if (cls.slots) rows.push(...cls.slots((name) => (hero.upgradeTree || []).some((s) => s?.name === name), hero.deckCards || [], hero));
  for (const s of hero.upgradeTree || []) { const from = newCardDecks(s?.description); if (from) rows.push({ key: 'skill:' + s.name, from, draw: 2, keep: 1, why: s.name }); }
  return rows.map(({ keep, ...r }) => ({ ...r, left: keep - have(r.key) })).filter((r) => r.left > 0);
}
/** An extra card from Town, an Item or the DM. */
export const extraDraw = (hero) => ({ key: ANY, from: deckClass(hero)?.decks || [], draw: deckClass(hero)?.extra || 2, left: 1, why: 'Extra card' });

/** Cards still in that deck: not a starting card, and not with this Posse. */
export function deckPool(deck, posse) {
  const out = new Set(posse.flatMap((h) => [...(deckClass(h)?.fixed || []).map(([d, name]) => d + known(d, name)?.id), ...(h.deckCards || []).map((e) => e.deck + e.id), ...(h.deckDraw?.ids || []).map((id) => h.deckDraw.deck + id)]));
  return (HERO_DECKS[deck]?.cards || []).filter((c) => !c.starting && !out.has(deck + c.id));
}
const findDraw = (hero, key) => (key === ANY ? extraDraw(hero) : owedDraws(hero).find((d) => d.key === key));

/** Draw from a deck the app has. The drawn cards are saved, so leaving the page is no reroll. */
export function startDraw(hero, key, deck, posse, random = Math.random) {
  const want = findDraw(hero, key);
  if (!want || hero.deckDraw || !want.from.includes(deck)) return null;
  const pool = deckPool(deck, posse), ids = [];
  // Two cards still owed from one draw of three: a finished half leaves one fewer to see.
  const count = Math.min(pool.length, want.draw);
  while (ids.length < count) ids.push(pool.splice(Math.floor(random() * pool.length), 1)[0].id);
  return ids.length ? { deckDraw: { key, deck, ids, keep: Math.min(want.left, ids.length) } } : null;
}
/** A card as it is saved: Guided Hand comes with its dice, and Arthur's Library starts a Quest with 1 marker. */
export function newEntry(hero, deck, id, from, uid, random = Math.random) {
  const card = HERO_DECKS[deck].cards.find((c) => c.id === id);
  return { uid, deck, id, from, ...(card.stored ? { dice: Array.from({ length: card.stored }, () => 1 + Math.floor(random() * 6)) } : {}),
    ...(card.quest && (hero.upgradeTree || []).some((s) => s?.name === "Arthur's Library") ? { marks: 1 } : {}) };
}
export function keepDrawn(hero, ids, uid = newUid) {
  const draw = hero.deckDraw;
  if (!draw || ids.length !== draw.keep || new Set(ids).size !== ids.length || ids.some((id) => !draw.ids.includes(id))) return null;
  return { deckDraw: null, ...(draw.key === 'team' ? { teamDue: hero.teamDue - 1 } : {}), deckCards: [...(hero.deckCards || []), ...ids.map((id) => newEntry(hero, draw.deck, id, draw.key, uid()))] };
}
export const newUid = () => 'dc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const number = (v, max) => { const n = Math.floor(Number(v)); return v !== '' && v != null && Number.isFinite(n) && n >= 0 ? Math.min(max, n) : undefined; };
/** A card typed in from the table. Only the name is needed. */
export function ownCard(form) {
  const name = String(form.name || '').trim().slice(0, 60);
  if (!name) return null;
  const card = { name, cost: number(form.cost, 20), cast: number(form.cast, 30), xp: number(form.xp, 500), text: String(form.text || '').trim().slice(0, 900) || undefined, danger: form.danger ? true : undefined };
  return Object.fromEntries(Object.entries(card).filter(([, v]) => v !== undefined));
}
/** Add a card held at the table: { id } for one the app knows, or { own }. */
export function addCard(hero, key, deck, { id, own }, uid = newUid()) {
  const want = findDraw(hero, key);
  if (!want?.from.includes(deck) || !(own?.name || HERO_DECKS[deck].cards.some((c) => c.id === id))) return null;
  if (id && (hero.deckCards || []).some((e) => e.deck === deck && e.id === id)) return null;
  return { ...(key === 'team' ? { teamDue: hero.teamDue - 1 } : {}), deckCards: [...(hero.deckCards || []), id ? newEntry(hero, deck, id, key, uid) : { uid, deck, from: key, own }] };
}
export function editCard(hero, uid, own) {
  if (!own) return null;
  if (uid.startsWith('fixed:')) return { deckNotes: { ...hero.deckNotes, [uid]: own } };
  return (hero.deckCards || []).some((e) => e.uid === uid && e.own) ? { deckCards: hero.deckCards.map((e) => (e.uid === uid ? { ...e, own } : e)) } : null;
}
export function dropCard(hero, uid) {
  return (hero.deckCards || []).some((e) => e.uid === uid) ? { deckCards: hero.deckCards.filter((e) => e.uid !== uid) } : null;
}

/* ---- Using a card ---- */
const useKey = (uid) => 'deck:' + uid;
/** The turn or Fight a use belongs to, so the card is ready again in the next one. */
export function useStamp(card, { field, adventure }) {
  const fight = field?.groups?.length ? field.fightId : null;
  if (card.scope === 'fight') return fight != null ? `fight ${fight}` : 'now';
  if (card.scope === 'adventure') return adventure?.active ? 'mission ' + (adventure.mission?.id || '') : 'now';
  return fight != null ? `fight ${fight} turn ${field.turn?.round}` : adventure?.active ? `turn ${adventure.turn}` : 'now';
}
export const cardUsed = (hero, card, stamp) => hero.usedOnce?.[useKey(card.uid)] === stamp;
/** Pay for a card and mark it used. Null when it is used already or the tokens are not there. */
export function payFor(hero, card, spend, stamp) {
  const pool = heroPool(hero), cost = Math.max(0, Math.floor(Number(spend)) || 0);
  if ((card.discard || card.stays) && !heldCard(hero, card)) return null;
  if (card.passive || card.stored || card.out || cardUsed(hero, card, stamp) || (card.upToLevel && cost > (Number(hero.level) || 1)) || cost < (card.cost ?? 0) || (cost && (!pool || pool.value < cost))) return null;
  const paid = cost ? { [pool.field]: pool.value - cost } : {};
  // A Gift is used once. Its slot is empty until the next turn. An Owl Companion stays, outside the slot.
  if (card.discard) return { deckCards: hero.deckCards.filter((e) => e.uid !== card.uid), ...paid };
  if (card.stays) return { deckCards: hero.deckCards.map((e) => (e.uid === card.uid ? { ...e, from: 'stays', out: true } : e)), ...paid };
  return { usedOnce: { ...hero.usedOnce, ...(card.multi && (Number(hero.level) || 1) >= card.multi ? {} : { [useKey(card.uid)]: stamp }) }, ...paid };
}
export function spendMore(hero, amount) {
  const pool = heroPool(hero);
  return amount > 0 && pool?.value >= amount ? { [pool.field]: pool.value - amount } : null;
}
/** A new turn: every card is ready, and Faith, Mana and Magik come back. "Once per Fight" and "Once per Adventure" cards stay used. */
export function readyCards(hero) {
  const pool = heroPool(hero), fight = new Set(deckOf(hero).filter((c) => c.scope).map((c) => useKey(c.uid)));
  const usedOnce = Object.fromEntries(Object.entries(hero.usedOnce || {}).filter(([k, v]) => !k.startsWith('deck:') || (fight.has(k) && v !== 'now')));
  return { usedOnce, ...(pool?.refills ? { [pool.field]: pool.max } : {}) };
}
/** The casting roll: only the highest 2 dice count, and doubles there on a dangerous card cost a Corruption Hit. */
export function castResult(card, dice, add = 0) {
  const best = [...dice].sort((a, b) => b - a).slice(0, 2), total = best.reduce((a, b) => a + b, add);
  return { total, passed: card.cast == null ? null : total >= card.cast, short: card.cast == null ? 0 : Math.max(0, card.cast - total), doubles: best.length === 2 && best[0] === best[1] };
}

/**
 * Spirit Magik: assign the best dice, up to the Spell's Power Level. `*` Spells count each assigned die of
 * `each` or more instead of a total. Two or more unassigned 1s are a Darkness Surge.
 */
export function spiritResult(card, dice) {
  const sorted = [...dice].sort((a, b) => b - a), best = sorted.slice(0, card.power), rest = sorted.slice(card.power);
  const total = best.reduce((a, b) => a + b, 0), counted = card.cast === '*' ? best.filter((n) => n >= card.each).length : null;
  return { total, counted, assigned: best.length, passed: counted == null ? total >= card.cast : counted > 0, surge: rest.filter((n) => n === 1).length >= 2 };
}
/** Dark Stone Enhancement: discard 1 Dark Stone for 2 more dice, up to the Power Level times. */
export const enhance = (hero, card, already) => (already < (card.power || 0) && Number(hero.darkStone) >= 1 ? { darkStone: Number(hero.darkStone) - 1 } : null);
/** "First Time Cast per Adventure" (or each Fight) XP. Null when it was paid already. */
export function castXp(hero, card, times, adventure, stamp = null) {
  const key = 'deckxp:' + card.uid, mission = card.first === 'fight' ? /^fight .+?(?= turn |$)/.exec(stamp || '')?.[0] || null : adventure?.active ? 'mission ' + (adventure.mission?.id || '') : null;
  if (!card.xp || (card.first && mission && hero.usedOnce?.[key] === mission)) return null;
  return { xp: (Number(hero.xp) || 0) + card.xp * (card.per ? Math.max(0, times) : 1), ...(card.first && mission ? { usedOnce: { ...hero.usedOnce, [key]: mission } } : {}) };
}

/* ---- Greek Champion and Questing Knight ---- */
const editEntry = (hero, uid, change) => ({ deckCards: hero.deckCards.map((e) => (e.uid === uid ? { ...e, ...change(e) } : e)) });
// Resolve the card again inside the transaction. The open sheet may be stale.
function heldCard(hero, card) {
  return deckOf(hero).find(c => c.uid === card.uid && c.deck === card.deck && c.id === card.id && !c.out);
}
/** Once per turn, 1 Favor discards a Gift so the slot can refill. Beholden to No One: any time, and it Recovers a Grit instead. */
export function discardGift(hero, card, stamp, maxGrit = null) {
  if (!card.deck?.startsWith('gift') || !heldCard(hero, card)) return null;
  const deckCards = hero.deckCards.filter((e) => e.uid !== card.uid), grit = Number(hero.currentGrit) || 0;
  if (maxGrit != null) return { deckCards, currentGrit: Math.max(grit, Math.min(maxGrit, grit + 1)) };
  if (card.freeDrop) return { deckCards };
  const spent = spendMore(hero, 1);
  return spent && hero.usedOnce?.['deck:giftdrop'] !== stamp ? { deckCards, ...spent, usedOnce: { ...hero.usedOnce, 'deck:giftdrop': stamp } } : null;
}
/** Guided Hand: take one of its dice, once per turn. The Gift is discarded with the last one. */
export function takeStored(hero, card, at, stamp) {
  const latest = heldCard(hero, card);
  if (!latest || latest.dice?.[at] !== card.dice?.[at]) return null;
  card = latest;
  if (cardUsed(hero, card, stamp) || card.dice?.[at] == null) return null;
  const left = card.dice.filter((_, i) => i !== at);
  return { usedOnce: { ...hero.usedOnce, [useKey(card.uid)]: stamp }, ...(left.length ? editEntry(hero, card.uid, () => ({ dice: left })) : { deckCards: hero.deckCards.filter((e) => e.uid !== card.uid) }) };
}
const holds = (hero, name) => Object.values(hero.gear || {}).some((i) => i?.name === name);
/** Quest markers this Hero needs on a Knightly Quest. */
export function questNeed(hero, card) {
  if (!card.quest) return 0;
  const grail = (hero.deckCards || []).some((e) => e.id === 'grail-knight') ? 3 : 0;
  return Math.max(1, card.quest.need + (card.quest.level ? Number(hero.level) || 1 : 0) + grail - (holds(hero, "The Lady's Blessing") ? 1 : 0));
}
export function markQuest(hero, uid, by, field = 'marks') {
  const current = hero.deckCards?.find(e => e.uid === uid);
  if (!current) return null;
  const now = Number(current[field]) || 0;
  return now + by < 0 ? null : editEntry(hero, uid, () => ({ [field]: now + by }));
}
/** Quest of Valor: at the end of an Adventure, every 5 counted become a Quest marker. */
export function countIn(hero, uid) {
  const e = hero.deckCards?.find((x) => x.uid === uid);
  return e?.count ? editEntry(hero, uid, () => ({ count: 0, marks: (Number(e.marks) || 0) + Math.floor(e.count / 5) })) : null;
}
/** Hand in a finished Quest: this Hero's own numbers from the Reward are added, twice for a Grail Knight. */
export function finishQuest(hero, card) {
  card = heldCard(hero, card);
  if (!card?.quest || (Number(card.marks) || 0) < questNeed(hero, card)) return null;
  const times = (hero.deckCards || []).some((e) => e.id === 'grail-knight') ? 2 : 1, pay = card.quest.pay || {}, patch = { deckCards: hero.deckCards.filter((e) => e.uid !== card.uid), questsDone: [...(hero.questsDone || []), card.name] };
  const add = (n, keys, base) => { if (n) for (const k of keys) patch[k] = Number(hero[k] ?? base) + n * times; };
  add(pay.health, ['maxHealth', 'currentHealth'], 10); add(pay.sanity, ['maxSanity', 'currentSanity'], 10); add(pay.corruption, ['maxCorruption'], 5);
  return patch;
}
/** Divine Nemesis Fury rolls still owed: one at Hero Level 3 and one at Level 6. */
export const furyOwed = (hero) => (deckClass(hero)?.decks.includes('nemesis') ? Math.max(0, [3, 6].filter((n) => (Number(hero.level) || 1) >= n).length - (hero.nemesisFury || []).length) : 0);
export const addFury = (hero, n) => (furyOwed(hero) > 0 && NEMESIS_FURY[n - 1] ? { nemesisFury: [...(hero.nemesisFury || []), n] } : null);

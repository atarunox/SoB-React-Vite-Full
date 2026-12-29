// The One Shot mode: buying Bonus Upgrades at the start of a Turn, and taking them back at the end.
import { ONE_SHOT_CARDS, ONE_SHOT_LISTS, TOKEN_PRICE, priceText } from '../data/oneShot.js';
import { withPools } from './adventureEffects.js';
import { heroPool } from './heroPools.js';
import { worldOf } from './heroWorlds.js';
import { newItem } from './items.js';
import { normalizeConditionsObject } from './mergeConditions.js';
import { nextSideBag } from './sideBag.js';
import { stripOneShot } from './oneShotStrip.js';

export { stripOneShot, priceText };
const num = (v) => Number(v) || 0;
const idOf = (h) => h?.id || h?.localId;
export const oneShotOn = (state) => !!(state?.active && state.mission?.modes?.oneShot);
export const oneShotCard = (id) => ONE_SHOT_CARDS.find((c) => c.oneShot === id) || null;

/** The Bonus Upgrade List printed for this Hero's set. The players can pick another. */
export function listFor(heroClass) {
  const c = String(heroClass || '');
  const id = /viking/i.test(c) ? 'norse' : /conquistador/i.test(c) ? 'spanish' : { Western: 'west', 'Forbidden Fortress': 'japan' }[worldOf(c)];
  return ONE_SHOT_LISTS.find((l) => l.id === id) || ONE_SHOT_LISTS[0];
}

/** Everything a Hero bought: [{ id, name, card, where }]. */
export function owned(hero) {
  const out = [];
  const add = (thing, where) => { if (thing?.oneShot && oneShotCard(thing.oneShot)) out.push({ id: thing.id, name: thing.name, card: oneShotCard(thing.oneShot), where }); };
  const seen = new Set();
  for (const item of [...Object.values(hero?.gear || {}), ...(hero?.inventory || [])]) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id); add(item, 'item');
    for (const u of item.upgrades || []) add(u.card, item.name);
  }
  for (const c of normalizeConditionsObject(hero?.conditions).temporary) if (c && !c.shared) add(c, 'ability');
  return out;
}
/** How many more of this card the Party may buy. A discarded card can be bought again. */
export const leftInParty = (card, heroes) => Math.max(0, card.limit[1] - heroes.flatMap(owned).filter((o) => o.card.limit[0] === card.limit[0]).length);

const purse = (hero, kind) => {
  if (kind !== 'glory') return { field: kind, value: num(hero[kind]) };
  const pool = heroPool(hero);
  return pool?.name === 'Glory' ? pool : { field: null, value: 0 };
};
export const canPay = (hero, kind, n) => purse(hero, kind).value >= n;
const pay = (hero, kind, n) => { const p = purse(hero, kind); return p.field && p.value >= n ? { [p.field]: p.value - n } : null; };

const ability = (card, uid, extra) => ({ id: `${card.id}_${uid}`, type: 'Temporary', temporary: true, active: true, adventure: true, pools: true, oneShot: card.oneShot, name: card.name,
  effects: { ...card.gives }, effectText: card.effects.join(' '), ...extra });
const withAbility = (hero, condition) => {
  const conditions = normalizeConditionsObject(hero.conditions);
  return withPools(hero, { conditions: { ...conditions, temporary: [...conditions.temporary, condition] } });
};

/** For commitInventory with every Hero in the Party: { heroes: [patch or null] }, or null when it is not allowed. `item` is made before the call. */
export function buy(heroes, heroId, cardId, item, uid) {
  const card = oneShotCard(cardId), hero = heroes.find((h) => idOf(h) === heroId);
  if (!card || !hero || !leftInParty(card, heroes)) return null;
  const [[kind, n]] = Object.entries(card.price), paid = pay(hero, kind, n);
  if (!paid) return null;
  return { heroes: heroes.map((h) => {
    const mine = h === hero;
    if (card.kind === 'ability') return mine || card.all ? { ...(mine ? paid : {}), ...withAbility(h, ability(card, uid + idOf(h), mine ? {} : { shared: true })) } : null;
    return mine ? { ...paid, inventory: [...(h.inventory || []), item] } : null;
  }) };
}
export const makeItem = (cardId) => { const card = oneShotCard(cardId); return card.kind === 'ability' ? null : newItem(card); };

const bagOf = (hero) => { const bag = nextSideBag(hero, '', 0); return { ...bag, used: bag.items.reduce((n, t) => n + (Number(t.qty) || 1), 0) }; };
export const bagFull = (hero) => { const bag = bagOf(hero); return bag.used >= bag.capacity; };
/** One Starting Side Bag Token, bought or found. Null when the bag is full or the Hero cannot pay. */
export function buyToken(hero, token, kind) {
  const paid = pay(hero, kind, TOKEN_PRICE[kind]);
  return paid && !bagFull(hero) ? { ...paid, sidebags: nextSideBag(hero, token, 1) } : null;
}

/** Use up a Bonus Item or Ability. */
export function useUp(hero, id) {
  if (!owned(hero).some((o) => o.id === id)) return null;
  const conditions = normalizeConditionsObject(hero.conditions);
  if (conditions.temporary.some((c) => c?.id === id)) return withPools(hero, { conditions: { ...conditions, temporary: conditions.temporary.filter((c) => c?.id !== id) } });
  return { gear: Object.fromEntries(Object.entries(hero.gear || {}).filter(([, i]) => i?.id !== id)), inventory: (hero.inventory || []).filter((i) => i?.id !== id) };
}
export const annoxOwner = (heroes) => { for (const h of heroes) { const o = owned(h).find((x) => x.card.oneShot === 'amulet_of_annox'); if (o) return { hero: h, id: o.id }; } return null; };
/** Amulet of Annox: the KO'd Hero goes straight to healing 2D6. [down, owner], or [down] when they are the same Hero. */
export function annox(list, itemId) {
  const [down, holder = down] = list, gone = useUp(holder, itemId);
  if (!gone || down.ko) return null;
  const up = { ko: { how: 'amulet', both: false } };
  return { heroes: list.length > 1 ? [up, gone] : [{ ...gone, ...up }] };
}

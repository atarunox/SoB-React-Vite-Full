// The Heroic Effort deck of one Adventure: mission.modes.heroic = { on, hands: { heroId: [card ids] }, discard: [], last }.
import { HEROIC_EFFORTS, heroicCard } from '../data/heroicEfforts.js';
import { normalizeConditionsObject } from './mergeConditions.js';
import { isKO, tokenPatch } from './knockedOut.js';

const idOf = (h) => h?.id || h?.localId;
export const heroicOf = (state) => (state?.active && state.mission?.modes?.heroic) || null;
export const handOf = (heroic, heroId) => heroic?.hands?.[heroId] || [];
const level = (h) => Math.max(1, Number(h.level) || 1);

/** Struggle for Survival: why this Hero may draw 1 card at the start of the Adventure, or ''. */
export function struggling(hero, heroes) {
  const others = heroes.filter((h) => idOf(h) !== idOf(hero));
  if (level(hero) === 1) return 'Level 1';
  if (others.length && others.every((h) => level(h) - level(hero) >= 2)) return '2 or more Levels lower than all other Heroes';
  return hero.failedLast ? 'failed their last Mission' : '';
}
/** Up Against the World: cards for each Hero at the start of every Fight. */
export const perFight = (heroes) => (heroes.length === 1 ? 2 : heroes.length === 2 ? 1 : 0);

/** Draw for one Hero. The discards are shuffled back in when the deck is empty. Null when every card is in a hand. */
export function draw(heroic, heroId, random = Math.random) {
  const held = Object.values(heroic.hands || {}).flat();
  const pile = (gone) => { const out = [...gone]; return HEROIC_EFFORTS.flatMap((c) => Array(c.copies).fill(c.id)).filter((id) => { const at = out.indexOf(id); if (at < 0) return true; out.splice(at, 1); return false; }); };
  let deck = pile([...held, ...(heroic.discard || [])]), discard = heroic.discard || [];
  if (!deck.length) { deck = pile(held); discard = []; }
  if (!deck.length) return null;
  const id = deck[Math.floor(random() * deck.length)];
  return { ...heroic, discard, hands: { ...heroic.hands, [heroId]: [...handOf(heroic, heroId), id] } };
}
const without = (list, id) => { const at = list.indexOf(id); return list.filter((_, i) => i !== at); };
export function discard(heroic, heroId, id, played = null) {
  const hand = handOf(heroic, heroId);
  if (!hand.includes(id)) return null;
  return { ...heroic, hands: { ...heroic.hands, [heroId]: without(hand, id) }, discard: [...(heroic.discard || []), id], ...(played ? { last: played } : {}) };
}
const saveMode = (state, heroic) => ({ mission: { ...state.mission, modes: { ...state.mission.modes, heroic } } });
/** For commitInventory([], ...): several draws at once. `rolls` are random numbers made before the call. */
export function drawFor(state, heroIds, rolls) {
  let next = heroicOf(state);
  heroIds.forEach((id, i) => { next = next && draw(next, id, () => rolls[i]); });
  return next ? { heroes: [], town: saveMode(state, next) } : null;
}
/** For commitInventory([heroId], ...): play a card. `alone`: the only Hero in the Posse. */
export function play(hero, state, id, { alone = false, at = Date.now() } = {}) {
  const heroic = heroicOf(state), card = heroicCard(id), next = heroic && card && discard(heroic, idOf(hero), id, { card: id, hero: hero.name || 'Hero', at });
  if (!next) return null;
  let patch = null;
  if (card.ko) {
    if (!isKO(hero) || hero.ko) return null;
    patch = alone ? tokenPatch(hero) : { ko: { how: 'amulet', both: false } };
  }
  if (card.gives) {
    const conditions = normalizeConditionsObject(hero.conditions);
    patch = { conditions: { ...conditions, temporary: [...conditions.temporary, { id: `heroic_${id}_${at}`, type: 'Temporary', temporary: true, active: true, adventure: true, name: card.name, effects: { ...card.gives }, effectText: card.text + ' Remove this when that Fight ends.' }] } };
  }
  return { heroes: [patch], town: saveMode(state, next) };
}

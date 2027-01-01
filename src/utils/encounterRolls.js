// Dice the Heroes roll for an encounter on their own phones, digital or typed in from the table.
// On the shared Adventure as encounterRolls = { key, random, dice: { heroId: { dice, ... } } }, outside the Mission,
// so a roll never blocks something the DM is saving. The DM's "Apply" uses them in place of new ones.
import { promptOf } from './encounterVote.js';
import { isRealItem } from './items.js';

const keyOf = (prompt) => `${prompt.key}:${prompt.choice ?? ''}`;
const saved = (state, prompt) => (prompt && state?.encounterRolls?.key === keyOf(prompt) ? state.encounterRolls : {});
export const diceFor = (state, prompt) => saved(state, prompt).dice || {};
export const randomHero = (state, prompt) => saved(state, prompt).random || null;

function change(latest, prompt, recipe) {
  const now = promptOf(latest);
  if (!now || keyOf(now) !== keyOf(prompt)) throw Error('Encounter changed');
  const { random = null, dice = {} } = saved(latest, prompt);
  return { encounterRolls: { key: keyOf(prompt), random, dice, ...recipe({ random, dice }) } };
}
/** One Hero's roll. A second phone cannot replace it: only the DM can take it back, with null. */
export const rollPatch = (latest, prompt, id, entry, was = null) => change(latest, prompt, ({ dice }) => {
  if (entry && (dice[id]?.dice || null)?.join() !== (was?.dice || null)?.join()) throw Error('Already rolled');
  const { [id]: _old, ...rest } = dice;
  return { dice: entry ? { ...rest, [id]: entry } : rest };
});
/** The Random Hero is picked once, whoever taps first. */
export const randomPatch = (latest, prompt, id) => change(latest, prompt, ({ random }) => ({ random: random || id }));

/** Rolls for the card's test: { heroId: [dice] }. With one Hero chosen, only that Hero's count. */
export function givenDice(state, prompt, chosen = null) {
  if (!prompt?.spec) return {};
  return Object.fromEntries(Object.entries(diceFor(state, prompt)).filter(([id, r]) => r.test && (!chosen || id === chosen)).map(([id, r]) => [id, r.dice]));
}

/** Every Weight icon a Hero carries, as item names: one D6 each on cards such as A Dark Rift. */
export function weightIcons(hero) {
  const worn = [...new Map(Object.values(hero?.gear || {}).filter((i) => isRealItem(i)).map((i) => [i.uid || i.id || i.name, i])).values()];
  return [...worn, ...(hero?.inventory || []).filter((i) => isRealItem(i))]
    .flatMap((i) => Array(Math.max(0, Math.round(Number(i.weight) || 0)) * Math.max(1, Number(i.qty) || 1)).fill(i.name));
}

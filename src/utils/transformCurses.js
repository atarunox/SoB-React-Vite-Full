// Transformation Curses: Bitten, Zombie Bite and Curse of the Werewolf, and what
// the Hero turns into. Read off Bryan's cards of 28 December 2026.
// A Hero can only have one. It is kept in conditions.curse.
// These patches already hold the new Health and Sanity. Save them with updateHero(..., { atomic: true }).
import { normalizeConditionsObject } from './mergeConditions.js';
import { applyConditionMax, MUTATION_OWED } from './heroConditions.js';

const num = (v) => Number(v) || 0;
const LIMIT = 'Limit 1 Transformation Curse. If you would gain another, take 3 Corruption Hits instead.';
const infected = (form) => `The next time you would need to roll on the Mutation Chart, remove Corruption Points as normal, but instead you become a ${form} Hero. Until then, this may be removed as though it were an Injury or Madness. After that, it must be removed as a Curse. ${LIMIT}`;
/** The card a Hero gains first. */
export const CURSES = {
  Bitten: { form: 'Vampire', flavor: 'Those not lucky enough to be simply torn apart may find themselves bitten.', effectText: infected('Vampire') },
  'Zombie Bite': { form: 'Zombie', effectText: infected('Zombie') },
  'Curse of the Werewolf': { form: 'Werewolf', effectText: `Any time doubles are rolled to Hold Back the Darkness (even if KO’d), you must roll 2D6. If you roll less than the target number for the Hero Posse’s stage of the Depth Track, you Transform into a Werewolf Hero. If there are Enemies on the board, you may spend 2 Grit at the start of a turn to Transform (even if KO’d). Any time you would roll on the Mutation Chart, instead lose D3 Sanity permanently. ${LIMIT}` },
};
CURSES['Pig Hero'] = { form: 'Pig', instant: true, keywords: ['Animal', 'Pig'], effects: { Move: 2, Initiative: 2 }, rules: { setStats: { Defense: '5+', Willpower: '5+', 'Melee To-Hit': '5+', 'Ranged To-Hit': '5+' } },
  effectText: `Altered Animal Form: you may not equip or use any Items or Side Bag Tokens, other than Clothing – Torso, Shoulders and Hat.\n+2 Move and +2 Initiative, and gain Keyword Animal.\nYou may move through other models and automatically pass Escape tests.\nYour To Hit, Defense and Willpower are reduced to be no better than 5+.\nBreaking the Curse: spend a total of 3 Grit, over any number of turns. Whenever the Hero Party marker moves onto a Blood Spatter space on the Depth Track, make a Spirit 6+ test to change back. You also change back at the end of the Adventure, or if KO’d. ${LIMIT}` };
/** The back of the card. Health and Sanity are worked out when the Hero changes. */
export const FORMS = {
  Vampire: { name: 'Vampire Hero', keywords: ['Undead', 'Vampire'], effects: { Combat: 1, Agility: 1, Strength: 1 }, halfSanity: true, rules: { townCannotVisitChurch: true },
    effectText: 'Slipping into Madness: your base Sanity is reduced to half (rounding up).\nAltered Form: your base Health is doubled. +1 Combat, +1 Agility, +1 Strength, and gain Keyword Undead.\nLife Drain: when you kill an Enemy with a Melee Attack, Heal D3 Wounds. Any time the Hold Back the Darkness roll is failed, all other non-Vampire Heroes on your Map Tile take 1 Sanity Damage, ignoring Willpower, and you Heal that much Sanity Damage.\nBurns to the Touch: you may not use Holy Items or visit the Church (or Church Tent).' },
  Zombie: { name: 'Zombie Hero', keywords: ['Undead', 'Zombie'], effects: { Strength: 2, Move: -2 }, rules: { halve: ['Cunning', 'Initiative'], endurance: 3 },
    effectText: 'Shambling Dead: your Cunning and Initiative are reduced to half (rounding up), and you are -2 Move (minimum of 1).\nAltered Form: your base Health is doubled. Endurance (3), +2 Strength, and gain Keyword Undead.\nRotting Body: at the start of each Adventure, roll a D6 (no Grit). On 1 or 2, lose 1 Sanity permanently. On 3, lose 1 Health permanently.\nZombie Hunger: you must make an Escape 3+ test to move away from other Heroes (once per turn for each Hero). If failed, your move ends and that Hero takes 1 Hit that does a Bleeding marker instead of normal Damage.' },
  Werewolf: { name: 'Werewolf Hero', keywords: ['Beast', 'Animal', 'Werewolf'], effects: { Initiative: 3, Combat: 2 }, rules: { noItems: true, setStats: { Defense: '5+' } },
    effectText: 'Rampaging: your Defense becomes 5+ and you may not use Items or Side Bag Tokens.\nAltered Form: your base Health is doubled. +3 Initiative, +2 Combat, +2 Damage with Combat Hits, and gain Keyword Beast.\nSavage Rage: at the end of each turn, every other Hero adjacent to you takes 1 Hit that does D6+2 Damage.\nCalming Down: whenever you Catch Your Breath, you may change back. You will be KO’d if you have too many Wounds for your normal Health.' },
};

/** The Hero's curse: { name, form, turned, ... }, or null. */
export function curseOf(hero) {
  const list = normalizeConditionsObject(hero?.conditions).curse;
  return (Array.isArray(list) ? list : []).find((c) => c?.transform && !c.removed) || null;
}
const setCurse = (hero, card) => {
  const conditions = normalizeConditionsObject(hero.conditions);
  const others = (Array.isArray(conditions.curse) ? conditions.curse : []).filter((c) => !c?.transform);
  return { ...conditions, curse: card ? [...others, card] : others };
};
const woundsOf = (hero) => Math.max(0, num(hero.maxHealth) - num(hero.currentHealth));
/** Change the card. Wounds stay as they are, so more Health can stand a Hero up and less can knock one out. */
function swap(hero, card) {
  const next = applyConditionMax(hero, { ...hero, conditions: setCurse(hero, card) });
  const patch = { conditions: next.conditions, maxHealth: next.maxHealth, maxSanity: next.maxSanity, currentSanity: Math.min(num(next.maxSanity), num(hero.currentSanity)),
    currentHealth: Math.max(0, num(next.maxHealth) - woundsOf(hero)) };
  if (next.gearPools) patch.gearPools = next.gearPools;
  return patch;
}

/** Gain a curse card. Null when the Hero already has one: they take 3 Corruption Hits instead. */
export function curse(hero, name, id = globalThis.crypto?.randomUUID?.() ?? String(Date.now())) {
  const card = CURSES[name];
  if (!card || curseOf(hero)) return null;
  if (card.instant) return { conditions: setCurse(hero, { id: 'curse_' + id, type: 'Curse', name, transform: card.form, turned: true, keywords: card.keywords, effects: card.effects, rules: card.rules, effectText: card.effectText }) };
  return { conditions: setCurse(hero, { id: 'curse_' + id, type: 'Curse', name, transform: card.form, effectText: card.effectText }) };
}

/** Become the Vampire, Zombie or Werewolf Hero. */
export function transform(hero) {
  const now = curseOf(hero), form = FORMS[now?.transform];
  if (!form || now.turned) return null;
  const base = Math.max(1, num(hero.maxHealth) - num(hero.gearPools?.Health)), mind = Math.max(1, num(hero.maxSanity) - num(hero.gearPools?.Sanity));
  const patch = swap(hero, { ...now, name: form.name, turned: true, pools: true, keywords: form.keywords, rules: form.rules, effectText: form.effectText,
    effects: { ...form.effects, Health: base, ...(form.halfSanity ? { Sanity: -Math.floor(mind / 2) } : {}) } });
  // "If transforming from KO'd, stand back up with current Wounds, but no roll for Injury."
  if (num(hero.currentHealth) <= 0 && patch.currentHealth > 0) Object.assign(patch, { ko: null, chartRolls: (hero.chartRolls || []).filter((r) => !(r.source === 'Knocked out' && r.type === 'Injury')) });
  return patch;
}
/** A Werewolf Hero calms down. */
export function changeBack(hero) {
  const now = curseOf(hero);
  if (now?.turned && now.transform === 'Pig') return swap(hero, null);
  if (!now?.turned || now.transform !== 'Werewolf') return null;
  return swap(hero, { id: now.id, type: 'Curse', name: 'Curse of the Werewolf', transform: 'Werewolf', effectText: CURSES['Curse of the Werewolf'].effectText });
}
/** Spend 2 Grit to become a Werewolf in a Fight. */
export function rage(hero) {
  if (num(hero.currentGrit) < 2 || curseOf(hero)?.transform !== 'Werewolf') return null;
  const patch = transform(hero);
  return patch && { ...patch, currentGrit: num(hero.currentGrit) - 2 };
}
/** Any curse card is gone, in either form. */
export const cure = (hero) => (curseOf(hero) ? swap(hero, null) : null);

/** What a Mutation roll does to a cursed Hero instead: 'turn', 'sanity', or null for a normal roll. */
export function insteadOfMutation(hero) {
  const now = curseOf(hero);
  if (!now) return null;
  return now.transform === 'Werewolf' ? 'sanity' : now.turned ? null : 'turn';
}
/** Use up one owed Mutation roll. `lost` is the D3 for a Werewolf. */
export function mutationPatch(hero, lost = 0) {
  const how = insteadOfMutation(hero);
  if (!how) return null;
  const owed = (hero.mutations ?? []).findIndex((m) => m && m.name === MUTATION_OWED && !m.removed);
  const queue = hero.chartRolls || [], queued = queue.findIndex((r) => r.type === 'Mutation');
  const settled = owed >= 0 ? { mutations: hero.mutations.filter((_, i) => i !== owed) } : queued >= 0 ? { chartRolls: queue.filter((_, i) => i !== queued) } : { currentCorruption: 0 };
  if (how === 'turn') return { ...settled, ...transform(hero) };
  if (!(lost >= 1 && lost <= 3)) return null;
  const maxSanity = Math.max(1, num(hero.maxSanity) - lost);
  return { ...settled, maxSanity, currentSanity: Math.min(maxSanity, num(hero.currentSanity)),
    conditionNotes: [...(hero.conditionNotes || []), { id: 'maxchg_' + Date.now(), kind: 'MaxChange', stat: 'Max Sanity', delta: -lost, newMax: maxSanity, source: 'Curse of the Werewolf', ts: Date.now() }] };
}

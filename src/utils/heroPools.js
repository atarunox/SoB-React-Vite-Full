// Class tokens such as Fury, Ki and Mana: which one a Hero uses, how many they
// can hold, and where the current count is saved.
import { printedHero } from './heroCard.js';
import { CLASSIC_HEROES } from '../data/classicHeroes.js';
import { progressionEffects } from './progression.js';
import { collectGearMods } from './calculateStats.js';

// These are ready to spend at the start of each turn. The rest are earned, so they start at 0.
const REFILL = ['Mana', 'Faith', 'Magik'];
// The Gambler starts with all of it, but it does not come back each turn.
const STARTS_FULL = [...REFILL, 'Fortune'];
const PRINTED = /^(?:Max )?(Fury|Ki|Mana|Faith|Rage|Ambition|Favor|Fortune) (\d+)\.$/;

export const poolField = (name) => 'current' + name;

/** { name, field, value, max, refills }, or null for a class without tokens. */
export function heroPool(hero) {
  const lines = printedHero(hero?.heroClass)?.abilities || [];
  const printed = lines.map((line) => line.match(PRINTED)).find(Boolean);
  const card = (hero?.selectedClassCard || hero?.classCard)?.effects || {};
  const skills = [].concat(hero?.upgradeTree || []);
  // The Shaman's Magik is a number on the sheet, not a line of text.
  const shaman = printedHero(hero?.heroClass) === CLASSIC_HEROES['Dark Stone Shaman'];
  const name = printed?.[1] || (shaman ? 'Magik' : null) || (card['Max Mana'] ? 'Mana' : skills.some((s) => s?.name === "Sumo's Fury") ? 'Fury' : null);
  if (!name) return null;
  const stat = shaman ? 'Spirit Magik' : 'Max ' + name;
  const base = shaman ? CLASSIC_HEROES['Dark Stone Shaman'].special : printed ? Number(printed[2]) : name === 'Fury' ? 2 : 0;
  const max = [card, collectGearMods(hero.gear || {}), ...progressionEffects(hero)]
    .reduce((sum, e) => sum + (Number(e?.[stat]) || 0), base);
  const refills = REFILL.includes(name);
  const saved = hero[poolField(name)];
  const value = Number(saved ?? (STARTS_FULL.includes(name) ? max : 0)) || 0;
  return { name, field: poolField(name), max, refills, value: Math.max(0, Math.min(max, value)) };
}

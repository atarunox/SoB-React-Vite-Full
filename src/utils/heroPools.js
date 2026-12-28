// Class tokens such as Fury, Ki and Mana: which one a Hero uses, how many they
// can hold, and where the current count is saved.
import { printedHero } from './heroCard.js';
import { progressionEffects } from './progression.js';
import { collectGearMods } from './calculateStats.js';

// These are ready to spend at the start of each turn. The rest are earned, so they start at 0.
const REFILL = ['Mana', 'Faith'];
const PRINTED = /^(?:Max )?(Fury|Ki|Mana|Faith|Rage|Ambition|Favor) (\d+)\.$/;

export const poolField = (name) => 'current' + name;

/** { name, field, value, max, refills }, or null for a class without tokens. */
export function heroPool(hero) {
  const lines = printedHero(hero?.heroClass)?.abilities || [];
  const printed = lines.map((line) => line.match(PRINTED)).find(Boolean);
  const card = (hero?.selectedClassCard || hero?.classCard)?.effects || {};
  const skills = [].concat(hero?.upgradeTree || []);
  const name = printed?.[1] || (card['Max Mana'] ? 'Mana' : skills.some((s) => s?.name === "Sumo's Fury") ? 'Fury' : null);
  if (!name) return null;
  const stat = 'Max ' + name;
  const base = printed ? Number(printed[2]) : name === 'Fury' ? 2 : 0;
  const max = [card, collectGearMods(hero.gear || {}), ...progressionEffects(hero)]
    .reduce((sum, e) => sum + (Number(e?.[stat]) || 0), base);
  const refills = REFILL.includes(name);
  const saved = hero[poolField(name)];
  return { name, field: poolField(name), max, refills, value: Math.max(0, Number(saved ?? (refills ? max : 0)) || 0) };
}

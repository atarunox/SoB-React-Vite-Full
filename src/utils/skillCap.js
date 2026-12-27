// A basic Skill never goes above 6. When a permanent gain would push one over,
// the player puts the extra into another Skill instead.
import { progressionEffects } from './progression.js';

export const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck'];
export const MAX_SKILL = 6;

/** The Hero's own value: sheet, Upgrades and level rewards. Gear and conditions come and go, so they are left out. */
export const permanentSkill = (hero, stat) => (Number(hero?.stats?.[stat]) || 0)
  + progressionEffects(hero).reduce((sum, e) => sum + (typeof e[stat] === 'number' ? e[stat] : 0), 0);

/**
 * Move whatever goes over 6 into the Skills the player picked.
 * `swaps` is { Lore: 'Luck' }. `over` lists each full Skill with the ones that have room.
 */
export function capGains(hero, effects = {}, swaps = {}) {
  const out = { ...effects };
  const over = [];
  for (const stat of SKILLS) {
    const gain = effects[stat];
    if (typeof gain !== 'number' || gain <= 0) continue;
    const extra = Math.min(gain, permanentSkill(hero, stat) + gain - MAX_SKILL);
    if (extra <= 0) continue;
    if (gain === extra) delete out[stat]; else out[stat] = gain - extra;
    over.push({ stat, extra });
  }
  let ready = true;
  for (const row of over) {
    row.options = SKILLS.filter((s) => s !== row.stat && !over.some((o) => o.stat === s)
      && permanentSkill(hero, s) + (typeof out[s] === 'number' ? out[s] : 0) + row.extra <= MAX_SKILL);
    const pick = swaps[row.stat];
    if (row.options.includes(pick)) out[pick] = (typeof out[pick] === 'number' ? out[pick] : 0) + row.extra;
    else if (row.options.length) ready = false;
  }
  return { effects: out, over, ready };
}

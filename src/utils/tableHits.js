// Hits rolled with real dice. The DM types the damage, and this works out what gets through.
import { enemyDefense, starDefense } from './enemyDefense.js';
import { getDamageReduction, getEndurance, parsePlusTarget } from './combatResolution.js';
import { liveStats } from './eliteStats.js';
import { changeFigure, scoreBattle } from './battle.mjs';

/** What protects this Enemy, in the order it is used. */
export function protection(group, { defense, ...known } = {}) {
  const stats = liveStats(group), abilities = [...(stats.abilities || []), ...(group?.eliteAbilityList || [])].map((a) => String(a?.text ?? a));
  const rules = enemyDefense({ ...stats, abilities, name: group?.name }), armor = parsePlusTarget(stats.armor ?? rules.armor);
  const star = starDefense({ defense: stats.defense, abilities }, known), set = star ? defense ?? star.value : Number(stats.defense) || 0;
  return { star, unknown: set == null, defense: Math.max(0, set ?? 0), armor: Number.isFinite(armor) ? armor : null, cap: rules.endurance ?? getEndurance(abilities), reduction: rules.damageReduction ?? getDamageReduction(abilities) ?? 0,
    critDefense: rules.critDefense ?? 0, tough: rules.critImmune === true, toughText: rules.critImmune && rules.critImmune !== true ? rules.immuneText : '', covers: rules.cover ? [rules.cover] : rules.covers };
}
/** One hit: { damage, crit, ignores }. How many Wounds are left for Armor. */
export function hitWounds(hit, p) {
  const crit = hit.crit && !p.tough, soft = p.critDefense === 'half' ? Math.floor(p.defense / 2) : p.critDefense;
  const defense = hit.ignores ? 0 : crit ? Math.min(p.defense, soft) : p.defense;
  let wounds = Math.max(0, hit.damage - defense);
  if (wounds && p.reduction) wounds = Math.max(1, wounds - p.reduction);
  if (p.cap != null) wounds = Math.min(p.cap, wounds);
  return { defense, wounds };
}
export const toArmor = (hits, p) => hits.reduce((n, h) => n + hitWounds(h, p).wounds, 0);

/** The group after the Wounds, and the XP they are worth to this Hero. */
export function dealt(group, index, wounds, heroId) {
  const next = changeFigure(group, index, wounds, undefined, heroId || null);
  const score = (g) => { const r = (heroId && scoreBattle([g]).awards[heroId]) || {}; return [r.woundXP || 0, r.killXP || 0]; };
  const [w0, k0] = score(group), [w1, k1] = score(next);
  return { group: next, woundXP: w1 - w0, killXP: k1 - k0 };
}

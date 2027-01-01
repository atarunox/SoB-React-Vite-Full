// Level-up and Upgrade rewards, read from the printed text.
// A skill counts once it is saved with `applied: true`. The level chart is rolled
// on 2D6 when a Hero levels up, so levelTrack and levelBonuses are keyed by the
// result, 2 to 12, never by the level. A result counts once its bonus is { v: 2, effects }. Older saves had neither, and
// players may have added those numbers by hand, so they are never added silently.

import { factionOf } from '../data/factions.js';

const STATS = { agility: 'Agility', cunning: 'Cunning', spirit: 'Spirit', strength: 'Strength', lore: 'Lore', luck: 'Luck',
  initiative: 'Initiative', combat: 'Combat', move: 'Move', health: 'Health', 'max health': 'Health', maxhealth: 'Health',
  sanity: 'Sanity', 'max sanity': 'Sanity', maxsanity: 'Sanity', grit: 'Grit', 'max grit': 'Grit', maxgrit: 'Grit',
  'max fury': 'Max Fury', 'max ki': 'Max Ki', 'max favor': 'Max Favor', favor: 'Max Favor', honor: 'Max Honor', 'max strike': 'Max Strike', 'max rage': 'Max Rage', 'max ambition': 'Max Ambition', mana: 'Max Mana', faith: 'Max Faith', fortune: 'Max Fortune', 'max corruption': 'Max Corruption', 'corruption resistance': 'Max Corruption', 'spirit magik': 'Spirit Magik',
  'side bag capacity': 'Side Bag', 'side bag token capacity': 'Side Bag', defense: 'Defense', willpower: 'Willpower',
  armor: 'Armor', 'spirit armor': 'Spirit Armor', melee: 'Melee To-Hit', 'melee to hit': 'Melee To-Hit', 'melee to-hit': 'Melee To-Hit',
  ranged: 'Ranged To-Hit', 'ranged to hit': 'Ranged To-Hit', 'range to hit': 'Ranged To-Hit', 'ranged to-hit': 'Ranged To-Hit' };
const statOf = (s) => STATS[String(s).trim().toLowerCase()];

// "+1 Strength", "+D6 Health", "Melee To Hit 3+"
function parseOne(text) {
  const t = text.trim();
  const gain = t.match(/^\+(D\d+\+\d+|\d+|D\d+|Peril(?= Die ))(?: Die)?\s+(.+)$/i);
  if (gain) {
    const stat = statOf(gain[2]);
    return stat && { stat, amount: /^Peril/i.test(gain[1]) ? 'Peril' : /^D/i.test(gain[1]) ? gain[1].toUpperCase() : Number(gain[1]) };
  }
  const target = t.match(/^(.+?)\s+(\d\+)$/);
  const stat = target && statOf(target[1]);
  return stat ? { stat, amount: target[2] } : null;
}

/**
 * "+1 Lore or +1 Luck and +D6 Sanity" → [{ options: [...] }, ...]. One option is
 * picked from each part. "+D6 Health/Sanity (any mix)" → [{ mix: 'D6' }].
 * Returns null when any piece is not a stat, so nothing is half applied.
 */
export function parseReward(text) {
  const t = String(text ?? '').replace(/[.]\s*$/, '').trim();
  if (!t) return [];
  const mix = t.match(/^\+(\d+|D\d+|Peril(?= Die))(?: Die)?\s+Health\/Sanity \(any mix\)$/i);
  if (mix) return [{ mix: /^Peril/i.test(mix[1]) ? 'Peril' : /^D/i.test(mix[1]) ? mix[1].toUpperCase() : Number(mix[1]) }];
  const parts = [];
  for (const piece of t.split(/\s+and\s+|\s*,\s*/i)) {
    const options = piece.split(/\s+or\s+/i).map(parseOne);
    if (options.some((o) => !o)) return null;
    parts.push({ options });
  }
  return parts;
}

const single = (parts) => Object.fromEntries((parts || []).filter((p) => p.options?.length === 1).map((p) => [p.options[0].stat, p.options[0].amount]));

/** Permanent numbers from one Upgrade. Situational text is left to the player. */
export function skillEffects(skill) {
  if (!skill) return {};
  // Saved when a full Skill was swapped for another. See skillCap.js.
  if (skill.gained) return skill.gained;
  const out = {};
  for (const [k, v] of Object.entries({ ...skill.effects, ...skill.mods })) if (statOf(k)) out[statOf(k)] = v;
  const text = String(skill.description ?? '').trim();
  if (!Object.keys(out).length) {
    Object.assign(out, single(parseReward(skill.bonus)));
    // Some cards print the numbers in the text: "+1 Cunning and +1 Luck. Any time..."
    if (!skill.bonus) Object.assign(out, single(parseReward(text)), single(parseReward(text.split(/[.\n]/)[0])));
  }
  const bag = text.match(/^You may (?:now )?carry (?:up to 3 extra|an extra 3) Tokens in your Side Bag/i);
  if (bag) out['Side Bag'] = 3;
  return out;
}

// Total XP needed for levels 2 to 8.
const LEVEL_XP = [500, 1000, 2000, 3000, 4500, 6000, 8000];

/** Total XP for the Hero's next level, or null at the top level. */
export const nextLevelXp = (hero = {}) => {
  const level = Math.max(1, Number(hero?.level) || 1), need = LEVEL_XP[level - 1];
  if (need == null) return null;
  // Kharkarus Konfederacy: each Level costs its number x100 more. These are totals, so the extra adds up.
  let extra = 0;
  for (let n = 2; n <= level + 1; n++) extra += n * (factionOf(hero)?.levelXp || 0);
  return need + extra;
};
export const canLevelUp = (hero = {}) => nextLevelXp(hero) != null && (Number(hero?.xp) || 0) >= nextLevelXp(hero);

export const LEVEL_RESULTS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** Results this Hero already has. Each one can only be gained once. */
export const takenResults = (hero = {}) => LEVEL_RESULTS.filter((n) => hero.levelTrack?.[n] || hero.levelBonuses?.[n]);

/** 2D6, rolled again while the Hero already has the result. Null once all are taken. */
export function rollLevelResult(taken = [], d6 = () => 1 + Math.floor(Math.random() * 6)) {
  if (LEVEL_RESULTS.every((n) => taken.includes(n))) return null;
  const rerolled = [];
  for (;;) {
    const dice = [d6(), d6()];
    const result = dice[0] + dice[1];
    if (!taken.includes(result)) return { dice, result, rerolled };
    rerolled.push(result);
  }
}

/** What one chart result offers: parts to pick and roll, plus the printed text. */
export function levelParts(entry) {
  if (!entry) return [];
  const resist = /hold (\d) more Corruption Points/i.exec(entry.description || '');
  return [
    ...(parseReward(entry.bonus) ?? []), ...(parseReward(entry.extra) ?? []),
    ...Object.entries(entry.effects || {}).filter(([k]) => statOf(k)).map(([k, amount]) => ({ options: [{ stat: statOf(k), amount }] })),
    ...(entry.extraRoll ? [{ options: [{ stat: statOf(entry.extraRoll.stat), amount: entry.extraRoll.die }] }] : []),
    ...(resist ? [{ options: [{ stat: 'Max Corruption', amount: Number(resist[1]) }] }] : []),
  ];
}

/** Every counted bonus as a list of { stat: amount }. */
export function progressionEffects(hero = {}) {
  return [
    ...(Array.isArray(hero.upgradeTree) ? hero.upgradeTree : []).filter((s) => s?.applied === true).map(skillEffects),
    ...Object.values(hero.levelBonuses || {}).filter((b) => b?.v === 2).map((b) => b.effects || {}),
  ];
}

/** Chosen Upgrades from an older save whose printed numbers were never added. */
export function pendingSkills(hero = {}) {
  return (Array.isArray(hero.upgradeTree) ? hero.upgradeTree : []).filter((s) => {
    if (!s || s.applied) return false;
    const legacy = { ...s.effects, ...s.mods };
    const counted = new Set(Object.keys(legacy).filter((k) => !['Health', 'Sanity', 'Side Bag'].includes(statOf(k))).map(statOf));
    return Object.keys(skillEffects(s)).some((k) => !counted.has(k));
  });
}

/** "+1 Grit, Defense 3+" */
export const rewardText = (effects) => Object.entries(effects).map(([k, v]) =>
  typeof v === 'string' && v.endsWith('+') ? `${k} ${v}` : `${Number(v) < 0 ? '' : '+'}${v} ${k}`).join(', ');

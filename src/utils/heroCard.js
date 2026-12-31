// A Hero's printed numbers, and correcting Heroes made before the sheets were scanned.
import { ADVENTURE_HEROES } from '../data/adventureHeroes.js';
import { CLASSIC_HEROES, OLD_BASE } from '../data/classicHeroes.js';
import { FORTRESS_HEROES } from '../data/fortressHeroes.js';

export const CARD_REV = 2;
const SKILLS = ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck', 'Initiative', 'Combat'];
const MARKS = ['Ranged To-Hit', 'Melee To-Hit', 'Defense', 'Willpower'];
const keyOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^bandido$/, 'bandida').replace(/^usmarshall$/, 'usmarshal').replace(/^sorceress$/, 'sorcerer');
const ALL = { ...CLASSIC_HEROES, ...FORTRESS_HEROES, ...ADVENTURE_HEROES };
const nameFor = (heroClass) => Object.keys(ALL).find((k) => keyOf(k) === keyOf(heroClass));
export const printedHero = (heroClass) => ALL[nameFor(heroClass)] || null;

/** The sheet plus the starting Upgrade: { nums, marks }. */
function base(card, upgrade) {
  const e = upgrade?.effects || {};
  const num = (k) => Number(e[k]) || 0;
  const nums = Object.fromEntries(SKILLS.map((k) => [k, (k === 'Combat' ? card.combat : card.stats[k]) + num(k)]));
  Object.assign(nums, { Health: card.health, Sanity: card.sanity + (Number(upgrade?.extraSanity) || 0), 'Max Grit': card.maxGrit + num('Max Grit'), Move: (card.move || 0) + num('Move') });
  const marks = { 'Ranged To-Hit': e.rangedHit ?? e['Ranged To-Hit'] ?? card.toHit.ranged, 'Melee To-Hit': e['Melee To-Hit'] ?? e.meleeHit ?? card.toHit.melee, Defense: e.defense ?? card.defense, Willpower: card.willpower };
  return { nums, marks };
}
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

/** Everything a new Hero takes from the sheet and the starting Upgrade. */
export function newHeroBase(card, upgrade) {
  const { nums, marks } = base(card, upgrade);
  return { ...card, stats: { ...pick(nums, SKILLS), ...marks, ...(upgrade?.effects?.Armor ? { Armor: upgrade.effects.Armor } : {}) }, combat: nums.Combat,
    toHit: { ranged: marks['Ranged To-Hit'], melee: marks['Melee To-Hit'] }, defense: marks.Defense, willpower: marks.Willpower,
    maxGrit: nums['Max Grit'], Grit: nums['Max Grit'], move: nums.Move, health: nums.Health, sanity: nums.Sanity, cardRev: CARD_REV };
}

/** What the app gave this Hero when it was made. */
function oldBase(name, hero) {
  const upgrade = hero.selectedClassCard || hero.classCard, e = upgrade?.effects || {}, card = ALL[name], o = OLD_BASE[name];
  // Move and Max Grit from a starting Upgrade were never saved.
  const nums = Object.fromEntries(SKILLS.map((k, i) => [k, (o ? o[i] : k === 'Combat' ? card.combat : card.stats[k]) + (Number(e[k]) || 0)]));
  Object.assign(nums, { Health: o ? o[8] : card.health, Sanity: (o ? o[9] : card.sanity) + (Number(upgrade?.extraSanity) || 0), 'Max Grit': o ? o[10] : card.maxGrit, Move: 0 });
  return { nums, marks: { 'Ranged To-Hit': o ? o[12] : card.toHit.ranged, 'Melee To-Hit': o ? o[13] : card.toHit.melee, Defense: '4+', Willpower: '5+' }, special: o ? o[11] : card.special };
}
const nowOf = (h) => ({ ...Object.fromEntries(SKILLS.map((k) => [k, Number(h.stats?.[k])])), Health: Number(h.maxHealth ?? h.health), Sanity: Number(h.maxSanity ?? h.sanity),
  'Max Grit': Number(h.maxGrit ?? h.Grit ?? 2), Move: Number(h.move ?? 0), 'Ranged To-Hit': h.toHit?.ranged ?? h.stats?.['Ranged To-Hit'], 'Melee To-Hit': h.toHit?.melee ?? h.stats?.['Melee To-Hit'],
  Defense: h.stats?.Defense, Willpower: h.stats?.Willpower });

/**
 * For a Hero made before its sheet was scanned: { rows: [{ stat, from, to }], patch }.
 * Only the difference between the old and the printed number is applied, so level-ups,
 * Town rewards and changes made by hand stay. Null when there is nothing to correct.
 */
export function cardCorrection(hero) {
  const name = hero && (hero.cardRev || 0) < CARD_REV ? nameFor(hero.heroClass) : null;
  if (!name) return null;
  const card = ALL[name], now = nowOf(hero), old = oldBase(name, hero), next = base(card, hero.selectedClassCard || hero.classCard), to = {};
  for (const k of Object.keys(next.nums)) {
    const change = next.nums[k] - old.nums[k];
    if (change && Number.isFinite(now[k]) && now[k] !== next.nums[k]) to[k] = Math.max(['Move', 'Max Grit'].includes(k) ? 0 : 1, now[k] + change);
  }
  for (const k of MARKS) if (now[k] !== next.marks[k] && (now[k] == null || now[k] === old.marks[k])) to[k] = next.marks[k];
  const rows = Object.keys(to).map((stat) => ({ stat, from: now[stat] ?? '—', to: to[stat] })).filter((r) => r.from !== r.to);
  const text = card.abilities.join() !== [].concat(hero.abilities || []).join();
  if (!rows.length && !text) return null;
  const pool = (k, cur) => (k in to ? { ['max' + k]: to[k], ['current' + k]: Math.max(1, Math.min(to[k], (Number(cur) || 0) + to[k] - now[k])) } : {});
  const down = (k, cur) => (Number(cur) <= 0 ? { ...pool(k, cur), ...(k in to ? { ['current' + k]: 0 } : {}) } : pool(k, cur));
  const ranged = to['Ranged To-Hit'] ?? now['Ranged To-Hit'], melee = to['Melee To-Hit'] ?? now['Melee To-Hit'];
  return { name, rows, patch: { cardRev: CARD_REV, abilities: card.abilities, stats: { ...hero.stats, ...pick(to, [...SKILLS, ...MARKS].filter((k) => k in to)) },
    toHit: { ranged, melee }, defense: to.Defense ?? now.Defense, willpower: to.Willpower ?? now.Willpower,
    ...down('Health', hero.currentHealth), ...down('Sanity', hero.currentSanity),
    ...('Max Grit' in to ? { maxGrit: to['Max Grit'], Grit: to['Max Grit'] } : {}), ...('Move' in to ? { move: to.Move } : {}),
    ...(hero.special === old.special && old.special !== card.special ? { special: card.special } : {}) } };
}

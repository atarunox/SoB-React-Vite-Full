// src/utils/calculateStats.js
import { deckMods, HERO_DECKS } from '../data/heroDecks.js';
import { activeConditions, mutationsOf } from './conditionList.js';
import { progressionEffects } from './progression.js';
import { getConditionRules } from './conditionRules.js';
import { factionOf } from '../data/factions.js';
import { equippedItems } from './items.js';
import { collectModsFromItem } from './upgradeSlots.js';

// Treat Empty Slot etc as non-items
const isPlaceholder = (it) =>
  !it ||
  it.name === 'Empty Slot' ||
  /^empty-/i.test(String(it?.id || ''));

const toNumber = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// Canonicalize stat keys so "melee", "Melee To-Hit", "spiritarmor" etc line up
const canonStatKey = (raw = '') => {
  const s = String(raw).trim();
  const low = s.toLowerCase();
  const compact = low.replace(/[\s_-]+/g, '');

  // Common aliases / compact forms
  if (compact === 'melee' || compact === 'meleetohit') return 'Melee To-Hit';
  if (compact === 'ranged' || compact === 'rangedtohit') return 'Ranged To-Hit';
  if (compact === 'spiritarmor') return 'Spirit Armor';
  if (compact === 'maxcorruption') return 'Max Corruption';
  if (compact === 'maxgrit') return 'Grit';

  // Fallback: title-case words
  return s
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(?:^|\s)\S/g, (a) => a.toUpperCase());
};

// Threshold stats (X+ style, lower is better)
const THRESH_KEYS = new Set([
  'Melee To-Hit',
  'Ranged To-Hit',
  'Defense',
  'Willpower',
  'Armor',
  'Spirit Armor',
]);

const MIN_ONE = new Set(['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck', 'Initiative', 'Combat', 'Max Corruption']);

// Default thresholds if we have nothing else
const defaultThresholds = {
  'Melee To-Hit': '4+',
  'Ranged To-Hit': '4+',
  Defense: '4+',
  Willpower: '5+',
  Armor: '—',
  'Spirit Armor': '—',
};

// Base stats merged from hero + hero.stats
function mergeBaseStats(hero = {}) {
  const s = hero.stats || {};

  const base = {
    // Core 6
    Agility: s.Agility ?? s.agility ?? 2,
    Cunning: s.Cunning ?? s.cunning ?? 2,
    Spirit: s.Spirit ?? s.spirit ?? 2,
    Strength: s.Strength ?? s.strength ?? 2,
    Lore: s.Lore ?? s.lore ?? 2,
    Luck: s.Luck ?? s.luck ?? 2,

    // Initiative / Move / Combat
    Initiative: s.Initiative ?? s.initiative ?? hero.initiative ?? 4,
    Move: s.Move ?? s.move ?? hero.move ?? 0,
    Combat: s.Combat ?? s.combat ?? hero.combat ?? 1,

    // Pools
    Health:
      hero.maxHealth ??
      hero.health ??
      s.Health ??
      s.health ??
      0,
    Sanity:
      hero.maxSanity ??
      hero.sanity ??
      s.Sanity ??
      s.sanity ??
      0,
    Grit: hero.maxGrit ?? hero.Grit ?? s.Grit ?? s.grit ?? 2,

    // Max Corruption (numeric)
    'Max Corruption':
      hero.maxCorruption ??
      s['Max Corruption'] ??
      s.MaxCorruption ??
      5,
  };

  // Threshold-type stats (X+ format)
  base['Melee To-Hit'] =
    hero.toHit?.melee ??
    s['Melee To-Hit'] ??
    s.melee ??
    defaultThresholds['Melee To-Hit'];

  base['Ranged To-Hit'] =
    hero.toHit?.ranged ??
    s['Ranged To-Hit'] ??
    s.ranged ??
    defaultThresholds['Ranged To-Hit'];

  base.Defense =
    s.Defense ??
    s.defense ??
    hero.defense ??
    defaultThresholds.Defense;

  base.Willpower =
    s.Willpower ??
    s.willpower ??
    hero.willpower ??
    defaultThresholds.Willpower;

  base.Armor =
    s.Armor ??
    s.armor ??
    hero.armor ??
    defaultThresholds.Armor;

  base['Spirit Armor'] =
    s['Spirit Armor'] ??
    s.spiritArmor ??
    hero.spiritArmor ??
    defaultThresholds['Spirit Armor'];

  return base;
}

// Parse ["Armor +1", "Defense -1"] style arrays into { Armor: 1, Defense: -1 }
function parseEffectsList(effects = []) {
  const out = {};
  if (!Array.isArray(effects)) return out;

  for (const line of effects) {
    if (!line || typeof line !== 'string') continue;
    // e.g. "Armor +1", "Melee To-Hit +1"
    const m = line.match(/^\s*(.+?)\s*([+-]\d+)\s*$/);
    if (!m) continue;
    const stat = canonStatKey(m[1]);
    const delta = parseInt(m[2], 10);
    if (!Number.isFinite(delta)) continue;
    out[stat] = (out[stat] || 0) + delta;
  }

  return out;
}

function addMod(bucket, rawKey, delta) {
  const key = canonStatKey(rawKey);

  // Handle threshold string values like '5+' for Armor / Spirit Armor etc.
  if (typeof delta === 'string' && /^\d+\+$/.test(delta.trim())) {
    const newThresh = parseInt(delta, 10);
    const existing = bucket[key];
    if (typeof existing === 'string' && /^\d+\+$/.test(existing)) {
      // Keep the better (lower number) threshold
      const exNum = parseInt(existing, 10);
      if (newThresh < exNum) bucket[key] = delta.trim();
    } else {
      bucket[key] = delta.trim();
    }
    return;
  }

  const v = toNumber(delta, 0);
  if (!v) return;
  // Don't overwrite a threshold string with a numeric delta
  const existing = bucket[key];
  if (typeof existing === 'string' && /^\d+\+$/.test(existing)) return;
  bucket[key] = (toNumber(existing, 0)) + v;
}

/* ---------------------- collectors: gear/skills/conditions ---------------------- */

// Threshold mods ("Armor": "5+") are text, so keep them and add upgrade numbers.
function withUpgradeMods(item) {
  const text = Object.fromEntries(Object.entries(item.mods || {}).filter(([, v]) => typeof v !== 'number'));
  const total = collectModsFromItem({ ...item, mods: Object.fromEntries(Object.entries(item.mods || {}).filter(([, v]) => typeof v === 'number')) });
  return { ...total, ...text };
}

// Whole-line bonuses as cards print them, such as "+2 Move" or "+1 Max Grit."
const PRINTED = /^\s*([+-]\d+)\s+(Move|Escape|Combat|Initiative|Strength|Agility|Spirit|Luck|Lore|Cunning|Defense|Willpower|Health|Sanity|Max Grit|Corruption Resistance)\s*\.?\s*$/i;
const PRINTED_KEY = { 'max grit': 'Grit', 'corruption resistance': 'Max Corruption' };
const CAPACITY = /^\s*(?:While equipped, )?your Corruption Resistance is (increased|reduced) by (\d+)\s*\.?\s*$/i;
function printedLine(line) {
  const capacity = line.match(CAPACITY);
  if (capacity) return `Max Corruption ${/^i/i.test(capacity[1]) ? '+' : '-'}${capacity[2]}`;
  return line.replace(PRINTED, (_, n, stat) => `${PRINTED_KEY[stat.toLowerCase()] || stat} ${n}`);
}

/** Without the growing bonuses, so that one of them can ask for a finished Skill. */
const plainGear = (gear) => Object.fromEntries(Object.entries(gear || {}).map(([k, i]) => [k, i && { ...i, scale: null, upgrades: i.upgrades?.map((u) => ({ ...u, scale: null })) }]));
const icons = (i) => toNumber(i?.darkStone, 0) || (i?.darkStone === true ? 1 : 0);
/** Bonuses that grow with the Hero: { stat, per, max }. per: 'mutation', 'level', 'wounds' (one for every Level of Wounds), 'Spirit', or 'darkStoneIcon' (on worn Items and their Upgrades). */
function scaledMods(item, hero) {
  const level = Math.max(1, toNumber(hero.level, 1)), max = toNumber(hero.maxHealth, 0);
  const count = { mutation: mutationsOf(hero).length, level, wounds: Math.floor(Math.max(0, max - toNumber(hero.currentHealth, max)) / level) };
  if (item.scale.some((s) => s.per === 'Spirit')) count.Spirit = toNumber(calculateCurrentStats({ ...hero, gear: plainGear(hero.gear) }).stats.Spirit, 0);
  if (item.scale.some((s) => s.per === 'darkStoneIcon')) count.darkStoneIcon = equippedItems(hero.gear).reduce((n, { item: i }) => n + icons(i) + (i.upgrades || []).reduce((m, u) => m + icons(u), 0), 0);
  return item.scale.map(({ stat, per, max: top }) => [stat, Math.min(top ?? Infinity, count[per] || 0)]);
}

export function collectGearMods(gearObj = {}, hero = null) {
  const bucket = {};
  const faction = hero && factionOf(hero);
  if (faction) {
    for (const [k, v] of Object.entries(faction.mods || {})) addMod(bucket, k, v);
    const mutations = mutationsOf(hero).length;
    if (faction.healthPerMutation && mutations) addMod(bucket, 'Health', faction.healthPerMutation * mutations);
  }
  if (hero) for (const mods of deckMods(hero)) for (const [k, v] of Object.entries(mods)) addMod(bucket, k, v);
  // A Werewolf Hero may not use Items.
  if (hero && getConditionRules(hero).noItems) return bucket;
  // A two-handed item sits in both hands but only counts once.
  for (const { item } of equippedItems(gearObj)) {
    if (isPlaceholder(item)) continue;
    if (hero) for (const s of [item, ...(item.upgrades || [])]) if (Array.isArray(s.scale)) for (const [k, v] of scaledMods(s, hero)) addMod(bucket, k, v);
    const it = item.upgrades?.length ? { ...item, mods: withUpgradeMods(item) } : item;

    // Explicit mods object (preferred)
    if (it.mods && typeof it.mods === 'object' && !Array.isArray(it.mods)) {
      for (const [k, v] of Object.entries(it.mods)) {
        addMod(bucket, k, v);
      }
    }

    // effects as array of strings
    if (Array.isArray(it.effects)) {
      // Printed cards also use "+2 Move". Only accept standalone stat
      // bonuses and never duplicate an explicit modifier on the same card.
      // Combat printed on a Free Attack is for that attack, not for the Hero.
      const free = it.effects.some(line => /^\s*free attack/i.test(line));
      for (const line of it.effects) {
        const armor = typeof line === 'string' && line.match(/^\s*((?:Spirit )?Armor) ([2-6]\+)\s*\.?\s*$/i);
        if (armor && !Object.keys(it.mods || {}).some(key => canonStatKey(key) === canonStatKey(armor[1]))) addMod(bucket, armor[1], armor[2]);
      }
      const lines = it.effects.filter(line => !(free && /^\s*\+\d+\s+Combat\s*\.?\s*$/i.test(line)));
      const eff = parseEffectsList(lines.map(line => typeof line === 'string' ? printedLine(line) : line));
      for (const [k, v] of Object.entries(eff)) {
        if (Object.keys(it.mods || {}).some(key => canonStatKey(key) === k)) continue;
        addMod(bucket, k, v);
      }
    }

    // effects as object { Stat: +1, ... }
    if (it.effects && !Array.isArray(it.effects) && typeof it.effects === 'object') {
      for (const [k, v] of Object.entries(it.effects)) {
        addMod(bucket, k, v);
      }
    }
  }
  return bucket;
}

const ARMS = ['Hand Weapon', 'Bow', 'Gun'];
/** A Camp with its forge at Level IV: +1 Health for every worn Item with an Upgrade on it that is not a weapon. */
const forgedHealth = (hero) => ([].concat(hero?.conditions?.permanent || []).some((c) => c?.forged && !c.removed)
  ? new Set(Object.values(hero.gear || {}).filter((i) => i?.upgrades?.length && ![i.slot, ...(i.tags || [])].some((t) => ARMS.includes(t))).map((i) => i.id)).size : 0);

/** Max Health and Sanity from worn gear. applyConditionMax saves it into the hero and notes it in `gearPools`. */
const hasUpgrade = (hero, name) => (Array.isArray(hero?.upgradeTree) ? hero.upgradeTree : []).some((s) => s?.applied === true && s.name === name);
/** Everything the Hero carries, each Item once. A two-handed Item fills both hands. */
const carried = (hero) => [...new Map([...Object.values(hero?.gear || {}), ...(Array.isArray(hero?.inventory) ? hero.inventory : [])].filter((i) => i?.name && !isPlaceholder(i)).map((i, n) => [i.id ?? n, i])).values()];
const isA = (item, tag) => [item.slot, ...(item.tags || [])].includes(tag);
/** Soldier, Armed to the Teeth: +2 Health for each Gun and Hand Weapon carried (max 10). Enforcer, Confidence: +1 Sanity for each Tattoo. */
const armedHealth = (hero) => (hasUpgrade(hero, 'Armed to the Teeth') ? Math.min(10, 2 * carried(hero).filter((i) => isA(i, 'Gun') || isA(i, 'Hand Weapon')).length) : 0);
const tattooSanity = (hero) => (hasUpgrade(hero, 'Confidence') ? carried(hero).filter((i) => isA(i, 'Tattoo') || /\btattoo/i.test(i.name)).length : 0);
export function gearPools(hero) {
  const mods = collectGearMods(hero?.gear || {}, hero);
  return { Health: toNumber(mods.Health) + forgedHealth(hero) + armedHealth(hero), Sanity: toNumber(mods.Sanity) + tattooSanity(hero) };
}

function collectSkillMods(hero = {}) {
  const bucket = {};
  const list = Array.isArray(hero.upgradeTree) ? hero.upgradeTree : [];

  // Health, Sanity and Side Bag size are saved into the hero when chosen.
  for (const effects of progressionEffects(hero)) for (const [k, v] of Object.entries(effects))
    if (!['Health', 'Sanity', 'Side Bag'].includes(k)) addMod(bucket, k, v);

  for (const skill of list) {
    if (!skill || typeof skill !== 'object' || skill.applied === true) continue;

    if (skill.mods && typeof skill.mods === 'object' && !Array.isArray(skill.mods)) {
      for (const [k, v] of Object.entries(skill.mods)) {
        addMod(bucket, k, v);
      }
    }

    if (Array.isArray(skill.effects)) {
      const eff = parseEffectsList(skill.effects);
      for (const [k, v] of Object.entries(eff)) {
        addMod(bucket, k, v);
      }
    }

    if (skill.effects && !Array.isArray(skill.effects) && typeof skill.effects === 'object') {
      for (const [k, v] of Object.entries(skill.effects)) {
        addMod(bucket, k, v);
      }
    }
  }

  // A Ninja Clan card gives a Skill point.
  for (const e of hero.deckCards || []) if (e?.deck === 'clan') for (const [k, v] of Object.entries(HERO_DECKS.clan.cards.find((c) => c.id === e.id)?.mods || {})) addMod(bucket, k, v);

  return bucket;
}

function collectConditionMods(hero = {}) {
  const bucket = {};
  const list = activeConditions(hero);

  // Extra keys that may hold numeric stat deltas on a condition
  const COND_MOD_KEYS = [
    'modifiers',
    'statMods',
    'statModifiers',
    'statChanges',
    'stat_changes',
    'stats',
  ];

  for (const c of list) {
    if (!c || typeof c !== 'object') continue;
    if (c.removed || c.active === false) continue;

    // Explicit mods
    if (c.mods && typeof c.mods === 'object' && !Array.isArray(c.mods)) {
      for (const [k, v] of Object.entries(c.mods)) {
        addMod(bucket, k, v);
      }
    }

    // Other possible mod containers
    for (const key of COND_MOD_KEYS) {
      if (c[key] && typeof c[key] === 'object' && !Array.isArray(c[key])) {
        for (const [k, v] of Object.entries(c[key])) {
          addMod(bucket, k, v);
        }
      }
    }

    // effects as array of strings
    if (Array.isArray(c.effects)) {
      const eff = parseEffectsList(c.effects);
      for (const [k, v] of Object.entries(eff)) {
        addMod(bucket, k, v);
      }
    }

    // effects as object { Stat: +1, ... }
    if (c.effects && !Array.isArray(c.effects) && typeof c.effects === 'object') {
      for (const [k, v] of Object.entries(c.effects)) {
        // Chart changes to these are saved in maxHealth and maxSanity.
        if ((c.fromChart || c.pools) && (k === 'Health' || k === 'Sanity')) continue;
        addMod(bucket, k, v);
      }
    }
  }

  const rules = getConditionRules(hero);
  if (rules.gainArmor4Plus) addMod(bucket, 'Armor', '4+');
  if (rules.corruptionCapacityDelta) addMod(bucket, 'Max Corruption', rules.corruptionCapacityDelta);
  return bucket;
}

/* --------------------------- apply deltas onto base --------------------------- */

function applyDeltas(base, { gear = {}, skills = {}, conditions = {} }) {
  const out = { ...base };

  const buckets = [
    { name: 'gear', data: gear },
    { name: 'skills', data: skills },
    { name: 'conditions', data: conditions },
  ];

  const parseThreshNum = (txt) => {
    if (typeof txt !== 'string') return null;
    const m = txt.trim().match(/^(\d+)\+$/);
    if (!m) return null;
    return Number(m[1]);
  };

  for (const { name, data } of buckets) {
    for (const [rawKey, rawVal] of Object.entries(data || {})) {
      const key = canonStatKey(rawKey);
      const v = toNumber(rawVal, 0);

      if (THRESH_KEYS.has(key)) {
        // Check if rawVal is an absolute threshold string like '5+'
        const rawThresh = parseThreshNum(typeof rawVal === 'string' ? rawVal : '');

        const current = out[key] ?? defaultThresholds[key] ?? '—';
        const curText = typeof current === 'string' ? current : String(current);
        const curNum = parseThreshNum(curText);

        if (rawThresh != null) {
          // Absolute threshold from gear/skill/condition (e.g. Armor '5+')
          // Take the better (lower number) of current and new
          if (curNum != null) {
            out[key] = `${Math.min(curNum, rawThresh)}+`;
          } else {
            out[key] = `${rawThresh}+`;
          }
        } else if (curNum != null) {
          // v is a delta: +1 makes 4+ -> 3+
          const improved = Math.max(2, curNum - v);
          out[key] = `${improved}+`;
        } else {
          // No base threshold yet.
          if (Number.isFinite(v) && v >= 2 && v <= 6) {
            // Treat as an absolute threshold (e.g. Armor: 4 => "4+")
            out[key] = `${v}+`;
          } else if (Number.isFinite(v) && v !== 0) {
            // Treat as improvement from a 6+ worst-case base
            const improved = Math.max(2, 6 - v);
            out[key] = `${improved}+`;
          } else if (typeof rawVal === 'string') {
            out[key] = rawVal;
          }
        }
      } else {
        // Normal numeric stat: add deltas
        const cur = toNumber(out[key], 0);
        out[key] = cur + v;
        // Charts say "minimum of 1".
        if (name === 'conditions' && v < 0 && MIN_ONE.has(key)) out[key] = Math.max(Math.min(cur, 1), out[key]);
      }
    }
  }

  return out;
}

/* ----------------------------- public entry point ---------------------------- */

// Backwards-compatible calculateCurrentStats:
// - Returns a flat object with stat totals: result.Defense, result.Armor, etc.
// - Also provides result.stats (same map) and result.breakdown (base/gear/skills/conditions).
export function calculateCurrentStats(hero = {}) {
  const base = mergeBaseStats(hero);
  const gear = collectGearMods(hero.gear || {}, hero);
  // The part already saved in maxHealth and maxSanity must not count twice.
  for (const pool of ['Health', 'Sanity']) {
    const left = toNumber(gear[pool]) - toNumber(hero.gearPools?.[pool]);
    if (left) gear[pool] = left; else delete gear[pool];
  }
  const skills = collectSkillMods(hero);
  const conditions = collectConditionMods(hero);

  const stats = applyDeltas(base, { gear, skills, conditions });
  const { gritCap, halve, setStats } = getConditionRules(hero);
  const change = (stat, to) => { conditions[stat] = toNumber(conditions[stat]) + to - toNumber(stats[stat]); stats[stat] = to; };
  for (const stat of halve) change(stat, Math.ceil(toNumber(stats[stat]) / 2));
  Object.assign(stats, setStats);
  // Underworld Shield: 1 better than the best Armor from everything else, or 6+ with none.
  if (Object.values(hero.gear || {}).some((it) => (it?.effects || []).some((line) => /^Any Armor you have is 1 better/i.test(line)))) {
    const had = Number(String(stats.Armor ?? '').match(/\d/)?.[0]) || null;
    stats.Armor = `${had == null ? 6 : Math.max(2, had - 1)}+`;
  }
  // Soldier, Tough as Nails: worn Armor is 1 better, to 3+ at best.
  const worn = Number(String(stats.Armor ?? '').match(/\d/)?.[0]) || null;
  if (worn > 3 && gear.Armor && hasUpgrade(hero, 'Tough as Nails')) stats.Armor = `${worn - 1}+`;
  if (gritCap != null) stats.Grit = Math.min(Number(stats.Grit) || 0, gritCap);
  // Basic Skills stop at 6, whatever is worn.
  for (const s of ['Agility', 'Cunning', 'Spirit', 'Strength', 'Lore', 'Luck']) if (Number(stats[s]) > 6) stats[s] = 6;
  stats.CurrentGrit = hero.currentGrit ?? stats.Grit;

  const breakdown = { base, gear, skills, conditions };

  // Make it usable both as "totals map" and as { stats, breakdown }
  const result = {
    ...stats,
    stats,
    breakdown,
  };

  return result;
}

export default calculateCurrentStats;

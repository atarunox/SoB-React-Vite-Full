// src/utils/sanitizeHero.js
import { factionOf } from '../data/factions.js';
import { cardIdOf } from './items.js';
import { getConditionRules } from './conditionRules.js';
import { collectGearMods } from './calculateStats.js';
import churchBlessedAuras from '../data/townLocations/FrontierTown/Church/churchBlessedAuras.js';

// small helpers
const isEmptySlot = (x) =>
  !x || x.name === 'Empty Slot' || /^empty-/i.test(String(x?.id || ''));

const normStatThresholds = (statsObj = {}) => {
  const out = { ...statsObj };
  const ensure = (k, v) => {
    if (typeof out[k] === 'undefined' || out[k] === null || out[k] === '') out[k] = v;
  };
  ensure('Melee To-Hit', out['Melee To-Hit'] ?? '4+');
  ensure('Ranged To-Hit', out['Ranged To-Hit'] ?? '4+');
  ensure('Defense', out['Defense'] ?? '4+');
  ensure('Willpower', out['Willpower'] ?? '5+');
  ensure('Armor', out['Armor'] ?? '—');
  ensure('Spirit Armor', out['Spirit Armor'] ?? '—');
  return out;
};

/**
 * A new Hero only has the printed `health` and `sanity`. Rules read current and
 * max, so fill them in once when a Hero is loaded or saved: a blank current
 * Health would read as 0 and knock the Hero out on the first Wound.
 */
export function fillPools(hero) {
  if (!hero || typeof hero !== 'object') return hero;
  const fill = {};
  for (const [pool, Pool] of [['health', 'Health'], ['sanity', 'Sanity']]) {
    const old = hero[pool] && typeof hero[pool] === 'object' ? hero[pool] : { max: hero[pool], current: hero[pool] };
    const max = hero['max' + Pool] ?? old.max ?? 10;
    if (hero['max' + Pool] == null) fill['max' + Pool] = max;
    if (hero['current' + Pool] == null) fill['current' + Pool] = old.current ?? max;
  }
  return Object.keys(fill).length ? { ...hero, ...fill } : hero;
}

export function sanitizeHero(inputHero) {
  if (!inputHero) return null;
  const hero = { ...inputHero };
  // Some town services once saved { max, current } here, and it went out of date.
  for (const [pool, Pool] of [['health', 'Health'], ['sanity', 'Sanity']]) {
    const old = hero[pool];
    if (!old || typeof old !== 'object') continue;
    hero['max' + Pool] ??= old.max;
    hero['current' + Pool] ??= old.current;
    hero[pool] = hero['max' + Pool];
  }

  // ---------------- Core stats with safe defaults ----------------
  const stats = normStatThresholds({
    Combat: hero.stats?.Combat ?? hero.stats?.combat ?? hero.Combat ?? hero.combat ?? 1,
    Agility:    hero.stats?.Agility    ?? 2,
    Cunning:    hero.stats?.Cunning    ?? 2,
    Spirit:     hero.stats?.Spirit     ?? 2,
    Strength:   hero.stats?.Strength   ?? 2,
    Lore:       hero.stats?.Lore       ?? 2,
    Luck:       hero.stats?.Luck       ?? 2,
    Initiative: hero.stats?.Initiative ?? hero.initiative ?? 4,

    // thresholds may already exist on hero.stats – normStatThresholds fills blanks
    'Melee To-Hit' : hero.stats?.['Melee To-Hit'],
    'Ranged To-Hit': hero.stats?.['Ranged To-Hit'],
    'Defense'      : hero.stats?.Defense ?? hero.defense,
    'Willpower'    : hero.stats?.Willpower ?? hero.willpower,
    'Armor'        : hero.stats?.Armor,
    'Spirit Armor' : hero.stats?.['Spirit Armor'],
  });

  // ---------------- Gear normalization ----------------
  const standardSlots = [
    'Main Hand', 'Off Hand', 'Head', 'Torso', 'Coat',
    'Gloves', 'Hands', 'Pants', 'Feet', 'Shoulders',
    'Face', 'Extra 1', 'Extra 2'
  ];

  // Use existing gear as-is; if given as array, key by slot; do not rewrite effects/mods
  let fixedGear = {};
  if (Array.isArray(hero.gear)) {
    for (const item of hero.gear) {
      if (!item || !item.id) continue;
      const slot = item.slot || `Extra ${Object.keys(fixedGear).length + 1}`;
      fixedGear[slot] = { ...item, slot };
    }
  } else if (hero.gear && typeof hero.gear === 'object') {
    fixedGear = { ...hero.gear };
  }

  // Fill missing standard slots with explicit Empty Slot placeholders
  // BUT also preserve any extra slots (Blessed Aura, Necklace, Ring, Belt, etc.)
  const gear = {};
  for (const slot of standardSlots) {
    const item = fixedGear[slot];
    gear[slot] = item && item.id
      // Keep the printed type (Gun, Hat). It decides where the item may go next.
      ? { ...item, slot: item.slot || slot }
      : {
          id: `empty-${slot.replace(/\s+/g, '').toLowerCase()}`,
          name: 'Empty Slot',
          slot,
        };
  }
  // Preserve non-standard slots that have real items (e.g. Blessed Aura, Ring, Belt, etc.)
  for (const [slot, item] of Object.entries(fixedGear)) {
    if (standardSlots.includes(slot)) continue; // already handled
    if (item && item.id && !isEmptySlot(item)) {
      gear[slot] = { ...item, slot: item.slot || slot };
    }
  }

  // ---- Fix stale Blessed Aura data: ensure mods/name match the canonical aura definition ----
  const isAuraItem = (it) =>
    it && !isEmptySlot(it) && (
      String(it.id || '').startsWith('church_aura_') ||
      (Array.isArray(it.tags) && it.tags.includes('Blessed Aura') && it.name !== 'Empty Slot')
    );

  const fixAura = (item) => {
    if (!item) return item;
    const auraList = Array.isArray(churchBlessedAuras) ? churchBlessedAuras : [];
    // Match by id first, then by name substring
    const canonical = auraList.find(a => a.id === cardIdOf(item)) ||
      auraList.find(a => item.name && item.name.includes(a.name.replace(/\s*\(.*\)$/, '')));
    if (canonical) {
      item.mods = canonical.mods ? { ...canonical.mods } : {};
      item.description = canonical.effect || '';
      item.effect = canonical.effect || '';
      item.name = canonical.name.replace(/\s*\(.*\)$/, '');
      item.slot = 'Blessed Aura';
      delete item.effects;
    }
    return item;
  };

  const auraInGear = gear['Blessed Aura'];
  if (isAuraItem(auraInGear)) fixAura(auraInGear);

  // ---------------- Inventory normalization ----------------
  let inventory = [];
  if (Array.isArray(hero.inventory)) {
    inventory = hero.inventory.filter(i => i && typeof i === 'object');
  } else if (hero.inventory && typeof hero.inventory === 'object') {
    inventory = Object.values(hero.inventory).filter(i => i && typeof i === 'object');
  }

  // Fix stale aura items in inventory too
  for (let i = 0; i < inventory.length; i++) {
    if (isAuraItem(inventory[i])) {
      inventory[i] = fixAura({ ...inventory[i] });
    }
  }

  // ---------------- Conditions / skills / level track passthrough ----------------
  const injuries   = (hero.injuries  ?? []).filter(c => c && typeof c === 'object');
  const madness    = (hero.madness   ?? []).filter(c => c && typeof c === 'object');
  const mutations  = (hero.mutations ?? []).filter(c => c && typeof c === 'object');
  const skills     = (hero.skills    ?? []).filter(s => typeof s === 'string' || typeof s === 'object');
  const levelTrack = hero.levelTrack ?? {};

  // ---------------- Corruption overflow placeholder mutations ----------------
  // Keep the saved cap unmodified. calculateCurrentStats also applies equipped bonuses.
  const baseCap = Number(hero.maxCorruption ?? hero.stats?.['Max Corruption'] ?? 5);
  const savedCap = Number.isFinite(baseCap) ? Math.max(1,baseCap) : 5;
  let maxCorruption = savedCap;
  // The same worn bonuses the Stats page shows, so an overflow is not counted early.
  maxCorruption += (Number(collectGearMods(gear)['Max Corruption']) || 0) + (factionOf(hero)?.mods?.['Max Corruption'] || 0);

  maxCorruption = Math.max(1,maxCorruption + getConditionRules(hero).corruptionCapacityDelta);
  let currentCorruption = hero.currentCorruption ?? 0;
  const newMutations = [];
  if (currentCorruption >= maxCorruption) {
    const overflowCount = Math.floor(currentCorruption / maxCorruption);
    currentCorruption = currentCorruption % maxCorruption;
    for (let i = 0; i < overflowCount; i++) {
      newMutations.push({
        name: 'Mutation — Roll Needed',
        description: 'Gained from Corruption overflow. Roll on the Mutation chart.',
        source: 'Corruption Overflow',
      });
    }
  }

  // ---------------- Final shape ----------------
  return {
    ...hero,

    // normalized
    stats,
    gear,
    inventory,
    injuries,
    madness,
    mutations: [...mutations, ...newMutations],
    skills,
    levelTrack,


    // top-line resources / caps
    Combat: hero.Combat ?? hero.combat ?? 1,
    Move: hero.Move ?? hero.move ?? 0,
    Health: hero.Health ?? hero.health ?? 10,
    Sanity: hero.Sanity ?? hero.sanity ?? 10,
    Grit: hero.Grit ?? 2,

    maxHealth: hero.maxHealth ?? hero.health ?? 10,
    currentHealth: hero.currentHealth ?? hero.health ?? 10,
    maxSanity: hero.maxSanity ?? hero.sanity ?? 10,
    currentSanity: hero.currentSanity ?? hero.sanity ?? 10,

    maxCorruption: savedCap,
    currentCorruption,
    corruption: currentCorruption,

    gold: hero.gold ?? 0,
    darkStone: hero.darkStone ?? 0,
    scrap: hero.scrap ?? 0,
    tech: hero.tech ?? 0,
    xp: hero.xp ?? 0,

    grit: hero.currentGrit ?? 0,
    heroClass: (hero.heroClass ?? 'Unknown').replace(/\s+/g, ''),
    name: hero.name ?? 'Unnamed Hero',

    // Roster status: 'active' (in the posse), 'benched' (out this session,
    // kept), or 'retired' (Hall of Fame — restorable later).
    rosterStatus: hero.rosterStatus ?? 'active',
  };
}

export const loadAndSanitizeHero = sanitizeHero;
export default sanitizeHero;

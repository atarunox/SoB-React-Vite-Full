// src/utils/statusMarkers.js
//
// Status marker tracking for Shadows of Brimstone.
// Handles Bleeding, Snare, Poison, Noise, and other combat markers
// that enemies can inflict on heroes during combat.
//
// Markers are stored on hero.markers = { bleeding: 0, snare: 0, poison: 0, noise: 0, ... }

// Rules follow the official Flying Frog token reference (Oct 24, 2025).
import { hasKeyword } from './keywords.js';
import { skillOf } from './heroConditions.js';

/* ==================== Marker Definitions ==================== */

/**
 * All recognized marker types and their rules.
 */
export const MARKER_TYPES = {
  bleeding: { name: 'Bleeding', applyAtActivation: true, description: '-3 Health for each marker. A Hero may use 1 Grit to remove one. Undead are immune.' },
  poison: { name: 'Poison', applyAtActivation: true, description: 'At the start of the Activation, roll a D6 for each marker. On 1-2, take 1 Wound (no Defense or Armor). On 6, discard that marker.' },
  potentPoison: { name: 'Potent Poison', applyAtActivation: true, description: 'At the start of the Activation, roll a D6 for each marker. On 1-3, take that many Wounds (no Defense or Armor). On 6, discard that marker.' },
  fire: { name: 'Burning', applyAtActivation: true, description: 'At the start of the Activation, remove 1 marker and take 2 Wounds (no Defense).' },
  web: { name: 'Webbed', applyAtActivation: true, description: 'For each marker: -1 Move (minimum 0) and +1 Damage from every Enemy Hit. At the start of the Activation, make a Strength 5+ test. Each 5+ removes 1. An adjacent Hero may give up an Attack to make the same test for you.' },
  snare: { name: 'Ensnared', applyAtActivation: true, description: 'You cannot Move and are -1 Defense. At the start of the Activation, a Strength 5+ test removes it. Limit 1.' },
  stunned: { name: 'Stunned', applyAtActivation: true, description: '-1 Defense for each marker. At the start of the Activation, roll a D6. On 4+, remove 1.' },
  noise: { name: 'Noise', applyAtActivation: true, description: 'Matters only for some Enemies, such as Bone Eaters. Remove D6 at the start of the Activation.' },
  voidVenom: { name: 'Void Venom', description: '-1 on To Hit rolls. A 6+ is still a Critical Hit. Discard all of them at the end of your next Activation, or if KO’d.' },
  deathMark: { name: 'Death Mark', most: 1, description: 'Every Enemy Attack does +2 Damage to you. Limit 1. Removed if you are KO’d or at the end of the Adventure.' },
  corroded: { name: 'Corroded', description: 'You are -1 Defense. The app only counts these.' },
};

/** Markers the rulebooks take off when a Hero is KO'd and at the end of the Adventure. A patch, empty when there are none. */
const PASSING = ['bleeding', 'poison', 'potentPoison', 'stunned', 'voidVenom', 'deathMark'];
export const passingMarkers = (hero) => (PASSING.some((k) => hero?.markers?.[k]) ? { markers: { ...hero.markers, ...Object.fromEntries(PASSING.filter((k) => hero.markers[k]).map((k) => [k, 0])) } } : {});

/** Extra Damage from every Enemy Hit: 1 for each Webbed marker, 2 for a Death Mark. */
export const markedDamage = (hero) => (Number(hero?.markers?.web) || 0) + (hero?.markers?.deathMark > 0 ? 2 : 0);

/* ==================== Marker Management ==================== */

/**
 * Get current marker count for a hero.
 * @param {object} hero - Hero object
 * @param {string} type - Marker type key (e.g., 'bleeding', 'poison')
 * @returns {number}
 */
export function getMarkerCount(hero, type) {
  return Number(hero?.markers?.[type]) || 0;
}

/**
 * Get all markers for a hero as { type, count, definition } entries.
 * @param {object} hero
 * @returns {Array<{ type: string, count: number, definition: object }>}
 */
export function getAllMarkers(hero) {
  const markers = hero?.markers;
  if (!markers || typeof markers !== 'object') return [];
  return Object.entries(markers)
    .filter(([, count]) => Number(count) > 0)
    .map(([type, count]) => ({
      type,
      count: Number(count),
      definition: MARKER_TYPES[type] || { name: type, description: 'Unknown marker.' },
    }));
}

/**
 * Add markers to a hero. Returns an updater function for use with updateHero.
 * @param {string} type  - Marker type key
 * @param {number} count - Number to add (default 1)
 * @returns {function} Updater: (hero) => patchedHero
 */
export function addMarkerUpdater(type, count = 1) {
  // Undead cannot Bleed, such as a Vampire or Zombie Hero.
  return (h) => (type === 'bleeding' && hasKeyword(h, 'Undead') ? h : {
    ...h,
    markers: {
      ...(h.markers || {}),
      [type]: Math.max(0, (Number(h.markers?.[type]) || 0) + Math.abs(count)),
    },
  });
}

/**
 * Remove markers from a hero. Returns an updater function.
 * @param {string} type  - Marker type key
 * @param {number} count - Number to remove (default 1). Pass Infinity to clear all.
 * @returns {function} Updater: (hero) => patchedHero
 */
export function removeMarkerUpdater(type, count = 1) {
  return (h) => ({
    ...h,
    markers: {
      ...(h.markers || {}),
      [type]: Math.max(0, (Number(h.markers?.[type]) || 0) - (count === Infinity ? Infinity : Math.abs(count))),
    },
  });
}

/**
 * Clear all markers of a given type. Returns an updater function.
 * @param {string} type
 * @returns {function}
 */
export function clearMarkerUpdater(type) {
  return removeMarkerUpdater(type, Infinity);
}

/**
 * Clear ALL markers (all types). Returns an updater function.
 * @returns {function}
 */
export function clearAllMarkersUpdater() {
  return (h) => ({
    ...h,
    markers: {},
  });
}


/* ==================== Activation-Phase Marker Resolution ==================== */

/**
 * Resolve the markers that act at the start of an Activation, for a Hero or an Enemy.
 * Health, Move, Defense and To Hit changes from markers are listed in the log, not applied.
 *
 * @param {object} opts
 * @param {object}   opts.ui         - UI callbacks: { roll, toast }
 * @param {object}   opts.hero       - Hero or Enemy figure with `markers`
 * @param {function} opts.updateHero - (heroId, patchOrFn) => void
 * @param {string}   opts.heroId
 * @returns {object} { wounds, markersRemoved, log }
 */
export async function resolveActivationMarkers({ ui, hero, updateHero, heroId }) {
  const log = [];
  let wounds = 0;
  const markersRemoved = {};
  const markers = getAllMarkers(hero);
  if (!markers.length) return { wounds, markersRemoved, log };

  const roll = async (n, label) => [await ui.roll(n, 6, label)].flat().map(Number);
  const remove = (type, n) => {
    if (!n) return;
    markersRemoved[type] = n;
    if (updateHero && heroId) updateHero(heroId, removeMarkerUpdater(type, n));
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  // Without a Strength value (Enemies), this is one die.
  const strength = hero?.stats?.Strength ? Math.max(1, skillOf(hero, 'Strength')) : 1;

  log.push(`Start of Activation: ${markers.map((m) => `${m.count}× ${m.definition.name}`).join(', ')}`);
  for (const { type, count, definition: { name, description } } of markers) {
    if (type === 'poison' || type === 'potentPoison') {
      const potent = type === 'potentPoison';
      const dice = await roll(count, `${name}: D6 for each marker (${potent ? '1-3: that many Wounds' : '1-2: 1 Wound'}, 6: discard)`);
      const taken = dice.reduce((sum, d) => sum + (potent ? (d <= 3 ? d : 0) : Number(d <= 2)), 0);
      const gone = dice.filter((d) => d >= 6).length;
      wounds += taken;
      remove(type, gone);
      log.push(`${name}: rolled ${dice.join(', ')}. ${plural(taken, 'Wound')} (no Defense or Armor), ${plural(gone, 'marker')} discarded.`);
    } else if (type === 'fire') {
      wounds += 2;
      remove(type, 1);
      log.push('Burning: 2 Wounds (no Defense). 1 marker removed.');
    } else if (type === 'web' || type === 'snare') {
      const dice = await roll(strength, `${name}: Strength 5+ to get free`);
      const passed = dice.filter((d) => d >= 5).length;
      const gone = type === 'web' ? Math.min(count, passed) : passed ? count : 0;
      remove(type, gone);
      const left = count - gone;
      log.push(`${name}: rolled ${dice.join(', ')}. ${plural(gone, 'marker')} removed.${!left ? '' : type === 'web' ? ` ${left} left: -${left} Move and +${left} Damage from every Enemy Hit.` : ' You cannot Move and are -1 Defense.'}`);
    } else if (type === 'stunned') {
      const [die] = await roll(1, 'Stunned: 4+ removes 1 marker');
      const gone = Number(die >= 4);
      remove(type, gone);
      log.push(`Stunned: rolled ${die}. ${plural(gone, 'marker')} removed.${count - gone ? ` You are -${count - gone} Defense.` : ''}`);
    } else if (type === 'noise') {
      const [die] = await roll(1, 'Noise: remove D6 markers');
      const gone = Math.min(count, die);
      remove(type, gone);
      log.push(`Noise: rolled ${die}. ${plural(gone, 'marker')} removed.`);
    } else if (type === 'bleeding') {
      log.push(`Bleeding: -${3 * count} Health. A Hero may use 1 Grit to remove one marker.`);
    } else log.push(`${name}: ${description}`);
  }

  if (wounds > 0) await ui.toast?.(`Markers dealt ${plural(wounds, 'Wound')}.`);
  return { wounds, markersRemoved, log };
}

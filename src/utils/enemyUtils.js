// utils/enemyUtils.js

// Returns the proper Threat Deck array for given hero count
export function getThreatDeckByHeroCount(heroCount, allCards) {
  if (heroCount <= 2) return allCards.low;
  if (heroCount <= 4) return allCards.medium;
  if (heroCount <= 6) return allCards.high;
  return allCards.epic;
}

// Returns the correct enemy stats block based on highest hero level
export function getEnemyVariant(enemy, highestLevel) {
  // Brutal at 5+
  return highestLevel >= 5 ? enemy.stats?.brutal || enemy.stats?.normal : enemy.stats?.normal;
}

// Returns elite/brutal status for a group given full modifiers and rules
export function getEnemyDifficulty({
  heroLevel,
  hasDrifter = false,
  darknessPassed = false,
  growingDreadModifier = 0,
  manualExtraElite = 0,
}) {
  // Official table
  let baseElite = 0;
  let brutal = false;
  if (heroLevel === 3) baseElite = 1;
  else if (heroLevel === 4) baseElite = 2;
  else if (heroLevel === 5 || heroLevel === 6) brutal = true;
  else if (heroLevel === 7) { baseElite = 1; brutal = true; }
  else if (heroLevel === 8) { baseElite = 2; brutal = true; }

  // Modifiers
  if (hasDrifter) baseElite += 1;
  if (darknessPassed) baseElite += 1;
  if (growingDreadModifier) baseElite += growingDreadModifier;
  if (manualExtraElite) baseElite += manualExtraElite;

  return { elite: baseElite, brutal };
}

// "20 +5 per Hero" → 20 + 5 × heroes. Anything else is returned unchanged.
function perHero(value, heroes) {
  const m = heroes > 0 && /^(\d+) \+(\d+) per Hero$/.exec(value);
  return m ? Number(m[1]) + Number(m[2]) * heroes : value;
}

// Fields a printed brutal side may change besides its stat bar.
const SIDE_FIELDS = ['keywords', 'initiative', 'move', 'escape', 'toHit', 'abilities', 'eliteAbilities'];

/**
 * Normalize enemy data from either schema into a flat structure.
 *
 * New schema (westernEnemies):
 *   stats: { normal: { combat, damage, defense, health, xp }, brutal: { ... } }
 *   toHit: { melee: "3+", ranged: null }
 *   eliteAbilities: [...]
 *
 * Old schema (mineEnemies, forestEnemies, etc.):
 *   health, defense, melee: { toHit, damage }, ranged, eliteChart: [...]
 */
export function normalizeEnemyData(enemyData, isBrutal, heroes = 0) {
  if (!enemyData) return {};

  const hasNewSchema = enemyData.stats
    && (enemyData.stats.normal !== undefined || enemyData.stats.brutal !== undefined);

  if (!hasNewSchema) return { ...enemyData };

  const preferred = isBrutal ? enemyData.stats.brutal : enemyData.stats.normal;
  const fallback = isBrutal ? enemyData.stats.normal : enemyData.stats.brutal;
  const variant = preferred || fallback || {};

  const normalized = { ...enemyData };
  for (const key of SIDE_FIELDS) if (variant[key] !== undefined) normalized[key] = variant[key];

  normalized.combat = perHero(variant.combat, heroes);
  normalized.damage = variant.damage;
  normalized.defense = variant.defense;
  normalized.health = perHero(variant.health, heroes);
  const fixed = /^(\d+) \+\d+ per Hero$/.exec(variant.health);
  if (fixed) normalized.baseHealth = Number(fixed[1]);
  normalized.brutal = isBrutal && !!preferred;
  normalized.statVariantMissing = !preferred;

  // Parse xp "10+5" → xp: 10, xpEach: 5
  if (typeof variant.xp === 'string' && variant.xp.includes('+')) {
    const [base, each] = variant.xp.split('+').map(s => s.trim());
    normalized.xp = base;
    normalized.xpEach = each;
  } else {
    normalized.xp = variant.xp;
  }

  // Normalize toHit: { melee, ranged } → melee/ranged objects
  const { toHit } = normalized;
  if (toHit) {
    const dmg = variant.damage ?? null;
    normalized.melee = toHit.melee ? { toHit: toHit.melee, damage: dmg } : null;
    // A sheet's own ranged profile wins over its melee damage.
    normalized.ranged = variant.ranged ? { ...variant.ranged }
      : toHit.ranged ? { toHit: toHit.ranged, damage: dmg } : null;
  }

  // Map eliteAbilities → eliteChart
  if (normalized.eliteAbilities && !enemyData.eliteChart) {
    normalized.eliteChart = normalized.eliteAbilities;
  }

  return normalized;
}

export default function Placeholder() { return null; }

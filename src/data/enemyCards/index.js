import { mineEnemies as mine } from './mineEnemies';
import { targaEnemies as targa } from './targaEnemies';
import { jargonoEnemies as jargono } from './jargonoEnemies';
import { trederraEnemies as trederra } from './trederraEnemies';
import { cynderEnemies as cynder } from './cynderEnemies';
import { frontierEnemies as frontier } from './frontierEnemies';
import { shipEnemies as ship } from './shipEnemies';
import { wastesEnemies as wastes } from './wastesEnemies';
import { bellyEnemies as belly } from './bellyEnemies';
import { forestEnemies as forest } from './forestEnemies';
import { mountainEnemies as mountain } from './mountainEnemies';
import { valleyEnemies as valley } from './valleyEnemies';
import { fortressEnemies as fortress } from './fortressEnemies';
import westernEnemies from './westernEnemies';
import { scannedEnemies as staticScannedEnemies } from './scannedEnemies';
import { scaffordLieutenants } from './scaffordLieutenants';
import { hexcrawlEnemies } from './hexcrawlEnemies';
import { officialEnemies } from './officialEnemies';

export { staticScannedEnemies };

// Flatten westernEnemies (organized by threat tier > set > enemies) into per-world arrays
function extractWesternBySet(data) {
  const bySet = {};
  for (const groups of Object.values(data)) {
    for (const group of groups) {
      if (!bySet[group.set]) bySet[group.set] = [];
      bySet[group.set].push(...(group.enemies || []));
    }
  }
  return bySet;
}
const westernBySet = extractWesternBySet(westernEnemies);

// "Void Swarm" and "The Void Swarms" are the same enemy.
const enemyKey = (name) => String(name).toLowerCase().replace(/^the /, '')
  .replace(/[^a-z ]/g, '').split(/\s+/).filter(Boolean).map((w) => w.replace(/s$/, '')).join(' ');
const officialByKey = new Map(officialEnemies.map((e) => [enemyKey(e.name), e]));

// Printed sheets replace same-named older entries, then the rest of the world's
// sheets are added.
function withOfficial(list, world) {
  const out = list.map((e) => officialByKey.get(enemyKey(e.name)) || e);
  return [...new Set([...out, ...officialEnemies.filter((e) => e.world === world)])];
}

/**
 * Build the world → enemy-cards map.
 *
 * Scanned cards are routed two ways:
 *   • Legacy static entries (no `world` field) route by keyword, exactly as before.
 *   • Cloud-saved entries carry an explicit `world` (an ENEMY_CARDS key) and are
 *     appended straight to that world's list — robust and unambiguous. A world the
 *     base map doesn't define yet gets its own bucket created.
 *
 * Called with the static list by default, so ENEMY_CARDS is unchanged at import time.
 */
export function buildEnemyCards(scanned = staticScannedEnemies) {
  const keywordScanned = scanned.filter(e => !e.world);   // legacy / keyword-routed
  const worldScanned   = scanned.filter(e => e.world);    // cloud / world-routed

  const scannedByKeyword = (kw) =>
    keywordScanned.filter(e => e.keywords?.some(k => k.toLowerCase() === kw.toLowerCase()));

  const scannedMines = keywordScanned.filter(e => {
    const kws = (e.keywords || []).map(k => k.toLowerCase());
    return !kws.includes('targa') && !kws.includes('trederra') && !kws.includes('cynder')
      && !kws.includes('forest of the dead') && !kws.includes('jargano') && !kws.includes('argono');
  });

  const map = {
    "City of the Ancients": [...mine, ...scannedMines, ...(westernBySet["City of the Ancients"] || [])],
    "Mines": [...mine, ...scannedMines],
    "Targa Plateau": [...targa, ...scannedByKeyword('Targa'), ...(westernBySet["Targa Plateau"] || [])],
    "Swamps of Jargono": [...jargono, ...scannedByKeyword('Jargano'), ...scannedByKeyword('Argono'), ...(westernBySet["Swamps of Jargono"] || [])],
    "Jargono": [...jargono, ...scannedByKeyword('Jargano'), ...scannedByKeyword('Argono')],
    "Trederra": [...trederra, ...scannedByKeyword('Trederra')],
    "Caverns of Cynder": [...cynder, ...scannedByKeyword('Cynder')],
    "Frontier Town": [...frontier],
    "Derelict Ship": [...ship],
    "Blasted Wastes": [...wastes],
    "Belly of the Beast": [...belly],
    "OtherWorld: Forest of the Dead": [...forest, ...scannedByKeyword('Forest of the Dead')],
    "OtherWorld: Cursed Mountain": [...mountain],
    "OtherWorld: Valley of the Serpent Kings": [...valley],
    "Forbidden Fortress": [...fortress],
    "Scafford Lieutenants": [...scaffordLieutenants],
    "Hexcrawl": [...hexcrawlEnemies],
  };

  for (const world of Object.keys(map)) {
    // Lieutenants are add-on cards that share names with full Enemy sheets.
    if (world === 'Hexcrawl' || world === 'Scafford Lieutenants') continue;
    const source = { 'City of the Ancients': 'Mines', Jargono: 'Swamps of Jargono' }[world] || world;
    map[world] = withOfficial(map[world], source);
  }
  map.Pharrox = withOfficial([], 'Pharrox');

  // Append cloud-saved cards to their explicit world (create the bucket if new).
  for (const e of worldScanned) {
    if (!e.world) continue;
    map[e.world] = [...(map[e.world] || []), e];
  }

  return map;
}

export const ENEMY_CARDS = buildEnemyCards();

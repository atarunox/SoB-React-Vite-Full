import test from 'node:test';
import assert from 'node:assert/strict';
import { FORTRESS, artifactWorlds, otherWorlds, setCrossing, themeOf, themeWorlds } from '../src/utils/themes.js';
import { WORLD_CARDS, drawableWorlds } from '../src/data/worldCards.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { homeDeck } from '../src/utils/homeDecks.js';
import { startThreat } from '../src/utils/threatGroups.js';
import { townKind } from '../src/utils/townTypes.js';
import { expandLoot } from '../src/utils/drawRewards.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';

const WEST = ['Jargono', 'Cynder'];
const mission = (home, crossThemes) => ({ active: true, mission: { home }, crossThemes });
test.afterEach(() => setCrossing(false));

test('each World card belongs to one theme, and draws stay in it unless crossover is on', () => {
  const all = drawableWorlds(WORLD_CARDS), feudal = themeWorlds(all, FORTRESS, false), west = themeWorlds(all, 'Mines', false);
  assert.equal(feudal.length, 8);
  assert.equal(feudal.length + west.length + themeWorlds(all, 'Spanish Fort', false).length + themeWorlds(all, 'Norse Lands', false).length, all.length);
  assert.ok(west.some((w) => w.name === 'Jargono') && !west.some((w) => w.name === 'Belly of the Beast'));
  assert.equal(themeWorlds(all, FORTRESS, true).length, all.length);
  for (const w of artifactWorlds(all, FORTRESS, false)) assert.ok(otherWorldArtifacts.some((a) => a.world === w.name), w.name);
  assert.deepEqual(otherWorlds(FORTRESS, WEST, false), ['Forest of the Dead', 'Belly of the Beast']);
  assert.deepEqual(otherWorlds('Mines', WEST, false), WEST);
});

test('a Fortress Mission keeps its decks in a Western World, and swaps only with crossover', () => {
  assert.equal(homeDeck('Jargono', mission(FORTRESS)), FORTRESS);
  assert.equal(homeDeck('Jargono', mission(FORTRESS, true)), 'Mines');
  assert.equal(homeDeck('Forest of the Dead', mission(FORTRESS, true)), FORTRESS);
  assert.equal(homeDeck('Forest of the Dead', mission('Mines', true)), FORTRESS);
  assert.equal(townKind(mission(FORTRESS), 'Jargono'), 'feudal');
});

test('Fortress Threat cards never bring in Western Enemies', () => {
  const sheets = Object.groupBy(officialEnemies, (e) => e.world || 'Mines'), posse = [1, 2, 3].map((n) => ({ id: String(n), level: 1 }));
  const feudal = new Set(printedThreats.filter((c) => themeOf(c.world) === FORTRESS).flatMap((c) => c.enemies.map((e) => e.name)));
  for (const world of [FORTRESS, 'Forest of the Dead', 'Belly of the Beast', 'Haunted Castle']) for (const level of ['low', 'medium', 'high', 'epic']) for (let i = 0; i < 40; i++) {
    const r = startThreat(world, level, sheets, posse, { home: FORTRESS });
    if (/Rival Enemies/.test(r?.card.name)) continue; // Rivals are in every campaign.
    for (const e of r?.card.enemies || []) assert.ok(feudal.has(e.name) || feudal.has(e.sheet) || /Banner|Goryu|Spectral/.test(e.name), `${world} ${level}: ${e.name} (${r.card.name})`);
  }
  setCrossing(true);
  // Compare the source pool. Printed lines like Crimson Hand resolve to
  // different sheet names (Order of the Crimson Hand).
  let met; do met=startThreat('Mines','low',sheets,posse,{home:FORTRESS}).card; while (/Rival Enemies/.test(met.name));
  const enemy=met.enemies[0];
  assert.equal(enemy.world,'Mines');
  assert.ok(printedThreats.some(c=>c.world==='Mines' && c.name===enemy.source &&
    c.enemies.some(line=>line.name===enemy.name || line.sheet===enemy.name)),enemy.source);
});

test('Relic From Another Place stays in the theme', () => {
  const seen = [], deck = { drawGear: () => ({ id: 'g', name: 'g' }), drawMineArtifact: () => { seen.push('Mines'); return { id: 'm', name: 'm' }; }, drawOtherWorldArtifact: (t) => { seen.push(t); return { id: t, name: t }; } };
  for (const roll of [0.7, 0.9]) for (const pick of [0, 0.9]) { let n = 0; expandLoot(deck, { name: 'Relic From Another Place' }, 'Ann', FORTRESS, () => (n++ ? pick : roll)); let k = 0; expandLoot(deck, { name: 'Relic From Another Place' }, 'Ann', FORTRESS, () => (k++ ? roll : pick)); }
  assert.ok(seen.length && seen.every((w) => themeOf(w) === FORTRESS), seen.join());
});

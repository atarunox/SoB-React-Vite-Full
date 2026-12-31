import {test} from 'node:test';
import assert from 'node:assert/strict';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {THREAT_DECKS} from '../src/data/enemies/threatDecks.js';
import {printedThreats} from '../src/data/enemies/printedThreats.js';
import {normalizeEnemyData} from '../src/utils/enemyUtils.js';
import {attackProfile, changeFigure, enemyMax, scoreBattle} from '../src/utils/battle.mjs';

const sheet = name => officialEnemies.find(e => e.name === name);
const names = new Set(officialEnemies.map(e => e.name));

test('every sheet yields trackable health, XP and a six-result Elite chart on both sides', () => {
  assert.equal(names.size,153);
  assert.doesNotMatch(JSON.stringify(officialEnemies),/UNREADABLE|\[P\]|icon\]/);
  for (const raw of officialEnemies) for (const brutal of [false,true]) {
    const s = normalizeEnemyData(raw,brutal,4);
    assert.ok(enemyMax({baseStats:s}) > 0, raw.name);
    assert.equal(s.eliteChart.length,6,raw.name);
    assert.equal(s.statVariantMissing, !raw.stats[brutal ? 'brutal' : 'normal']);
    const dead = changeFigure({count:1,baseStats:s},0,999,undefined,'hero');
    const {awards,kills} = scoreBattle([dead]);
    assert.equal(kills[0].unknown,false,raw.name);
    assert.ok(awards.hero.killXP + awards.hero.woundXP > 0, raw.name);
  }
});

test('brutal sheets change initiative, abilities and Elite results, not only the stat bar', () => {
  const horror = sheet('Ancient Horror');
  const normal = normalizeEnemyData(horror,false), brutal = normalizeEnemyData(horror,true);
  assert.deepEqual([normal.initiative,normal.health,brutal.initiative,brutal.health],[2,18,3,24]);
  assert.match(normal.abilities[0],/^Terror \(1\)/);
  assert.match(brutal.abilities[0],/^Terror \(2\)/);
  assert.match(brutal.eliteChart[5],/^Nightmare of the Void/);
});

test('health printed per Hero is totalled for the posse', () => {
  assert.equal(normalizeEnemyData(sheet('Swamp Raptor'),false,3).health,55);
  assert.equal(normalizeEnemyData(sheet('Swamp Raptor'),true,3).health,75);
});

test('ranged attacks use the printed shots and damage', () => {
  const at = (name,brutal) => attackProfile(normalizeEnemyData(sheet(name),brutal),'ranged');
  assert.deepEqual(at('Bandits',false),{toHit:sheet('Bandits').toHit.ranged,shots:3,damage:2});
  assert.deepEqual([at('Bandits',true).shots,at('Bandits',true).damage],[5,3]);
  assert.equal(at('Trun Hunters',false).damage,'D6');
});

test('threat cards only name enemies that exist', () => {
  const placeholders = new Set(['Mutant Brute','Acidic Tentacles']), noSheetYet = new Set(['Warden Mk VI','Trederran Raiders','Shadow Lurkers','Venom Strike Ballista','Draugar', 'Drowned Dead','MkIIs Scout Tank','Trederran Legionnaires','Thunderforged Titan','Frontier Posse']);
  for (const deck of Object.values(THREAT_DECKS.Mines)) for (const card of deck) for (const e of card.enemies) {
    assert.ok(names.has(e.name) || placeholders.has(e.name), card.name + ': ' + e.name);
    assert.ok(Number.isInteger(e.count) && e.count > 0);
  }
  assert.equal(printedThreats.length,656);
  for (const card of printedThreats) for (const e of card.enemies) assert.ok(e.sheet === null || names.has(e.sheet) || noSheetYet.has(e.sheet), e.name);
});

test('the sheets scanned in December are used by their Threat cards', () => {
  const heavy = [false, true].map((b) => normalizeEnemyData(sheet('Wasteland Scavenger Heavy'), b));
  assert.deepEqual(heavy.map((s) => [s.health, s.damage, s.ranged?.shots ?? s.shots]).map((r) => r.slice(0, 2)), [[14, 6], [22, 8]]);
  const kin = [false, true].map((b) => normalizeEnemyData(sheet('Werewolf Feral Kin'), b));
  assert.deepEqual(kin.map((s) => [s.initiative, s.health, s.abilities[0].slice(0, 8)]), [[9, 14, 'Fear (2)'], [11, 24, 'Fear (3)']]);
  assert.equal(normalizeEnemyData(sheet('Heretic Preacher'), false, 4).health, 30);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { drawThreat, quantity, threatPool } from '../src/utils/threatDraw.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { enemyMax, attackProfile } from '../src/utils/battle.mjs';

const sheets = {Mines:officialEnemies};
const first = () => 0;
function spawn(pattern, size = 2, brutal = false, random = first) {
  const c = typeof pattern === 'object' && pattern.enemies ? pattern :
    printedThreats.find(x => pattern.test(x.name));
  assert.ok(c, String(pattern));
  const card = drawThreat(c.world,c.level,sheets,size,brutal,random,{world:c.world,cards:[c]});
  return card ? buildThreatGroups(card,c.world,sheets,Array(size).fill({level:brutal ? 5 : 1})) : [];
}

test('quantities roll each die separately and reject unreadable scans', () => {
  const sequence = [0,.99];
  assert.equal(quantity('2 Peril',()=>sequence.shift()),9);
  assert.equal(quantity('Peril Die',first),3);
  assert.equal(quantity('Peril+6',first),9);
  assert.equal(quantity('D3+1',first),2);
  assert.equal(quantity('D6+1',()=>.99),7);
  assert.equal(quantity(null),null);
});

test('use one deck per draw, including Low and Medium extras', () => {
  for (const tier of ['low','medium','high','epic']) assert.deepEqual(threatPool('Mines',tier).cards,
    printedThreats.filter(c=>c.world === 'Mines' && c.level === tier));
  assert.deepEqual(spawn(/^D3 Slashers and 1 Low/).map(g=>g.count),[1,1,3]);
  const med = spawn(/^2 Med Threat/);
  assert.equal(new Set(med[0].threatCard.enemies.map(e=>e.source)).size,2);
  const elite = spawn(/^2 Elite Threat/);
  assert.equal(elite.length,3); // Night Terror and Void Spiders, then a Harvester
  assert.ok(elite.every(g=>g.eliteAbilityList.length === 1));
});

test('band, sheet variant, free Elite and unavailable rows', () => {
  const one = spawn(/^Dune Stingers$/,1)[0];
  assert.equal(one.name,'Dune Stinger');
  assert.equal(enemyMax(one),8);
  assert.equal(one.eliteAbilityList.length,0);
  assert.equal(spawn(/^Dune Stingers$/,4,false,()=>.99)[0].count,3);
  assert.equal(spawn(/^Dune Stingers$/,6)[0].eliteAbilityList.length,1);
  assert.equal(spawn(/^Desert Stranglers$/,6).length,0);
  assert.equal(spawn(/^6 Infamous Bandits/).length,0);
  assert.deepEqual(buildThreatGroups({enemies:[{name:'Tentacles',count:1},{name:'Missing',count:1}]},'Mines',sheets,[]),[]);
});

test('targeted health and attacks use the correct sheet side without mutating the sheet', () => {
  assert.equal(enemyMax(spawn(/^2 Ancient Horrors/)[0]),36);
  assert.equal(enemyMax(spawn(/^2 Ancient Horrors/,3,true)[0]),48);
  const [boss,gang,brute] = spawn(printedThreats.find(c=>c.rules?.includes('Captain Burns')));
  for (const [g,scale] of [[boss,2],[gang,1],[brute,3]]) {
    const normal = officialEnemies.find(e=>e.name === g.name).stats.normal;
    assert.equal(enemyMax(g),Number(normal.health)*scale);
  }
  const jeb = spawn(printedThreats.find(c=>c.rules?.includes('Jeb Scafford')))[0];
  assert.equal(attackProfile(jeb.baseStats,'ranged').shots,4);
});

test('all 252 scans resolve atomically or skip, for each band and side', () => {
  assert.equal(printedThreats.length,252);
  const before = JSON.stringify(officialEnemies);
  for (const card of printedThreats) for (const size of [1,3,5]) for (const brutal of [true,false]) {
    for (const group of spawn(card,size,brutal)) {
      assert.ok(enemyMax(group) && group.count > 0, card.name);
      assert.ok(Number.isFinite(Number(group.baseStats.xp)),card.name);
    }
  }
  assert.equal(JSON.stringify(officialEnemies),before);
});

test('direct printed spawns keep variant abilities and band-specific activations', () => {
  const dune = printedThreats.find(c=>c.name === 'Dune Stingers');
  const [g] = buildThreatGroups(dune,dune.world,sheets,[{}]);
  assert.match(g.threatNotes[0], /Rust Feeders/);
  assert.ok(spawn(/^Trun Gladiators/,3)[0].baseStats.arenaTraining);
  assert.ok(!spawn(/^Trun Gladiators/,3,false,()=>.99)[0].baseStats.arenaTraining);
  assert.equal(spawn(/^1 Bile Giant/)[0].baseStats.defense,2);
  assert.ok(spawn(/^Void Runners/)[0].keywords.includes('Undead'));
  const scorpions = printedThreats.filter(c=>c.name === '2 Dark Stone Scorpions');
  assert.equal(spawn(scorpions.find(c=>c.level === 'high'))[0].baseStats.melee.toHit,'4+');
  assert.equal(spawn(scorpions.find(c=>c.level === 'epic'))[0].baseStats.melee.toHit,'3+');
});

test('an incomplete draw rerolls the whole card and unavailable extras never leave a partial fight', () => {
  const missing = printedThreats.find(c=>c.name === '6 Infamous Bandits');
  const good = printedThreats.find(c=>c.name === '2 Ancient Horrors');
  const pool = {world:'Mines',cards:[missing,good]};
  assert.equal(drawThreat('Mines','high',sheets,1,false,first,pool).name,good.name);
  const giant = printedThreats.find(c=>c.name === '1 Magma Giant' && c.world === 'Mines');
  const partial = {...giant,extras:[{heroes:'all',quantity:'1',name:'Low Threat Card'}]};
  const limited = {Mines:officialEnemies.filter(e=>e.name === 'Magma Giant')};
  assert.deepEqual(buildThreatGroups(partial,'Mines',limited,[{}]),[]);
});

test('most Low and Medium Mine cards can be drawn, and the skipped ones only lack an enemy sheet', () => {
  for (const [level,total] of [['low',39],['medium',59]]) {
    const cards = threatPool('Mines',level).cards;
    assert.equal(cards.length,total);
    const skipped = cards.filter(c => !spawn(c).length);
    for (const c of skipped) assert.ok(!c.enemies.length || c.enemies.some(e => e.sheet === null), c.name);
    assert.ok(skipped.length <= 5, skipped.map(c=>c.name).join());
  }
});

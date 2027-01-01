import { readFileSync } from 'node:fs';
import { threatArtId, threatImage } from '../src/utils/threatArt.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { THREAT_LEADERS } from '../src/data/enemies/threatLeaders.js';
import { drawThreat, quantity, sheetStats, isRival, threatPool } from '../src/utils/threatDraw.js';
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
  for (const tier of ['low','medium','high','epic']) assert.deepEqual(threatPool('Mines',tier).cards.filter(c=>!isRival(c)),
    printedThreats.filter(c=>c.world === 'Mines' && c.level === tier));
  assert.deepEqual(spawn(/^D3 Slashers and 1 Low/).map(g=>g.count),[1,1,3]);
  const med = spawn(/^2 Med Threat/);
  assert.equal(new Set(med[0].threatCard.enemies.map(e=>e.source)).size,2);
  const {draws,enemies} = med[0].threatCard;
  assert.ok(draws.length >= 2);
  assert.ok(draws.every(d=>d.art));
  for (const enemy of enemies) assert.equal(draws[enemy.drawIndex || 0].name,enemy.source);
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
  assert.equal(spawn(/^Desert Stranglers$/,6)[0].count,6);
  const [gang] = spawn(/^6 Infamous Bandits/);
  assert.deepEqual([gang.name,gang.count,gang.baseStats.name],['Infamous Bandits',6,'Infamous Bandits']);
  assert.match(gang.threatNotes[0],/Infamous Bandit Gangs card/);
  const bone = spawn(/^2 Bone Scorpions/)[0], plain = spawn(/^2 Dark Stone Scorpions/)[0];
  assert.equal(bone.baseStats.combat, plain.baseStats.combat + 2);
  assert.deepEqual(spawn(/^D3\+1 Scafford Gang and 1 Scafford L/).map(g=>g.name),['Scafford Gang','Scafford Lieutenant']);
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

test('all printed cards resolve atomically or skip, for each band and side', () => {
  assert.equal(printedThreats.length,706);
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
  const missing = printedThreats.find(c=>c.enemies[0]?.name === 'Trederran Raiders');
  const good = printedThreats.find(c=>c.name === '2 Ancient Horrors');
  const pool = {world:'Mines',cards:[missing,good]};
  assert.equal(drawThreat('Mines','high',sheets,1,false,first,pool).name,good.name);
  const giant = printedThreats.find(c=>c.name === '1 Magma Giant' && c.world === 'Mines');
  const partial = {...giant,extras:[{heroes:'all',quantity:'1',name:'Low Threat Card'}]};
  const limited = {Mines:officialEnemies.filter(e=>e.name === 'Magma Giant')};
  assert.deepEqual(buildThreatGroups(partial,'Mines',limited,[{}]),[]);
});

test('every Low and Medium Mine card can be drawn', () => {
  for (const [level,total] of [["low",50],["medium",69]]) {
    const cards = threatPool('Mines',level).cards.filter(c=>!isRival(c));
    assert.equal(cards.length,total);
    assert.deepEqual(cards.filter(c => c.enemies.length && !spawn(c).length).map(c=>c.name),[]);
  }
});

test('each Enemy finds its own trait deck', async () => {
  const { traitDeckFor } = await import('../src/data/enemies/enemyTraits.js');
  assert.equal(traitDeckFor('Hungry Dead').trait.cards.length,5);
  assert.equal(traitDeckFor('Lost Army').trait, traitDeckFor('The Lost Army').trait);
  assert.equal(traitDeckFor('Serpentmen Warriors').pack.label,'Tribal Pack');
  assert.ok(traitDeckFor('Serpentmen Shaman').trait.cards.some(c=>c.name === 'Hex Bag'));
  assert.deepEqual([traitDeckFor('Infamous Bandits').always,traitDeckFor('Bandits').always],[true,false]);
  assert.ok(traitDeckFor('Infamous Undead Outlaws').pack.cards.some(c=>c.name === 'The Rooker Gang'));
  assert.deepEqual(traitDeckFor('Magma Giant'),{trait:null,pack:null,always:false});
});

test('Threat draws follow the printed notes and deck counts', async () => {
  const sheets = { Mines: officialEnemies };
  const one = (name, level = 'low') => ({ world: 'Mines', cards: [printedThreats.find((c) => c.world === 'Mines' && c.level === level && c.name === name)] });
  // Weakened Scorpion: -1 Combat and only its fixed Health.
  const card = one('1 Heavily Mutated Dark Stone Scorpion').cards[0];
  const [g] = buildThreatGroups(card, 'Mines', sheets, [{}, {}, {}]);
  assert.equal(g.baseStats.health, 12);
  assert.equal(g.baseStats.combat, 3);
  const roll = (r) => () => r;
  assert.equal(drawThreat('Mines', 'medium', sheets, 3, false, roll(0), one('1 Harvester', 'medium')).enemies[0].count, 2);
  assert.equal(drawThreat('Mines', 'medium', sheets, 3, false, roll(0.9), one('1 Harvester', 'medium')).enemies[0].count, 1);
  const shaman = (n, l, r) => /joins them/.test(drawThreat('Mines', l, sheets, 3, false, roll(r), one(n, l)).effect);
  assert.deepEqual([shaman('D3+1 Black Fang Tribe', 'low', 0.2), shaman('D3+1 Black Fang Tribe', 'low', 0), shaman('Peril Die Black Fang Tribe', 'medium', 0.2), shaman('Peril Die Black Fang Tribe', 'medium', 0.4)], [false, true, true, false]);
  assert.equal(printedThreats.filter((c) => c.world === 'Mines' && c.level === 'high').reduce((n, c) => n + c.copies, 0), 98);
  assert.ok(printedThreats.every((c) => c.enemies.every((e) => e.quantity)));
});

test('Threat leaders use their base sheet with the changes on their card', () => {
  for (const [name, leader] of Object.entries(THREAT_LEADERS)) {
    if (leader.setHealth) continue; // LavaBats and Souls of the Damned: see scans0101.test.mjs.
    if (leader.leads) continue; // Warmasters are drawn from their own deck: see moreMissions.test.mjs.
    const card = printedThreats.find(c => c.enemies.some(e => e.name === name || (/Banner/.test(name) && /Banner/.test(e.name))));
    assert.ok(card, name);
    if (!/^(?:Mines|Caverns|Swamps|Targa|Blasted|Derelict)/.test(card.world)) continue; // Forbidden Fortress variants: see scans1229b.test.mjs.
    for (const brutal of [false, true]) {
      const g = spawn(card, 5, brutal).find(x => x.name === name);
      assert.ok(g, name + ' ' + brutal);
      const base = sheetStats(sheets, 'Mines', leader.sheet, brutal, 5);
      if (name !== 'Soul Hunters') assert.equal(g.count, 1);
      assert.equal(g.baseStats.health, Number(base.health) + (leader.double ? Number(base.baseHealth ?? base.health) : 0) + (leader.health || 0) + (name === 'Soul Hunters' ? 2 : 0)); // 5-6 Heroes add 2 Health each
      assert.ok(Number.isFinite(g.baseStats.defense) && (Number.isFinite(g.baseStats.initiative) || name === 'Soul Hunters'), name); // theirs is the Hero Party Level
      assert.ok(g.baseStats.abilities.length > base.abilities.length);
    }
  }
  const shaman = spawn(/^D3\+1 Black Fang Tribe$/, 2);
  assert.deepEqual(shaman.map(g => g.name), ['Black Fang Tribe', 'Black Fang War Shaman']);
});

test('each printed Threat has its own local WebP, including same-name variants',()=>{
  const ids = printedThreats.map(threatArtId);
  assert.equal(new Set(ids).size,ids.length);
  for (const id of ids) {
    const bytes = readFileSync(new URL('../public'+threatImage(id),import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP',id);
  }
  assert.equal(threatImage('../custom'),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { buildThreatGroups } from '../src/utils/threatGroups.js';
import { drawThreat } from '../src/utils/threatDraw.js';
import { resolveFullEnemyAttack } from '../src/utils/combatResolution.js';

const sheets = Object.groupBy(officialEnemies, (e) => e.world || 'Mines');
const posse = (n, level = 1) => Array.from({ length: n }, (_, i) => ({ id: 'h' + i, name: 'H' + i, level, stats: {} }));
const cynder = (name, n) => buildThreatGroups(printedThreats.find((c) => c.world === 'Caverns of Cynder' && c.name === name), 'Caverns of Cynder', sheets, posse(n))[0].baseStats;

/** Enemies on Bryan's Threat cards whose sheet is not scanned yet. Take a name out when it is. */
const WAITING = ['Trederran Legionnaires', 'Trederran Raiders'];
test('only the sheets still to scan keep a Threat card out of every Fight', () => {
  const missing = new Set();
  for (const card of printedThreats) for (const line of card.enemies) {
    const band = String(line.heroes), heroes = band === 'all' ? 3 : Number(band[0]);
    const alone = { ...card, enemies: [line], extras: [] };
    let ok = false;
    for (let i = 0; i < 40 && !ok; i++) ok = buildThreatGroups(alone, card.world || 'Mines', sheets, posse(heroes)).length > 0;
    if (!ok) missing.add(line.sheet || line.name);
  }
  assert.deepEqual([...missing].sort(), WAITING);
});
test('Cynder draws its Magma Fiends, Scourge Dead, Shadow Lurkers, Soul Hunters and Charred Onmorake', () => {
  const seen = new Set();
  for (let i = 0; i < 3000; i++) seen.add(drawThreat('Caverns of Cynder', 'medium', sheets, 3, false)?.name);
  for (const n of ['Magma Fiends', 'Scourge Dead', 'Shadow Lurkers', 'Soul Hunters', 'Charred Onmorake']) assert.ok(seen.has(n), n);
});
test('Soul Hunters are Temple Dogs with the changes on their card', () => {
  const s = cynder('Soul Hunters', 3);
  assert.equal(s.name, 'Soul Hunters'); assert.equal(Number(s.health), 10); assert.equal(Number(cynder('Soul Hunters', 5).health), 12);
  assert.ok(s.abilities.some((a) => a.startsWith('Terror (2)'))); assert.ok(!s.abilities.some((a) => a.startsWith('Fear')));
  const onmorake = officialEnemies.find((e) => e.name === 'Onmorake');
  const full = buildThreatGroups({ name: 'x', enemies: [{ heroes: 'all', name: 'Onmorake', quantity: '1', sheet: 'Onmorake' }] }, 'Forbidden Fortress', sheets, posse(3))[0].baseStats.health;
  assert.ok(onmorake); assert.equal(Number(cynder('Charred Onmorake', 3).health), Number(full) - 12);
});
test('Feast of Shadows: Damage 2 x the Hero Level of the target', async () => {
  const abilities = officialEnemies.find((e) => e.name === 'Shadow Lurkers').abilities;
  const hit = async (level, extra = []) => {
    const hero = { id: 'a', level, maxHealth: 40, currentHealth: 40, stats: {} };
    const ui = { roll: async (n, s, label) => Array(n).fill(/To Hit|attack/i.test(label || '') ? 5 : 1), promptChoice: async () => 1, toast() {} };
    return (await resolveFullEnemyAttack({ ui, hero, heroId: 'a', count: 1, getStat: (_, k) => ({ Defense: '6+', Willpower: '6+' })[k], updateHero() {}, attack: { type: 'melee', combat: 1, toHit: '1+', damage: 2, abilities: [...abilities, ...extra] } })).physicalWounds;
  };
  assert.deepEqual([await hit(1), await hit(3)], [2, 6]);
  assert.equal(await hit(3, ['Quivering Cheeks – Shadow Lurkers now have a base Damage of 3.']), 9);
});
const strike = async (name, { roll = 6, damage = 4, hero = {} } = {}) => {
  const abilities = officialEnemies.find((e) => e.name === name).abilities, changes = {};
  const ui = { roll: async (n, s, label) => Array(n).fill(/^(?:Defense|Armor|Willpower|Spirit)/i.test(label || '') || /save/i.test(label || '') ? 1 : roll), promptChoice: async () => 1, toast() {} };
  const r = await resolveFullEnemyAttack({ ui, hero: { id: 'a', level: 1, maxHealth: 40, currentHealth: 40, currentCorruption: 0, maxCorruption: 5, stats: {}, ...hero }, heroId: 'a', count: 1,
    getStat: (_, k) => ({ Defense: '6+', Willpower: '6+' })[k], updateHero: (_, c) => Object.assign(changes, typeof c === 'function' ? c(hero) : c), attack: { type: 'melee', combat: 2, toHit: '4+', damage, abilities } });
  return { ...r, changes };
};
test('Draugar feed on the Corruption and Mutations of their target', async () => {
  const hero = { currentCorruption: 2, mutations: [{ name: 'x' }] };
  const six = await strike('Draugar', { hero }), five = await strike('Draugar', { hero, roll: 5 });
  assert.equal(six.physicalWounds - five.physicalWounds, 6);
});
test('Drowned Dead: one Corruption Hit however many Hits wounded, and Elite ones hit on 4+', async () => {
  const r = await strike('Drowned Dead', { roll: 5 });
  assert.equal(r.log.filter((l) => /1 Corruption Hit/i.test(l)).length > 0, true, r.log.join('\n'));
  assert.ok(!r.log.some((l) => /2 Corruption Hit/i.test(l)));
  const { eliteStats } = await import('../src/utils/eliteStats.js');
  const { normalizeEnemyData } = await import('../src/utils/enemyUtils.js');
  const sheet = officialEnemies.find((e) => e.name === 'Drowned Dead'), baseStats = normalizeEnemyData(sheet, false);
  assert.equal(String(eliteStats({ name: 'Drowned Dead', baseStats, eliteAbilityList: [sheet.eliteAbilities[1]] }).stats.melee.toHit), '4+');
  assert.equal(String(eliteStats({ name: 'Drowned Dead', baseStats, eliteAbilityList: [] }).stats.melee.toHit), '5+');
});
test('Shambling Drowned Dead and Lost Explorers have no Endless Hordes', () => {
  const at = (name) => { const c = printedThreats.find((x) => x.world === 'Spanish Fort' && x.name === name) || printedThreats.find((x) => x.name === name); return buildThreatGroups(c, 'Spanish Fort', sheets, posse(3))[0].baseStats.abilities; };
  const low = printedThreats.find((c) => /Shambling/.test(c.rules || ''));
  assert.ok(!buildThreatGroups(low, 'Spanish Fort', sheets, posse(3))[0].baseStats.abilities.some((a) => /^Endless Horde/.test(a)));
  assert.ok(!at('Lost Explorers').some((a) => /^Endless Horde/.test(a)));
});

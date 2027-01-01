import { CAMPS, goodsOf } from '../src/data/campSets.js';
const CAMP_GOODS = Object.values(CAMPS).flatMap(goodsOf);
import {test} from 'node:test';
import assert from 'node:assert/strict';
import { STARTING_CARDS } from '../src/data/items/startingGear.js';
import fs from 'node:fs';
import {getAttackOptions, applyChoices, weaponProfile} from '../src/utils/attackOptions.js';
import {WEAPONS} from '../src/data/items/weaponProfiles.js';
import {ITEM_EFFECTS, SKILL_EFFECTS, CLASS_CARD_EFFECTS} from '../src/data/attackEffects.js';
import * as gearMod from '../src/data/items/gearCards.js';
import * as mineMod from '../src/data/items/mineArtifacts.js';
import * as otherMod from '../src/data/items/otherWorldArtifacts.js';
import { ALLY_WEAPONS } from '../src/data/allies.js';
import * as dec28 from '../src/data/items/dec28Cards.js';
import * as oneShot from '../src/data/oneShot.js';
import * as personalMod from '../src/data/items/personalItems.js';
import { STRIKE_CLASS_CARDS } from '../src/data/strikeTeam.js';

const items = new Map();
const walk = (x) => {
  if (Array.isArray(x)) x.forEach(walk);
  else if (x && typeof x === 'object') { if (x.id && x.name) items.set(x.id, x); else Object.values(x).forEach(walk); }
};
[gearMod, mineMod, otherMod, personalMod, dec28, oneShot, { ALLY_WEAPONS }].forEach((m) => walk(Object.values(m)));
const get = (id) => { assert.ok(items.has(id), id); return structuredClone(items.get(id)); };
const hero = (extra = {}) => ({ heroClass: 'Test', level: 3, currentSanity: 10, maxSanity: 10, gear: {}, keywords: [],
  stats: { Combat: 2, 'Melee To-Hit': '4+', 'Ranged To-Hit': '5+' }, ...extra });
const opt = (h, id, target) => getAttackOptions(h, target).find((o) => o.id === id);
const enemy = (...keywords) => ({ baseStats: { defense: 3, Size: 'Medium', keywords } });

test('every table entry matches a real item, ability or class card', () => {
  const town = fs.readdirSync('src/data/townLocations', {recursive:true}).filter((f) => f.endsWith('.js'))
    .map((f) => fs.readFileSync(`src/data/townLocations/${f}`, 'utf8')).join('') + fs.readFileSync('src/data/items/startingGear.js', 'utf8')
    + STARTING_CARDS.map((c) => `'${c.id}'`).join();
  for (const id of [...Object.keys(WEAPONS), ...Object.keys(ITEM_EFFECTS)]) assert.ok(items.has(id) || CAMP_GOODS.some((g) => g.id === id) || town.includes(`'${id}'`) || (/^fv_/.test(id) && town.includes(`'${id.slice(3)}'`)), id);
  const trees = fs.readdirSync('src/data/skillTrees').map((f) => fs.readFileSync(`src/data/skillTrees/${f}`, 'utf8')).join('')
    + fs.readFileSync('src/data/levelingCharts/jargononativeLevelingChart.js', 'utf8');
  for (const name of Object.keys(SKILL_EFFECTS)) assert.ok(trees.replace(/\\/g, '').includes(name), name);
  const cards = fs.readFileSync('src/data/heroClassCards.js', 'utf8') + fs.readFileSync('src/data/fortressHeroes.js', 'utf8') + fs.readFileSync('src/data/legendHeroes.js', 'utf8') + fs.readFileSync('src/data/strikeTeam.js', 'utf8')
    + Object.keys(CLASS_CARD_EFFECTS).filter((n) => n.endsWith(' (Strike Team)') && STRIKE_CLASS_CARDS['Trederran - Engineer'].factions.some((x) => n === x.name + ' (Strike Team)')).join();
  for (const name of Object.keys(CLASS_CARD_EFFECTS)) assert.ok(cards.includes(name), name);
});

test('every gun in the item decks has checked stats that match its text', () => {
  for (const it of items.values()) {
    if (!['Gun', 'Main Hand', 'Off Hand', 'Hand Weapon'].includes(it.slot)) continue;
    const text = [].concat(it.effects || [], it.rules || []).join(' / ');
    const range = it.range ?? text.match(/\bRange\W{0,3}(\d+)/i)?.[1];
    if (!range) continue;
    const w = WEAPONS[it.id];
    assert.ok(w, `${it.id} has no profile`);
    assert.equal(w.range, Number(range), it.id);
    const shots = it.shots ?? text.match(/\bShots?\W{0,3}(\d+)/i)?.[1];
    if (shots && !w.modes) assert.equal(w.shots, Number(shots), it.id);
  }
});

test('an unarmed Hero still has a Melee Attack, and nothing crashes', () => {
  assert.deepEqual(getAttackOptions(null), []);
  const [o, ...rest] = getAttackOptions(hero());
  assert.equal(rest.length, 0);
  assert.deepEqual([o.label, o.parts[0].dice, o.parts[0].toHit, o.blocked], ['Unarmed', 2, 4, null]);
});

test('guns and Hand Weapons become separate attacks', () => {
  const h = hero({ gear: { 'Main Hand': get('repeating_rifle'), 'Off Hand': get('repeating_rifle') } });
  assert.deepEqual(getAttackOptions(h).map((o) => o.id), ['melee', 'ranged:Main Hand']);
  const p = opt(h, 'ranged:Main Hand').parts[0];
  assert.deepEqual([p.dice, p.toHit, p.damage, p.range, p.critOn], [2, 5, 1, 10, 6]);
});

test('artifact stat lines with a full stop now count', () => {
  const h = hero({ gear: { 'Main Hand': get('mine_black_fang_hatchet') } });
  assert.equal(opt(h, 'melee').parts[0].dice, 3);
});

test('two pistols: no Critical Hits and a harder off-hand shot', () => {
  const h = hero({ gear: { 'Main Hand': get('pistol'), 'Off Hand': get('pistol') } });
  const o = opt(h, 'ranged:both');
  assert.deepEqual(o.parts.map((p) => [p.toHit, p.canCrit, p.dice]), [[5, false, 2], [6, false, 2]]);
  const twin = opt({ ...h, selectedClassCard: { name: 'Twin Guns' } }, 'ranged:both');
  assert.equal(twin.parts[1].toHit, 5);
  assert.equal(opt(h, 'ranged:Main Hand').parts[0].canCrit, true);
});

test('bonuses against an Enemy type only count against that type', () => {
  const h = hero({ gear: { 'Main Hand': get('vampire_hunters_shotgun') } });
  const dmg = (x, ...k) => opt(x, 'ranged:Main Hand', enemy(...k)).parts[0].damage;
  assert.equal(dmg(h, 'Void'), 0);
  assert.equal(dmg(h, 'Undead'), 1);
  assert.equal(dmg({ ...h, keywords: ['Holy'] }, 'Undead', 'Beast'), 2);
  const worn = hero({ gear: { Face: get('blessed_cross') } });
  assert.equal(opt(worn, 'melee', enemy('Undead')).parts[0].damage, 1);
  assert.equal(opt(worn, 'melee').parts[0].damage, 0);
});

test('choices change the roll and add up their cost', () => {
  const h = hero({ gear: { 'Main Hand': get('mine_lost_army_pistol') }, upgradeTree: [{ name: 'Barrage' }] });
  const o = opt(h, 'ranged:Main Hand');
  const by = (re) => o.choices.find((c) => re.test(c.label)).id;
  const r = applyChoices(o, { [by(/Corruption/)]: 9, [by(/Grit/)]: 1 });
  assert.equal(r.parts[0].dice, 1 + 3 + 1);
  assert.deepEqual(r.cost, { corruptionHits: 3, grit: 1 });
  assert.equal(o.parts[0].dice, 1, 'the original option is unchanged');
  assert.deepEqual(applyChoices(o).cost, {});
});

test('single-Hit bonuses stay off the other Hits', () => {
  const h = hero({ gear: { 'Main Hand': get('mine_black_fang_hatchet') } });
  const o = opt(h, 'melee');
  const r = applyChoices(o, { [o.choices[0].id]: 1 });
  assert.equal(r.parts[0].damage, 0);
  assert.equal(r.oneHit[0].damage, 3);
  assert.deepEqual(r.cost, { darkStone: 1 });
});

test('Pistol Fanning doubles after other added shots', () => {
  const h = hero({ gear: { 'Main Hand': get('pistol') }, selectedClassCard: { name: 'Pistol Fanning' }, upgradeTree: [{ name: 'Barrage' }] });
  const o = opt(h, 'ranged:Main Hand');
  const r = applyChoices(o, Object.fromEntries(o.choices.map((c) => [c.id, 1])));
  assert.equal(r.parts[0].dice, 6);
  assert.equal(r.cost.grit, 2);
});

test('blacksmith upgrades stay on their own weapon', () => {
  const a = { ...get('pistol'), upgrades: [{ name: 'Dark Stone Grip' }, { name: 'Dark Stone Barrel' }] };
  const h = hero({ gear: { 'Main Hand': a, 'Off Hand': get('pistol') } });
  const [x, y] = opt(h, 'ranged:both').parts;
  assert.deepEqual([x.dice, x.range, y.dice, y.range], [3, 10, 2, 6]);
});

test('injuries block guns and stop Critical Hits', () => {
  const h = hero({ gear: { 'Main Hand': get('pistol') }, mutations: [{ name: 'Fused Fingers' }] });
  assert.match(opt(h, 'ranged:Main Hand').blocked, /Artifact/);
  assert.equal(opt(h, 'melee').blocked, null);
  const art = hero({ gear: { 'Main Hand': get('mine_dead_man_s_iron') }, mutations: [{ name: 'Fused Fingers' }] });
  assert.equal(opt(art, 'ranged:Main Hand').blocked, null);
});

test('missing level-up stats are pointed out, not changed', () => {
  const h = hero({ upgradeTree: [{ name: 'Skilled Fighter', bonus: '+1 Combat and +1 Agility' }, { name: 'Long Stare', description: 'Range To Hit 2+' }] });
  const o = opt(h, 'melee');
  assert.equal(o.parts[0].dice, 2);
  assert.equal(o.warnings.length, 2);
  assert.equal(opt({ ...h, stats: { ...h.stats, 'Ranged To-Hit': '2+' } }, 'melee').warnings.length, 1);
});

test('a scanned gun is read from its text and flagged', () => {
  const p = weaponProfile({ id: 'scan1', name: 'Old Rifle', slot: 'Gun', effects: ['Range 9; Shots 2.', '+1 Damage.'] });
  assert.deepEqual([p.kind, p.range, p.shots, p.damage], ['rifle', 9, 2, 1]);
  assert.match(p.check, /Check it/);
});

test('every weapon in the decks produces a usable attack', () => {
  for (const id of items.keys()) {
    const item = get(id);
    if (!weaponProfile(item) || item.slot === 'None') continue;
    for (const o of getAttackOptions(hero({ gear: { 'Main Hand': item } }), enemy('Undead', 'Beast', 'Demon'))) {
      const all = applyChoices(o, Object.fromEntries(o.choices.map((c) => [c.id, c.max])));
      for (const p of all.parts) for (const n of [p.dice, p.toHit, p.damage]) assert.ok(Number.isFinite(n), `${id} ${o.id}`);
    }
  }
});

test('the Masterclass Revolver gets its bonus with the other hand empty, not beside a second weapon', () => {
  const gun = get('mine_masterclass_revolver');
  const shot = (gear) => getAttackOptions(hero({ gear }), enemy()).find((o) => o.type === 'ranged' && o.parts.length === 1 && o.parts[0].weaponId === gun.id).parts[0];
  assert.deepEqual([shot({ 'Main Hand': gun }).dice, shot({ 'Main Hand': gun }).damage, shot({ 'Main Hand': gun }).ignoresArmor], [3, 1, true]);
  const pair = shot({ 'Main Hand': get('mine_hell_sword'), 'Off Hand': gun });
  assert.deepEqual([pair.dice, pair.damage, pair.ignoresArmor], [2, 0, false]);
});

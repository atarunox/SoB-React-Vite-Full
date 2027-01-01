import { enemyStacks } from '../src/utils/boardPieces.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedMove, strikeOptions, moveFigures, explorePatch, figurePlace, gatherPatch, heroesFor, horrorReach, linksOf, movePatch, placeOf, tileRules, tilesApart, spendMatches, voicesFor, voicesHits } from '../src/utils/positions.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { hexcrawlEnemies } from '../src/data/enemyCards/hexcrawlEnemies.js';
import { normalizeEnemyData } from '../src/utils/enemyUtils.js';

const lantern = { id: 'old_lantern', name: 'Old Lantern', slot: 'Light Source' };
const ann = { id: 'ann', name: 'Ann', gear: { 'Extra 1': lantern } }, bob = { id: 'bob', name: 'Bob' }, cy = { id: 'cy', name: 'Cy' };
const posse = [ann, bob, cy];
const board = (n, extra = {}) => ({ mission: { tiles: Array.from({ length: n }, (_, i) => ({ name: 'T' + (i + 1) })), encounters: [] }, ...extra });
const pack = (extra = {}) => ({ id: 'g', name: 'Pack', count: 3, baseStats: { health: 4 }, ...extra });
const real = (list, name) => { const s = normalizeEnemyData(list.find((e) => e.name === name), false, 3); return { id: 'x', name, count: 2, baseStats: s, modifiedStats: { ...s } }; };

test('nobody is placed before the first tile, then everyone is on the newest', () => {
  assert.deepEqual(placeOf(board(0), 'ann'), []);
  assert.deepEqual(placeOf(board(3), 'ann'), [3]);
  assert.deepEqual(placeOf(board(3, { 'at:ann': [1] }), 'ann'), [1]);
  assert.deepEqual(placeOf(board(3, { 'at:ann': [9] }), 'ann'), [3]);
});

test('a model on the edge is on both tiles', () => {
  const s = board(4, { 'at:ann': [2] });
  const edge = { ...s, ...movePatch(s, 'ann', 3, { edge: true }) };
  assert.deepEqual(placeOf(edge, 'ann'), [2, 3]);
  assert.equal(tilesApart(edge, [2, 3], [3]), 0);
  assert.equal(tilesApart(edge, [2, 3], [4]), 1);
  assert.equal(tilesApart(edge, [1], [4]), 2);
  assert.deepEqual(movePatch(s, 'ann', 4, { edge: true }), { 'at:ann': null }, 'tiles that are not joined have no shared edge');
  // Terror on tile 3 and on tile 2 both reach it.
  for (const n of [2, 3]) assert.equal(horrorReach({ ...edge, 'at:g': [n] }, ann, pack(), 'tile'), 'yes');
  // A big enemy on an edge reaches Heroes on either tile.
  for (const n of [1, 2]) assert.equal(horrorReach({ ...board(4), 'at:ann': [n], 'at:g': [1, 2] }, ann, pack(), 'tile'), 'yes');
});

test('exploring moves nobody: the new tile joins the one most Heroes are on', () => {
  const s = board(4, { 'at:ann': [2], 'at:bob': [2] });
  const patch = explorePatch(s, posse);
  assert.deepEqual(patch, { 'link:5': [2], 'at:ann': [2], 'at:bob': [2], 'at:cy': [4] });
  const next = { ...board(5), ...patch };
  assert.deepEqual([placeOf(next, 'ann'), placeOf(next, 'cy'), linksOf(next, 5)], [[2], [4], [2]]);
  assert.equal(tilesApart(next, [5], [4]), 2);
  assert.deepEqual(explorePatch(board(0), posse), {});
});

test('one figure can leave its group, and moving the group gathers it again', () => {
  const g = pack();
  const s = { ...board(3), ...movePatch(board(3), 'g', 1, { group: g, figure: 1 }) };
  assert.deepEqual([figurePlace(s, g, 0), figurePlace(s, g, 1)], [[3], [1]]);
  assert.equal(horrorReach({ ...s, 'at:ann': [1] }, ann, g, 'tile'), 'yes');
  assert.equal(horrorReach({ ...s, 'at:ann': [1] }, ann, { ...g, figures: { 1: { wounds: 4 } } }, 'tile'), 'no', 'a defeated figure frightens nobody');
  assert.deepEqual(movePatch(s, 'g', 2, { group: g }), { 'at:g': [2], 'at:g:1': null });
  assert.deepEqual(gatherPatch(s, ['ann', 'bob'], 2), { 'at:ann': [2], 'at:bob': [2] });
  // A figure moved to the newest tile stays apart from a group that is elsewhere.
  const away = { ...board(3), 'at:g': [1] };
  assert.deepEqual(figurePlace({ ...away, ...movePatch(away, 'g', 3, { group: g, figure: 0 }) }, g, 0), [3]);
});

test('reach of Fear, Terror and Unspeakable Terror', () => {
  const reach = (n, range) => horrorReach(board(4, { 'at:ann': [n], 'at:g': [1] }), ann, pack(), range);
  assert.deepEqual([1, 2, 3].map((n) => reach(n, 'tile')), ['yes', 'no', 'no']);
  assert.deepEqual([1, 2, 3].map((n) => reach(n, 'tileOrNext')), ['yes', 'yes', 'no']);
  assert.deepEqual([1, 2, 3].map((n) => reach(n, 'adjacent')), ['ask', 'ask', 'no']);
  assert.equal(horrorReach(board(0), ann, pack(), 'tile'), 'ask', 'a fight without tiles still asks');
  assert.equal(reach(3, 'all'), 'yes');
});

test('Voices in the Dark start two tiles from the Lantern', () => {
  const s = (n) => board(4, { 'at:ann': [4], 'at:bob': [n] });
  assert.equal(voicesFor(s(4), bob, posse), null);
  assert.equal(voicesFor(s(3), bob, posse), null);
  assert.equal(voicesFor(s(2), bob, posse).hits, 'D6');
  assert.equal(voicesFor({ ...s(2), 'at:bob': [2, 3] }, bob, posse), null, 'half on a lit tile is lit');
  assert.equal(voicesFor(s(1), bob, [bob, cy]), null, 'no Lantern: the DM decides');
  assert.equal(voicesFor({ ...s(1), lanternBearerId: 'bob' }, bob, posse), null);
});

test('cards that change Voices in the Dark', () => {
  const nycto = { ...bob, madness: [{ name: 'Nyctophobia', roll: 45 }] }, glow = { ...bob, mutations: [{ name: 'Glowing Skin', roll: 21 }] };
  assert.equal(voicesHits(nycto), '2D6');
  assert.equal(voicesHits(glow), null);
  assert.equal(voicesHits({ ...bob, inventory: [{ id: 'hm', name: 'Hand Mirror' }] }), 'D3');
  const next = board(4, { 'at:bob': [3] });
  assert.equal(voicesFor(next, nycto, posse).hits, '2D6');
  // Both light rules are Elite abilities, so an ordinary group changes nothing.
  const elite = (list, name, ability) => ({ ...real(list, name), eliteAbilityList: [list.find((e) => e.name === name).eliteAbilities.find((t) => t.startsWith(ability))] });
  assert.equal(voicesFor(next, bob, posse, [real(officialEnemies, 'Creeping Shadows')]), null);
  assert.equal(voicesFor(next, bob, posse, [elite(officialEnemies, 'Creeping Shadows', 'The Power of Evil')]).hits, 'D6');
  const plain = real(hexcrawlEnemies, 'Occultist');
  assert.equal(voicesFor(board(4), bob, posse, [plain]), null);
  const occultist = elite(hexcrawlEnemies, 'Occultist', 'Void Lantern');
  assert.match(voicesFor(board(4), bob, posse, [occultist]).why, /Occultist/);
  assert.equal(voicesFor({ ...board(4), 'at:x': [3] }, bob, posse, [occultist]), null);
  assert.equal(spendMatches(bob), null);
  assert.deepEqual(spendMatches({ inventory: [{ id: 'm', name: 'Matches' }, { id: 'r', name: 'Rope' }] }).inventory.map((i) => i.name), ['Rope']);
});

test('cards pick the Heroes on their tile', () => {
  const s = board(3, { 'at:cy': [1], 'at:bob': [2, 3] });
  assert.deepEqual(heroesFor('A Random Hero on this Map Tile must pass a Luck 5+ test.', s, posse, 3).ids, ['ann', 'bob']);
  assert.deepEqual(heroesFor('Any Hero ending their move on this Map Tile takes 1 Hit.', s, posse, 1).ids, ['cy']);
  assert.deepEqual(heroesFor('Heroes not on the Lantern’s Map Tile', s, posse).ids, ['cy']);
  assert.equal(heroesFor('Every Hero takes 2 Hits (unless on an Interior Map Tile).', s, posse).ids.length, 3);
  assert.equal(heroesFor('Each Hero takes 2 Hits.', s, posse), null);
  assert.equal(heroesFor('Heroes on this Map Tile may not use Grit.', board(0), posse), null);
});

test('an encounter in play reminds only the Heroes on its tile', () => {
  const s = board(2, { 'at:cy': [1] });
  s.mission.encounters = [{ name: 'Acid Drips', tile: 1, activeCard: JSON.stringify({ effects: ['Any time a Hero starts their Activation on this Map Tile, they must pass an Agility 5+ test.', 'This Map Tile may be Scavenged up to 3 times.'] }) }];
  assert.equal(tileRules(s, cy).length, 1);
  assert.equal(tileRules(s, bob).length, 0);
});


test('moves guard only the affected heroes, figures and group positions',()=>{
  const view = board(3), other = board(3,{'at:bob':[1]});
  const move = s => movePatch(s,'ann',2);
  assert.deepEqual(checkedMove(view,other,move),{'at:ann':[2]});
  assert.throws(()=>checkedMove(view,other,s=>gatherPatch(s,['ann','bob'],2)));
  assert.throws(()=>checkedMove(view,board(3,{'at:ann':[1]}),move));
  const group = pack();
  assert.throws(()=>checkedMove(view,board(3,{'at:g:0':[1]}),s=>movePatch(s,'g',2,{group}),'g'));
  assert.throws(()=>checkedMove(view,board(3,{'at:g':[1]}),s=>movePatch(s,'g',2,{group,figure:1}),'g'));
  assert.throws(()=>checkedMove(view,board(3,{'link:3':[1]}),s=>movePatch(s,'ann',2,{edge:true})));
});

test('split stacks keep figure IDs and the last lone enemy never gathers its pack', () => {
  const g=pack(), s=board(3);
  Object.assign(s, moveFigures(s,g,[0,1],1));
  assert.deepEqual(enemyStacks(s,g).map(p=>p.indices),[[0,1],[2]]);
  Object.assign(s, moveFigures(s,g,[1],2));
  const last=enemyStacks(s,g).find(p=>p.on.includes(3));
  assert.equal(last.name,'Pack #3');
  Object.assign(s, moveFigures(s,g,last.indices,2,true));
  assert.deepEqual([0,1,2].map(i=>figurePlace(s,g,i)),[[1],[2],[2,3]]);
  const latest={...s,...moveFigures(s,g,[0],2)};
  assert.throws(()=>checkedMove(s,latest,x=>moveFigures(x,g,[0,1],3),'g'));
  assert.deepEqual(checkedMove(s,latest,x=>moveFigures(x,g,[1],3),'g'),{'at:g:1':[3]});
  Object.assign(s,movePatch(s,'g',3,{group:g}));
  assert.deepEqual(enemyStacks(s,g).map(p=>p.indices),[[0,1,2]]);
});

test('suggest unspent attackers by distance without excluding overrides', () => {
  const s=board(4,{'at:ann':[1],'at:g:0':[4],'at:g:1':[1],'at:g:2':[2]});
  assert.deepEqual(strikeOptions(s,pack(),ann).map(f=>f.index),[1,2,0]);
  assert.deepEqual(strikeOptions(s,pack(),ann,[1]).map(f=>[f.index,f.distance,f.used]),
    [[2,1,false],[0,2,false],[1,0,true]]);
});

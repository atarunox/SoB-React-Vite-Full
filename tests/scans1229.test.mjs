import test from 'node:test';
import assert from 'node:assert/strict';
import { printedThreats } from '../src/data/enemies/printedThreats.js';
import { otherWorldArtifacts } from '../src/data/items/otherWorldArtifacts.js';
import { gearCards } from '../src/data/items/gearCards.js';
import { copiesOf } from '../src/data/items/itemCopies.js';
import { DrawPile } from '../src/utils/drawPile.js';
import { collectGearMods } from '../src/utils/calculateStats.js';
import { officialEnemies } from '../src/data/enemyCards/officialEnemies.js';
import { HERO_DECKS } from '../src/data/heroDecks.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { challengeOf, challengeThreats } from '../src/utils/challenge.js';
import { startThreat, buildThreatGroups } from '../src/utils/threatGroups.js';
import { threatPool } from '../src/utils/threatDraw.js';
import { planCard } from '../src/utils/cardPlan.js';
import { rollSpec } from '../src/utils/enemyAttack.js';
import { castXp } from '../src/utils/heroDecks.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';

const deck = (level) => printedThreats.filter((c) => c.world === 'Mines' && c.level === level);
const total = (cards) => cards.reduce((n, c) => n + (c.copies || 1), 0);

test('the Low and Medium Mine Threat decks hold what is in the box, with the Spider and Warden packs', () => {
  assert.deepEqual([total(deck('low')), total(deck('medium'))], [70, 98]);
  const dead = deck('medium').find((c) => /Hungry Dead \+ 2/.test(c.name) && /Tentacles/.test(c.name));
  assert.equal(dead.enemies.find((e) => e.name === 'Hungry Dead').quantity, 'Peril');
  assert.deepEqual(deck('medium').filter((c) => /Black Fang/.test(c.name)).map((c) => !!c.rules), [true, false]);
});

test('the Targa Artifact deck has its first set of 20', () => {
  const targa = otherWorldArtifacts.filter((a) => a.world === 'Targa Plateau' && !a.noDraw);
  assert.equal(targa.length, 33);
  assert.equal(targa.reduce((n, a) => n + copiesOf(a, 'OW'), 0), 40);
  const by = (n) => targa.find((a) => a.name === n);
  assert.equal(collectGearMods({ Extra: by('Frozen Isopod') }).Grit, 1);
  assert.equal(collectGearMods({ Main: by('Plasma Sword') }).Initiative, 1);
  for (const a of targa.filter((x) => ['Gun', 'Hand Weapon'].includes(x.slot))) assert.ok(WEAPONS[a.id], a.name);
});

test('a doubled card can come up twice, and no more', () => {
  const pile = new DrawPile(['a', 'b'], (id) => (id === 'a' ? 2 : 1));
  assert.deepEqual([pile.draw(), pile.draw(), pile.draw()].sort(), ['a', 'a', 'b']);
  assert.equal(pile.draw(), null);
  assert.equal(pile.take('a'), false);
  pile.put('b'); pile.put('b');
  assert.equal(pile.size, 1);
});

test('every counted card is a real Gear card', async () => {
  const { readFileSync } = await import('node:fs');
  const text = readFileSync(new URL('../src/data/items/itemCopies.js', import.meta.url), 'utf8');
  const { mineArtifacts } = await import('../src/data/items/mineArtifacts.js');
  const gear = new Set(gearCards.map((g) => g.name)), all = new Set([...mineArtifacts, ...otherWorldArtifacts].filter((a) => !a.noDraw).map((a) => a.name));
  const fort = text.indexOf('const FORTRESS');
  for (const [, n] of text.slice(0, fort).matchAll(/"([^"]+)": \d/g)) assert.ok(gear.has(n), n);
  for (const [, n] of text.slice(fort).matchAll(/"([^"]+)": \d/g)) assert.ok(all.has(n), n);
  const doubles = [...text.slice(text.indexOf('const MINE'), fort).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(doubles.length, 40);
  for (const n of doubles) assert.ok(all.has(n), n);
  assert.equal(copiesOf(gearCards.find((g) => g.name === 'Dynamite')), 4);
  assert.equal(copiesOf({ name: 'Nothing like it' }), 1);
});

const S = { Mines: officialEnemies }, posse = [{ id: 'a', level: 1 }, { id: 'b', level: 1 }, { id: 'c', level: 1 }], HELL = { card: 'hell_bound' };

test('Hell Bound: its own decks, and every Enemy but the Heretic Preacher is Bound by Darkness', () => {
  const c = challengeOf(HELL);
  for (const level of ['low', 'medium', 'high']) assert.equal(total(challengeThreats(c, level, () => 0).cards), 5);
  assert.equal(total(c.darkness), 5);
  const sheet = (n) => officialEnemies.find((e) => e.name === n);
  for (const t of c.threats) for (const e of t.enemies) assert.ok(e.name === 'Spectral Horde' || sheet(e.name), e.name);
  for (let i = 0; i < 40; i++) for (const g of startThreat('Mines', 'medium', S, posse, HELL).groups) {
    assert.ok(g.traits.some((t) => t.name === 'Bound by Darkness'), g.name); // next to any Trait its own Threat card gives it
    assert.ok(g.modifiedStats.keywords.includes('Unholy'));
  }
  const boss = startThreat('Mines', 'epic', S, posse, HELL).groups;
  assert.equal(boss[0].name, 'Heretic Preacher');
  assert.ok(boss.length > 1 && boss[0].traits.length === 0 && boss.slice(1).every((g) => g.traits.some((t) => t.name === 'Bound by Darkness')));
  const [vermin] = buildThreatGroups(c.threats.find((t) => t.name === 'Hell Swarm' && t.level === 'high'), 'Mines', S, posse);
  assert.equal(vermin.baseStats.health, Number(sheet('Hell Vermin').stats.normal.health) + 3);
});

test('Soul Crush reads the Depth Track and Hero Level', () => {
  const [step] = planCard({ name: 'Soul Crush', tags: ['Darkness'], effects: [challengeOf(HELL).darkness[0].effect] }).steps;
  assert.deepEqual([step.who, step.do.kind, step.do.of, step.do.eachOf], ['each', 'hits', 'darkness', 'level']);
});

test('Spider pack: Webbed Egg Sacks and Worlds without a Threat deck', async () => {
  for (const [w, foe] of [['Mines', 'Void'], ['Targa Plateau', 'Ancient'], ['Trederra', 'Trench']]) {
    const { steps } = planCard(ENCOUNTER_DECKS[w].find((c) => c.name === 'Webbed Egg Sacks'));
    assert.deepEqual(steps.slice(1).map((s) => [s.do.kind, s.do.amount]), [['xp', '25'], ['marker', 'D3-1'], ['attack', undefined]], w);
    assert.ok(steps[3].do.enemies.includes(foe) && steps[3].when.posse === 'halfFail');
  }
  assert.deepEqual([(await rollSpec({ roll: () => [1] }, 'D3-1')).total, (await rollSpec({ roll: () => [3] }, 'D3-1')).total, (await rollSpec({ roll: () => [3] }, 'D3+1')).total], [0, 2, 4]);
  const pool = threatPool('Trederra', 'low');
  assert.equal(pool.cards.length, deck('low').length + 1 + 4 + 1 + 4); // plus the Rival Enemies, the Iron Swords and four Enemy Pack cards
  const spiders = pool.cards.find((c) => c.name === 'Trench Spiders and Egg Sacks');
  assert.deepEqual(buildThreatGroups(spiders, 'Trederra', S, posse).map((g) => g.name), ['Trench Spiders', 'Egg Sacks']);
});

test('the promo Sermons: first cast each Fight, and a number for each size', () => {
  const find = (d, n) => ({ ...HERO_DECKS[d].cards.find((c) => c.name === n), uid: n });
  const wrath = find('judgement', 'Wrath');
  const h = { xp: 0, ...castXp({ xp: 0 }, wrath, 1, null, 'fight 7 turn 1') };
  assert.deepEqual([h.xp, castXp(h, wrath, 1, null, 'fight 7 turn 2'), castXp(h, wrath, 1, null, 'fight 8 turn 1').xp], [10, null, 20]);
  assert.deepEqual(find('judgement', 'Voice of Command').sizes.map((s) => s[1]), [5, 7, 10, 12]);
});

test('Gear that is on no scan is out of play, but a Hero who owns one keeps it', async () => {
  const { filterHexGear } = await import('../src/utils/hexContent.js');
  const gone = gearCards.filter((g) => g.unscanned);
  assert.equal(gone.length, 60);
  const shop = new Set(filterHexGear(gearCards).map((g) => g.id));
  assert.ok(gone.every((g) => !shop.has(g.id)));
  assert.ok(gearCards.some((g) => g.id === 'skull_ring'), 'still found by id');
  for (const n of ['Dynamite', 'Pistol', 'Old Map', 'Matches']) assert.ok([...shop].some((id) => gearCards.find((g) => g.id === id).name === n), n);
  const pile = new DrawPile(['a']);
  pile.put('skull_ring');
  assert.deepEqual(pile.ids(), ['a']);
});

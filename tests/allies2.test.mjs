import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALLY_CARDS, ALLY_SPECIALTIES } from '../src/data/allies.js';
import * as A from '../src/utils/allies.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { HEROIC_EFFORTS } from '../src/data/heroicEfforts.js';
import * as H from '../src/utils/heroicEfforts.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { koStage } from '../src/utils/knockedOut.js';
import { startModes } from '../src/utils/adventureModes.js';
import { endAdventure } from '../src/utils/adventureEffects.js';

const mk = (o = {}) => ({ id: 'a', name: 'Ann', gold: 5000, inventory: [], gear: {}, stats: {}, level: 1, ...o });
const get = (card, specialty, more = {}, kind = 'advanced') => { const h = mk(more), spec = { card, kind, specialty }; return { ...h, ...A.hire(h, spec, A.hirePrice(spec, h), [h], 'x') }; };
const ally = (h) => h.allies[0];
const num = (h) => A.allyNumbers(ally(h));
const act = (h, f) => ({ ...h, ...A.changeAlly(h, 'x', f) });
const opts = (h) => getAttackOptions(A.fighter(ally(h)).hero);

test('all four West Allies and 28 Specialties have pictures and full charts', () => {
  for (const c of ['blacksmith', 'henchman', 'mule', 'dog']) { const a = ALLY_CARDS[c];
    for (const s of [a.basic, a.advanced, a.upgrades, a.mutations]) assert.ok(existsSync('public' + s.image), s.image);
    assert.deepEqual([a.upgrades.chart.length, a.mutations.chart.length], [6, 6]); }
  assert.equal(ALLY_SPECIALTIES.length, 28);
  for (const s of ALLY_SPECIALTIES) { assert.ok(existsSync('public' + s.image), s.image); assert.ok(num(get(s.card, s.id)).health > 0); opts(get(s.card, s.id)); }
});
test('prices and limits', () => {
  assert.deepEqual([['henchman', 'loco'], ['dog', 'stray_dog'], ['blacksmith', 'mutant_blacksmith'], ['mule', 'old_donkey']].map(([card, specialty]) => A.hirePrice({ card, specialty, kind: 'advanced' })), [300, 50, 300, 600]);
  assert.match(A.hireProblem([mk()], 'henchman', 'advanced', { specialty: 'hired_gun' }), /needs an Outlaw/);
  assert.equal(A.hireProblem([mk({ keywords: ['Outlaw'] })], 'henchman', 'advanced', { specialty: 'hired_gun' }), '');
  assert.match(A.hireProblem([get('dog', 'stray_dog')], 'dog', 'advanced', { specialty: 'stray_dog' }), /Limit 1 Stray Dog/);
  const two = mk({ allies: [1, 2].map((n) => ({ uid: 'h' + n, card: 'henchman', kind: 'basic' })) }), bob = mk({ id: 'b' });
  assert.match(A.hireProblem([two, bob], 'henchman', 'basic', { hero: two }), /per Hero/);
  assert.equal(A.hireProblem([two, bob], 'henchman', 'basic', { hero: bob }), '');
});
test('Henchman weapons follow his Specialty', () => {
  const plain = opts(get('henchman'));
  assert.deepEqual(plain.map((o) => [o.label, o.parts[0].dice, o.parts[0].damage, o.parts[0].canCrit]), [['Pick Axe', 2, 1, false], ['Pistol', 2, 0, false]]);
  const gun = opts(get('henchman', 'gunfighter')).find((o) => o.label === 'Pistol').parts[0];
  assert.deepEqual([gun.toHit, gun.canCrit], [3, true]);
  assert.equal(opts(get('henchman', 'hired_gun')).filter((o) => o.type === 'ranged').length, 3);
  const deputy = opts(get('henchman', 'frontier_deputy')).find((o) => o.type === 'ranged').parts[0];
  assert.deepEqual([deputy.hitDie, deputy.damageDie, deputy.dice], [8, 8, 2]);
  assert.equal(opts(get('henchman', 'indian_brave'))[0].parts[0].canCrit, true);
  const faith = get('henchman', 'followers_of_the_faith');
  assert.deepEqual(opts(faith).map((o) => o.type), ['melee']);
  assert.equal(getAttackOptions(A.fighter(ally(faith)).hero, { baseStats: { keywords: ['Undead'] } })[0].parts[0].damage, 2);
  assert.equal(A.canCarry(ally(faith), num(faith), { slot: 'Gun', weight: 1 }), false);
  const dove = get('henchman', 'tarnished_dove');
  assert.deepEqual([num(dove).health, num(dove).stats.Defense, num(dove).stats.Move], [4, '3+', 5]);
});
test('Loco keeps his Dynamite, and it does not become the Hero’s', () => {
  const h = get('henchman', 'loco');
  assert.deepEqual(ally(h).tokens, ['Dynamite', 'Dynamite']);
  assert.equal(A.takeToken(h, 'x', 0), null);
  const used = { ...h, ...A.takeToken(h, 'x', 0, true) };
  assert.equal(ally(used).tokens.length, 1);
  assert.equal(A.dismiss(used, 'x').sidebags, undefined);
  const over = { ...used, ...endAdventure(used, Math.random, true).patch };
  assert.equal(ally(over).over, true);
  assert.equal(ally({ ...over, ...A.keepOn(over, 'x', [over]) }).tokens.length, 2);
});
test('Upgrades and Mutations change Health, To Hit and Kick', () => {
  let h = act(get('henchman'), (a) => A.levelUp({ ...a, xp: 1 }, 3));
  assert.deepEqual([ally(h).health, num(h).health], [10, 10]);
  h = act(h, (a) => A.mutate(a, 4));
  assert.deepEqual([num(h).health, num(h).stats['Melee To-Hit']], [12, '5+']);
  let m = get('mule');
  assert.deepEqual([num(m).kick, num(m).kicks], [3, 1]);
  m = act(m, (a) => A.mutate(A.mutate(a, 4), 3));
  assert.deepEqual([ally(m).mutations, num(m).kick, num(m).kicks], [[3], 3, 2]);
  assert.equal(opts(m)[0].blocked, 'No attack dice.');
  m = act(m, (a) => ({ ...a, items: [{ id: 1 }, { id: 2 }], tokens: ['Tonic'], darkStone: 3 }));
  assert.deepEqual((({ items, tokens, darkStone }) => [items.length, tokens, darkStone])(A.fuse(ally(m), [1, 6, 3, 2, 5, 5])), [1, ['Tonic'], 2]);
  assert.deepEqual(num(get('mule', 'iron_mule')).carry, { weight: 20, darkStone: 999, tokens: 10 });
  assert.deepEqual(num(get('mule', 'old_donkey')).carry, { weight: 5, darkStone: 999, tokens: 3 });
});
test('first rolls, a Stray Dog growing up, and the Sidekick', () => {
  const mutant = get('blacksmith', 'mutant_blacksmith');
  assert.deepEqual([ally(act(mutant, (a) => A.startRoll(a, 2))).health, A.startRoll(ally(mutant), 5).mutations], [5, [3]]);
  const art = ally(get('blacksmith', 'dark_stone_artisan'));
  assert.equal(A.allyNumbers(A.startRoll(art, 6)).stats['Melee To-Hit'], '4+');
  const up = A.startRoll(art, 1);
  assert.deepEqual([up.upgrades, A.allyNumbers(up).health, A.startRoll(up, 1)], [[3], 10, null]);
  assert.equal(getAttackOptions(A.fighter({ ...art, darkStone: 3 }).hero)[0].parts[0].damage, 3);
  const dog = ally(get('dog', 'stray_dog'));
  assert.deepEqual([dog.health, A.growUp(dog)], [5, null]);
  const grown = A.growUp({ ...dog, xp: 1 });
  assert.deepEqual([grown.health, grown.xp, A.specialtyOf(grown)], [8, 0, null]);
  const side = A.levelUp({ ...ally(get('henchman')), xp: 1 }, 6), back = A.reviveSelf(A.wear(side, { currentHealth: 0 }));
  assert.deepEqual([back.health, back.dead, A.reviveSelf(back)], [6, undefined, null]);
});
test('Dogs help Scavenge, Henchmen Check it Out, a Mule gives its load back', () => {
  assert.equal(A.scavengeHelp([mk()]), null);
  assert.equal(A.scavengeHelp([get('dog', null, {}, 'basic')]).dice, 1);
  assert.equal(A.scavengeHelp([act(get('dog'), (a) => ({ ...a, upgrades: [1] }))]).dice, 2);
  assert.equal(A.scouts([get('henchman'), get('henchman', 'gunfighter', { id: 'b' }), get('dog', null, { id: 'c' })]).length, 1);
  const both = { ...ally(get('henchman')), upgrades: [1], mutations: [6] };
  assert.deepEqual([A.checkDice(both), A.checkRoll(both, [1, 4, 5]).total], [3, 10]);
  let m = get('mule', null, { inventory: [{ id: 'i', name: 'Keg', weight: 2 }], darkStone: 4 }, 'basic');
  m = { ...m, ...A.handItem(m, 'x', 'i') }; m = { ...m, ...A.moveStone(m, 'x', 4) };
  assert.deepEqual([m.inventory.length, m.darkStone], [0, 0]);
  const end = { ...m, ...endAdventure(m, Math.random, true).patch };
  assert.deepEqual([end.inventory.length, end.darkStone, end.allies], [1, 4, []]);
  const dog = get('dog');
  assert.equal(A.canCarry({ ...ally(dog), tokens: ['Tonic'] }, num(dog), { weight: 1 }), false);
});
test('Heroic Efforts: 15 cards, drawn without repeats, and played once', () => {
  assert.equal(HEROIC_EFFORTS.reduce((n, c) => n + c.copies, 0), 15);
  for (const c of HEROIC_EFFORTS) assert.ok(existsSync(`public/assets/images/heroCards/heroic-${c.id}.jpg`), c.id);
  const heroes = [mk({ level: 1 }), mk({ id: 'b', level: 4 })];
  assert.deepEqual([H.perFight(heroes), H.perFight(heroes.slice(1)), H.perFight([...heroes, mk({ id: 'c' })])], [1, 2, 0]);
  assert.deepEqual([H.struggling(heroes[0], heroes), H.struggling(heroes[1], heroes), H.struggling({ ...heroes[1], failedLast: true }, heroes)], ['Level 1', '', 'failed their last Mission']);
  let state = { active: true, mission: { modes: startModes(['heroic'], heroes) } };
  state = { ...state, ...H.drawFor(state, Array(15).fill('a'), Array(15).fill(0.5)).town };
  const hand = H.handOf(H.heroicOf(state), 'a');
  assert.equal(hand.length, 15); assert.equal(hand.filter((c) => c === 'rally').length, 2);
  assert.equal(H.drawFor(state, ['b'], [0]), null);
  const just = H.play(heroes[0], state, 'just_cause');
  assert.equal(calculateCurrentStats({ ...heroes[0], ...just.heroes[0] }).stats.Armor, '5+');
  assert.equal(H.handOf(H.heroicOf({ ...state, ...just.town }), 'a').length, 14);
  assert.equal(H.play({ ...heroes[0], maxHealth: 5, currentHealth: 5, maxSanity: 5, currentSanity: 5 }, state, 'wont_stay_down'), null);
  const down = { ...heroes[0], maxHealth: 5, currentHealth: 0, maxSanity: 5, currentSanity: 5 };
  assert.equal(koStage({ ...down, ...H.play(down, state, 'wont_stay_down').heroes[0] }), 'heal');
  assert.equal(endAdventure(mk(), Math.random, 'failed').patch.failedLast, true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DECK_CLASSES, HERO_DECKS, newCardDecks } from '../src/data/heroDecks.js';
import { addCard, castResult, castXp, enhance, spiritResult, cardUsed, deckOf, deckPool, dropCard, editCard, keepDrawn, owedDraws, ownCard, payFor, readyCards, spendMore, startDraw, useStamp } from '../src/utils/heroDecks.js';
import { printedReference } from '../src/data/printedHeroReference.js';

const mk = (heroClass, o = {}) => ({ id: heroClass, heroClass, stats: {}, ...o });
const names = (h) => deckOf(h).map((c) => c.name);

test('scanned decks are whole and every card has its picture', () => {
  assert.deepEqual(['tricks', 'blessing', 'judgement', 'battle', 'protection', 'shapeshifting', 'wanderer'].map((d) => HERO_DECKS[d].cards.length), [8, 10, 9, 6, 6, 6, 12]);
  for (const d of Object.values(HERO_DECKS)) for (const c of d.cards) assert.ok(existsSync('public' + c.image), c.image);
  assert.equal(printedReference.find((g) => g.category === 'Gambler · Gambling Tricks').entries.length, 8);
  for (const c of Object.values(DECK_CLASSES)) for (const s of c.start) assert.ok(s.from.every((d) => HERO_DECKS[d]));
});
test('each class starts with its printed cards and is owed its printed draws', () => {
  const owed = (h) => owedDraws(h).map((d) => [d.from.length, d.draw, d.left]);
  assert.deepEqual([names(mk('Gambler')), owed(mk('Gambler'))], [["Fortune's Favor"], [[1, 2, 1]]]);
  assert.deepEqual([names(mk('Preacher')), owed(mk('Preacher'))], [['Faith Healing'], [[1, 2, 1], [1, 2, 1]]]);
  assert.deepEqual(names(mk('DarkStoneShaman', { selectedClassCard: { name: 'Spirit Shaper' } })), ['Bear Form']);
  assert.deepEqual([owed(mk('Sorcerer')), owed(mk('SamuraiWarrior')), owed(mk('Daimyo'))], [[[4, 2, 1], [4, 2, 1]], [[1, 3, 2]], [[3, 2, 1], [3, 2, 1]]]);
  assert.deepEqual([owed(mk('Kitsune', { classCard: { name: 'Elemental Spirit' } })), owed(mk('Outlaw')), names(mk('Outlaw'))], [[[4, 2, 1]], [], []]);
});
test('"New" cards on Upgrades name the right decks', () => {
  assert.deepEqual(['New Blessing Sermon.', 'New Sermon. You may now hold 5 more', 'New Spirit Magik Battle or Protection Spell.', 'New Samurai Battle Tactic.', 'New Wanderer Samurai Battle Tactic.', 'New Gambling Trick.', 'Draw 2 new Samurai Battle Tactics'].map((t) => newCardDecks(t)?.join()),
    ['blessing', 'blessing,judgement', 'battle,protection', 'warrior,wanderer,daimyo', 'wanderer', 'tricks', undefined]);
  assert.equal(owedDraws(mk('Preacher', { upgradeTree: [{ name: 'Belief', description: 'New Blessing Sermon.' }] })).at(-1).why, 'Belief');
});
test('a draw is 2 cards nobody has, saved until 1 is kept', () => {
  let ann = mk('Gambler'); const bob = { ...mk('Gambler'), id: 'Bob', deckCards: [{ uid: 'z', deck: 'tricks', id: 'cheat', from: 'start:0' }] };
  for (let i = 0; i < 40; i++) { const ids = startDraw(ann, 'start:0', 'tricks', [ann, bob]).deckDraw.ids; assert.ok(ids.length === 2 && ids[0] !== ids[1] && !ids.includes('cheat') && !ids.includes('fortunes-favor')); }
  ann = { ...ann, ...startDraw(ann, 'start:0', 'tricks', [ann, bob], () => 0) };
  assert.equal(startDraw(ann, 'start:0', 'tricks', [ann, bob]), null);
  assert.deepEqual([keepDrawn(ann, ['bluff']), keepDrawn(ann, ann.deckDraw.ids)], [null, null]);
  assert.equal(deckPool('tricks', [ann, bob]).length, 4);
  ann = { ...ann, ...keepDrawn(ann, [ann.deckDraw.ids[0]], () => 'u1') };
  assert.deepEqual([names(ann).length, owedDraws(ann), ann.deckDraw, deckPool('tricks', [ann, bob]).length], [2, [], null, 5]);
  assert.equal(owedDraws({ ...ann, ...dropCard(ann, 'u1') }).length, 1);
});
test('real cards can be added by name when a deck is not scanned', () => {
  let sam = mk('SamuraiWarrior'); const own = ownCard({ name: ' Shoulder to Shoulder ', cost: '2', cast: '', xp: 'x', text: '' });
  assert.deepEqual([own, ownCard({ name: ' ' })], [{ name: 'Shoulder to Shoulder', cost: 2 }, null]);
  sam = { ...sam, ...addCard(sam, 'start:0', 'warrior', { own }, 'u') };
  assert.deepEqual([owedDraws(sam)[0].left, addCard(sam, 'start:0', 'wanderer', { own }), startDraw(sam, 'start:0', 'warrior', [sam]).deckDraw.keep], [1, null, 1]);
  sam = { ...sam, ...editCard(sam, 'u', ownCard({ ...own, cost: 3 })) };
  assert.equal(deckOf(sam)[0].cost, 3);
  const shaman = mk('DarkStoneShaman', { classCard: { name: 'Spirit Shaper' } });
  assert.equal(deckOf({ ...shaman, ...editCard(shaman, 'fixed:Bear Form', ownCard({ name: 'x', text: 'Become a Bear' })) })[0].cast, 11);
});
test('using a card spends its tokens once a turn, and a new turn refills Faith but not Fortune', () => {
  let p = mk('Preacher'); const card = deckOf(p)[0], stamp = useStamp(card, { field: {}, adventure: { active: true, turn: 3 } });
  p = { ...p, ...payFor(p, card, 2, stamp) };
  assert.deepEqual([p.currentFaith, cardUsed(p, card, stamp), cardUsed(p, card, 'turn 4'), payFor(p, card, 1, stamp), payFor(p, card, 1, 'turn 4'), spendMore(p, 1)], [0, true, false, null, null, null]);
  assert.deepEqual([readyCards(p).currentFaith, readyCards(p).usedOnce], [2, {}]);
  let g = mk('Gambler'); const favor = deckOf(g)[0];
  g = { ...g, ...payFor(g, favor, 1, 'now') };
  assert.deepEqual([g.currentFortune, 'currentFortune' in readyCards(g)], [2, false]);
  const down = { uid: 'd', scope: 'fight' };
  assert.equal(useStamp(down, { field: { groups: [1], fightId: 'f', turn: { round: 2 } } }), 'fight f');
});
test('the casting roll counts the highest 2 dice and sees doubles there', () => {
  const smite = HERO_DECKS.judgement.cards.find((c) => c.name === 'Smite');
  assert.deepEqual(castResult(smite, [4, 4]), { total: 8, passed: false, short: 1, doubles: true });
  assert.deepEqual(castResult(smite, [4, 4], 1).passed, true);
  assert.deepEqual(castResult(smite, [1, 5, 1, 4]), { total: 9, passed: true, short: 0, doubles: false });
});

const cardIn = (deck, name) => ({ ...HERO_DECKS[deck].cards.find((c) => c.name === name), uid: 'u' });
test('Spirit Magik assigns the best dice up to the Power Level', () => {
  const bear = cardIn('shapeshifting', 'Bear Form'), fire = cardIn('protection', 'Inner Fire');
  assert.deepEqual(spiritResult(bear, [6, 5, 1, 1]), { total: 11, counted: null, assigned: 2, passed: true, surge: true });
  assert.deepEqual([spiritResult(bear, [5, 5, 5]).passed, spiritResult(bear, [1, 1]).surge], [false, false]);
  assert.deepEqual([spiritResult(fire, [4, 4, 3, 6, 5, 4]).counted, spiritResult(fire, [3, 1]).passed], [4, false]);
  assert.deepEqual([enhance({ darkStone: 2 }, bear, 0), enhance({ darkStone: 2 }, bear, 2), enhance({ darkStone: 0 }, bear, 0)], [{ darkStone: 1 }, null, null]);
});
test('Spell XP: once an Adventure for a first cast, by the count for the rest', () => {
  const bear = cardIn('shapeshifting', 'Bear Form'), mission = { active: true, mission: { id: 'm' } };
  const h = { xp: 5, ...castXp({ xp: 5 }, bear, 1, mission) };
  assert.deepEqual([h.xp, castXp(h, bear, 1, mission), castXp(h, bear, 1, { active: true, mission: { id: 'n' } }).xp], [35, null, 65]);
  assert.deepEqual([castXp({ xp: 0 }, cardIn('battle', 'Tribal Wrath'), 3).xp, castXp({ xp: 0 }, cardIn('battle', 'Lightning Field'), 1)], [15, null]);
});
test('Battle Tactics that spend up to the Hero Level, or work many times a turn', () => {
  const sam = mk('WanderingSamurai', { level: 2, currentFury: 9 }), pay = (n, spend, level = 2) => payFor({ ...sam, level }, cardIn('wanderer', n), spend, 't');
  assert.deepEqual([pay('Meditation', 3), pay('Meditation', 2).currentFury], [null, 3]);
  const uses = (p) => Object.keys(p.usedOnce).length;
  assert.deepEqual([uses(pay('Rejuvenate', 4)), uses(pay('Flowing Water', 3)), uses(pay('Flowing Water', 3, 3))], [0, 1, 0]);
});

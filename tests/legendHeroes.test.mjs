import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ADVENTURE_HEROES } from '../src/data/adventureHeroes.js';
import { LEGEND_CLASS_CARDS, LEGEND_DECKS, LEGEND_GEAR, LEGEND_PERSONAL } from '../src/data/legendHeroes.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { personalDeck } from '../src/data/items/personalDecks.js';
import skillGreek from '../src/data/skillTrees/skillTree_GreekChampion.js';
import skillKnight from '../src/data/skillTrees/skillTree_QuestingKnight.js';
import greekChart from '../src/data/levelingCharts/greekchampionLevelingChart.js';
import knightChart from '../src/data/levelingCharts/questingknightLevelingChart.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { calculateCurrentStats, gearPools } from '../src/utils/calculateStats.js';
import { heroPool } from '../src/utils/heroPools.js';
import { activeKeywords } from '../src/utils/keywords.js';
import { levelParts, parseReward } from '../src/utils/progression.js';
import { startAdventure, endAdventure } from '../src/utils/adventureEffects.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { curse, curseOf } from '../src/utils/transformCurses.js';
import { addCard, addFury, countIn, deckOf, discardGift, finishQuest, furyOwed, keepDrawn, markQuest, owedDraws, payFor, questNeed, readyCards, startDraw, takeStored } from '../src/utils/heroDecks.js';

const make = (heroClass, upgrade = 0, more = {}) => {
  const card = LEGEND_CLASS_CARDS[heroClass].classCards[upgrade], h = { id: heroClass, heroClass, selectedClassCard: card, level: 1, ...newHeroBase(ADVENTURE_HEROES[heroClass], card), ...more };
  return { ...h, maxHealth: h.health, currentHealth: h.health, maxSanity: h.sanity, currentSanity: h.sanity, ...grantStartingGear(h) };
};
const give = (h, key, deck, id) => ({ ...h, ...addCard(h, key, deck, { id }, id) });
const owed = (h) => owedDraws(h).map((d) => d.key);

test('every scanned card has its picture and the counts match the scans', () => {
  assert.deepEqual(Object.values(LEGEND_DECKS).map((d) => d.cards.length), [5, 9, 6, 6, 6, 6, 6, 8, 6]);
  for (const c of Object.values(LEGEND_DECKS).flatMap((d) => d.cards)) assert.ok(existsSync('public' + c.image), c.id);
  for (const i of [...LEGEND_GEAR, ...LEGEND_PERSONAL]) assert.ok(cardPicture(i.id) && existsSync('public' + cardPicture(i.id)), i.id);
  assert.deepEqual([personalDeck('Greek Champion').cards.length, personalDeck('Questing Knight').cards.length], [6, 6]);
  assert.ok(personalDeck('Bandido').cards.every((c) => !c.tags.includes('Greek') && !c.tags.includes('Knight')));
});
test('charts are whole and every bonus is one the app can add', () => {
  for (const t of [skillGreek, skillKnight]) { assert.deepEqual(t.map((r) => r.length), [4, 4, 4, 4]); for (const s of t.flat()) assert.ok(s.bonus == null || parseReward(s.bonus)?.length, s.name); }
  for (const c of [greekChart, knightChart]) for (let n = 3; n <= 12; n++) assert.ok(levelParts(c[n]).length, String(n));
  assert.deepEqual(levelParts(greekChart[7]), [{ mix: 'Peril' }]);
});
test('starting Upgrades change the sheet and the starting gear', () => {
  const hunter = make('Greek Champion', 1);
  assert.deepEqual([hunter.stats['Ranged To-Hit'], hunter.stats['Melee To-Hit']], ['3+', '4+']);
  const worn = (h) => [...new Set([...Object.values(h.gear), ...h.inventory].map((i) => i?.name))];
  assert.ok(worn(hunter).includes('Bow of the Hunt') && !worn(hunter).includes('Aegis Shield'));
  assert.ok(worn(make('Questing Knight', 0)).includes('Dragon Sword'));
  assert.ok(activeKeywords(make('Questing Knight', 1)).includes('Holy'));
});
test('a Greek Champion: Patron, Nemesis, then a Gift slot that refills', () => {
  let h = make('Greek Champion', 2);
  assert.deepEqual(owed(h), ['start:0', 'start:1']);
  h = give(h, 'start:0', 'patron', 'zeus');
  assert.equal(gearPools(h).Health - gearPools(make('Greek Champion', 2)).Health, 3);
  h = give(h, 'start:1', 'nemesis', 'hera');
  assert.deepEqual(heroPool(h), { name: 'Favor', field: 'currentFavor', max: 6, refills: false, value: 0 });
  const draw = startDraw(h, 'gift:0', 'giftzeus', [h], () => 0.3);
  assert.equal(draw.deckDraw.ids.length, 1);
  h = { ...h, ...draw }; h = { ...h, ...keepDrawn(h, h.deckDraw.ids, () => 'g') };
  assert.deepEqual(owed(h), []);
  const card = deckOf(h).find((c) => c.uid === 'g');
  assert.equal(payFor(h, card, card.cost, 't1'), null);
  const spent = payFor({ ...h, currentFavor: 5 }, card, card.cost, 't1');
  assert.equal(spent.currentFavor, 5 - card.cost);
  assert.deepEqual(owed({ ...h, ...spent }), ['gift:0']);
  assert.equal(discardGift({ ...h, currentFavor: 1 }, card, 't1').currentFavor, 0);
  assert.equal(payFor({ ...h, currentFavor: 5 }, deckOf(h)[0], 0, 't1'), null);
  assert.deepEqual(owed({ ...h, upgradeTree: [{ name: 'Champion of Olympus' }, { name: 'Vested Interest' }] }), ['patron:2', 'gift:extra']);
});
test('Guided Hand, the Owl Companion and Divine Nemesis Fury', () => {
  let h = give(make('Greek Champion'), 'start:0', 'patron', 'apollo');
  h = give(h, 'gift:0', 'giftapollo', 'guided-hand');
  const hand = () => deckOf(h).find((c) => c.id === 'guided-hand');
  assert.equal(hand().dice.length, 3);
  const once = { ...h, ...takeStored(h, hand(), 0, 'a') };
  assert.equal(takeStored(once, deckOf(once).find((c) => c.id === 'guided-hand'), 0, 'a'), null);
  for (const t of ['a', 'b', 'c']) h = { ...h, ...takeStored(h, hand(), 0, t) };
  assert.equal(hand(), undefined);
  let owl = give(give(make('Greek Champion'), 'start:0', 'patron', 'athena'), 'gift:0', 'giftathena', 'owl-companion');
  owl = { ...owl, currentFavor: 3 }; owl = { ...owl, ...payFor(owl, deckOf(owl)[1], 3, 't') };
  assert.ok(deckOf(owl)[1].out && owed(owl).includes('gift:0'));
  assert.equal(furyOwed({ ...h, level: 2 }), 0);
  const angry = { ...h, level: 6, ...addFury({ ...h, level: 6 }, 3) };
  assert.deepEqual([furyOwed(angry), heroPool(angry).max], [1, heroPool(h).max - 1]);
});
test('a Questing Knight: Honor comes back, Heraldry and Knightly Quests', () => {
  let h = give(make('Questing Knight', 2), 'start:0', 'heraldry', 'grail-knight');
  h = give(h, 'start:1', 'quest', 'quest-for-redemption');
  assert.equal(heroPool(h).value, 3);
  assert.equal(readyCards({ ...h, currentHonor: 0 }).currentHonor, 3);
  const quest = () => deckOf(h).find((c) => c.quest);
  assert.equal(questNeed(h, quest()), 8);
  assert.equal(finishQuest(h, quest()), null);
  h = { ...h, ...markQuest(h, quest().uid, 8) };
  const done = finishQuest(h, quest());
  assert.deepEqual([done.maxSanity - h.maxSanity, done.maxCorruption], [4, (h.maxCorruption ?? 5) + 2]);
  assert.deepEqual(owed({ ...h, ...done }), ['start:1']);
  let v = give(make('Questing Knight'), 'start:1', 'quest', 'quest-of-valor');
  v = { ...v, ...markQuest(v, 'quest-of-valor', 11, 'count') };
  assert.deepEqual([countIn(v, 'quest-of-valor').deckCards[0].marks, countIn(v, 'quest-of-valor').deckCards[0].count], [2, 0]);
  const queen = give(make('Questing Knight'), 'start:0', 'heraldry', 'queens-knight');
  assert.equal(calculateCurrentStats(queen).stats['Spirit Armor'], '5+');
});
test('attacks know the new weapons', () => {
  const melee = (h, target) => getAttackOptions(h, target).find((o) => o.id === 'melee');
  const slayer = make('Questing Knight', 0);
  assert.deepEqual(['Medium', 'Large', 'Extra Large'].map((Size) => melee(slayer, { Size }).parts[0].damage), [1, 2, 3]);
  assert.equal(melee(slayer, {}).parts[0].dice, 3);
  const valiant = melee(make('Questing Knight', 2), {}).choices.find((c) => c.cost.honor);
  assert.equal(valiant.limit, 'turn');
  const bow = getAttackOptions(make('Greek Champion', 1), { keywords: ['Myth'] }).find((o) => o.type === 'ranged');
  assert.deepEqual([bow.parts[0].dice, bow.parts[0].critOn, bow.parts[0].damage], [2, 5, 1]);
});
test('an Adventure starts with Favor, and a Pig Hero changes back when it ends', () => {
  const { patch, log } = startAdventure(make('Greek Champion', 2));
  assert.deepEqual([patch.currentFavor, patch.currentGrit], [2, 2]);
  assert.ok(log.some((l) => /Divine Blood/.test(l)));
  const pig = { ...make('Greek Champion'), }; Object.assign(pig, curse(pig, 'Pig Hero', 'x'));
  assert.equal(calculateCurrentStats(pig).stats['Melee To-Hit'], '5+');
  assert.equal(curseOf({ ...pig, ...endAdventure(pig).patch }), null);
});

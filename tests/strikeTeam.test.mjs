import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { isStrikeHero, STRIKE_CLASS_CARDS, STRIKE_DECKS, STRIKE_GEAR, STRIKE_HEROES, STRIKE_PERSONAL, WEAPONS_OF_WAR } from '../src/data/strikeTeam.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { personalDeck } from '../src/data/items/personalDecks.js';
import tree from '../src/data/skillTrees/skillTree_StrikeTeam.js';
import chart from '../src/data/levelingCharts/strikeTeamLevelingChart.js';
import { MISSIONS } from '../src/data/missions.js';
import { planCard } from '../src/utils/cardPlan.js';
import { holdBack } from '../src/utils/holdBack.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { heroPool } from '../src/utils/heroPools.js';
import { activeKeywords } from '../src/utils/keywords.js';
import { levelParts, parseReward } from '../src/utils/progression.js';
import { endAdventure, startAdventure } from '../src/utils/adventureEffects.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';
import { deckOf, keepDrawn, owedDraws, payFor, startDraw } from '../src/utils/heroDecks.js';
import { bringWeapon, strikePenalty, unlockWeapon, warWeapon } from '../src/utils/strikeTeam.js';

const make = (kind, upgrade = 0, faction = 'The Union', more = {}) => {
  const heroClass = 'Trederran - ' + kind, set = STRIKE_CLASS_CARDS[heroClass], card = set.classCards[upgrade];
  const h = { id: kind, heroClass, selectedClassCard: card, selectedFaction: set.factions.find((f) => f.name === faction), level: 1, ...newHeroBase(STRIKE_HEROES[heroClass], card), ...more };
  return { ...h, maxHealth: h.health, currentHealth: h.health, maxSanity: h.sanity, currentSanity: h.sanity, ...grantStartingGear(h) };
};
test('scanned cards, pictures and counts', () => {
  assert.deepEqual(Object.values(STRIKE_DECKS).map((d) => d.cards.length), [6, 5, 5, 5, 5, 5, 5]);
  for (const c of Object.values(STRIKE_DECKS).flatMap((d) => d.cards)) assert.ok(existsSync('public' + c.image), c.id);
  for (const i of [...STRIKE_GEAR, ...STRIKE_PERSONAL]) assert.ok(cardPicture(i.id) && existsSync('public' + cardPicture(i.id)), i.id);
  assert.deepEqual([STRIKE_GEAR.length, WEAPONS_OF_WAR.length, personalDeck('Trederran - Engineer').cards.length], [18, 6, 12]);
});
test('the shared charts only hold bonuses the app can add', () => {
  assert.deepEqual(tree.map((r) => r.length), [4, 4, 4, 4]);
  for (const s of tree.flat()) assert.ok(s.bonus == null || parseReward(s.bonus)?.length, s.name);
  for (let n = 3; n <= 11; n++) assert.ok(levelParts(chart[n]).length, String(n));
});
test('Strike, Factions and their own rules', () => {
  assert.ok(isStrikeHero(make('Sergeant')) && !isStrikeHero({ heroClass: 'Trederran Veteran' }));
  assert.equal(heroPool(make('Engineer')).max, 6);
  assert.equal(heroPool(make('Engineer', 0, 'Kharkarus Konfederacy')).max, 5);
  assert.equal(heroPool(make('Specialist', 0, 'Royal Foundry', { mutations: [{ name: 'A' }, { name: 'B' }] })).max, 7);
  assert.equal(calculateCurrentStats(make('Legionnaire', 0, 'Shintaro Core')).stats.Armor, '5+');
  assert.ok(activeKeywords(make('Sergeant', 0, 'Liberation Army')).includes('Fanatic'));
  assert.ok(activeKeywords(make('Sergeant', 0, 'The Union', { upgradeTree: [tree[0][0]] })).includes('Scout'));
  const lib = make('Sergeant', 0, 'Liberation Army');
  assert.deepEqual([true, 'failed'].map((r) => endAdventure(lib, () => 0.5, r).patch.maxSanity - lib.maxSanity), [1, -2]);
  assert.equal(strikePenalty([make('Sergeant'), make('Engineer')]), 0);
  assert.equal(strikePenalty([make('Sergeant'), make('Engineer', 0, 'Royal Foundry'), make('Specialist', 0, 'Shintaro Core')]), 2);
  assert.equal(heroPool({ ...make('Engineer'), strikePenalty: 2 }).max, 4);
});
test('one Team Ability card each Adventure, gone when it is played or the Adventure ends', () => {
  let h = make('Specialist', 0);
  assert.deepEqual(owedDraws(h), []);
  const { patch } = startAdventure(h);
  h = { ...h, ...patch };
  assert.equal(h.currentStrike, heroPool(h).max);
  const [owed] = owedDraws(h);
  assert.deepEqual([owed.key, owed.draw, owed.left], ['team', 1, 1]);
  assert.ok(['team', 'teamunion'].includes(owed.from[0]));
  h = { ...h, ...startDraw(h, 'team', owed.from[0], [h]) }; h = { ...h, ...keepDrawn(h, h.deckDraw.ids, () => 'x') };
  assert.deepEqual([owedDraws(h).length, deckOf(h).length], [0, 1]);
  h = { ...h, ...payFor(h, deckOf(h)[0], 0, 't') };
  assert.deepEqual([owedDraws(h).length, deckOf(h).length], [0, 0]);
  assert.equal(endAdventure({ ...h, teamDue: 1 }).patch.teamDue, 0);
});
test('Weapons of War swap, and locked ones wait for Camp', () => {
  let h = make('Specialist', 1);
  h = { ...h, ...bringWeapon(h, 'DSC-4 Light Machine Gun') };
  assert.equal(warWeapon(h).name, 'DSC-4 Light Machine Gun');
  warWeapon(h).mark = 'kept';
  h = { ...h, ...bringWeapon(h, 'Piranha Chain Blade') };
  assert.equal([...Object.values(h.gear), ...h.inventory].filter((i) => i?.tags?.includes('Weapons of War') && i.name !== 'Piranha Chain Blade').length, 0);
  assert.equal(bringWeapon(h, 'XR5 Comm Unit'), null);
  h = { ...h, ...unlockWeapon(h, 'XR5 Comm Unit') };
  assert.equal(warWeapon({ ...h, ...bringWeapon(h, 'XR5 Comm Unit') }).name, 'XR5 Comm Unit');
  assert.equal(warWeapon({ ...h, ...bringWeapon(h, 'DSC-4 Light Machine Gun') }).mark, 'kept');
  assert.equal(bringWeapon(make('Sergeant'), 'Piranha Chain Blade'), null);
});
test('attacks spend Strike', () => {
  const guns = (h, t = {}) => getAttackOptions(h, t).filter((o) => o.type === 'ranged');
  const carbine = guns(make('Legionnaire'))[0];
  assert.deepEqual([carbine.parts[0].dice, carbine.parts[0].damageDie, carbine.choices.find((c) => c.cost.strike).max], [1, 8, 3]);
  const trench = guns(make('Sergeant'))[0];
  assert.deepEqual([trench.parts[0].canCrit, trench.parts[0].hitsEach], [false, '2|3']);
  assert.equal(guns(make('Engineer', 0, 'Republic of Tar-Kon'))[0].parts[0].damage, 2);
  const trained = guns(make('Legionnaire', 0, 'The Union', { upgradeTree: [{ name: 'Expert Training', applied: true }, { name: 'Fire Team', applied: true }] }))[0];
  assert.deepEqual(trained.choices.map((c) => c.cost.strike).sort(), [1, 2]);
});
test('the Adventure Book: 8 story Missions and 2 Tank Missions', () => {
  const book = MISSIONS.filter((m) => m.pack.startsWith('Trederran Strike Team'));
  assert.equal(book.length, 10);
  assert.equal(book.filter((m) => m.story).length, 8);
  const lurch = book.find((m) => m.name === 'Lost Signal');
  const at = (dice) => holdBack({ darkness: 12, depth: 1, turn: 1, mission: { card: lurch.id }, hbtdThreshold: 7, growingDreadSpaces: [], bloodSpatterSpaces: [] }, dice).darkness;
  assert.deepEqual([at([1, 5]), at([1, 4]), at([1, 1])], [11, 10, 12]);
  assert.ok(planCard({ rules: book.find((m) => m.name === 'Cut Off').win }));
});
test('Rival Enemies are in the Western, Fortress and Spanish Fort decks', async () => {
  const { isRival, threatPool } = await import('../src/utils/threatDraw.js');
  for (const world of ['Mines', 'Forbidden Fortress', 'Spanish Fort']) assert.deepEqual(['low', 'medium', 'high', 'epic'].map((l) => threatPool(world, l).cards.filter(isRival).length), [4, 4, 4, 3], world);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ADVENTURE_HEROES } from '../src/data/adventureHeroes.js';
import { TEAM_CLASS_CARDS, TEAM_DECKS, TEAM_GEAR, TEAM_PERSONAL, teamDeckOf } from '../src/data/teamHeroes.js';
import { cardPicture } from '../src/data/items/cardPictures.js';
import { WEAPONS } from '../src/data/items/weaponProfiles.js';
import { startingGearFor } from '../src/data/items/startingGear.js';
import { personalDeck } from '../src/data/items/personalDecks.js';
import { endAdventure, startAdventure } from '../src/utils/adventureEffects.js';
import { heroPool } from '../src/utils/heroPools.js';
import { calculateCurrentStats } from '../src/utils/calculateStats.js';
import { newHeroBase } from '../src/utils/heroCard.js';
import { grantStartingGear } from '../src/data/items/startingGear.js';
import { getAttackOptions } from '../src/utils/attackOptions.js';

const make = (heroClass, card) => {
  const h = { id: heroClass, heroClass, selectedClassCard: card, level: 1, ...newHeroBase(ADVENTURE_HEROES[heroClass], card) };
  return { ...h, maxHealth: h.health, currentHealth: h.health, maxSanity: h.sanity, currentSanity: h.sanity, ...grantStartingGear(h) };
};

const TEAM = Object.keys(ADVENTURE_HEROES).filter((n) => /^(Viking|Conquistador|Jaguar)/.test(n));
test('every Viking, Conquistador and Jaguar Warrior has real starting cards', () => {
  assert.equal(TEAM.length, 9);
  for (const heroClass of TEAM) {
    assert.ok(TEAM_CLASS_CARDS[heroClass].classCards.length >= 2, heroClass);
    const { cards } = startingGearFor({ heroClass });
    assert.equal(cards.length, ADVENTURE_HEROES[heroClass].startingItems.length);
    for (const c of cards) assert.ok(!c.needsCard && c.effects.length && !/not entered/i.test(c.effects[0]), c.name);
  }
  for (const c of TEAM_GEAR) { assert.ok(cardPicture(c.id) && existsSync('public' + cardPicture(c.id)), c.id); if (/Hand Weapon|Bow/.test(c.slot)) assert.ok(WEAPONS[c.id], c.id); }
  for (const c of TEAM_PERSONAL) assert.ok(cardPicture(c.id) && existsSync('public' + cardPicture(c.id)), c.id);
  for (const d of Object.values(TEAM_DECKS)) for (const c of d.cards) assert.ok(existsSync('public' + c.image), c.id);
  assert.deepEqual(Object.values(TEAM_DECKS).map((d) => d.cards.length), [10, 10]);
});
test('starting cards that swap or drop an item', () => {
  const names = (name) => startingGearFor({ heroClass: 'Jaguar Warrior', classCard: TEAM_CLASS_CARDS['Jaguar Warrior'].classCards.find((c) => c.name === name) }).cards.map((c) => c.name).sort();
  assert.deepEqual(names('Eagle Warrior'), ['Aztec Spear', 'Chimalli Round Shield', 'Eagle Armor', 'Macuahuitl']);
  assert.deepEqual(names('Brutal Combat'), ['Chimalli Round Shield', 'Jaguar Armor', 'Macuahuitl']);
  const nimble = TEAM_CLASS_CARDS['Jaguar Warrior'].classCards.find((c) => c.name === 'Nimble Fighter');
  assert.equal(calculateCurrentStats(make('Jaguar Warrior', nimble)).stats.Defense, '4+');
  for (const heroClass of TEAM) for (const card of TEAM_CLASS_CARDS[heroClass].classCards) { const h = make(heroClass, card); assert.ok(getAttackOptions(h, 'melee').length, heroClass); }
});
test('each draws from its own Personal Items', () => {
  assert.deepEqual(['Viking - Jarl', 'Conquistador - Soldier', 'Jaguar Warrior'].map((c) => personalDeck(c).cards.length), [10, 10, 4]);
  assert.ok(!personalDeck('Gunslinger').cards.some((c) => TEAM_PERSONAL.includes(c)));
});
test('an Adventure starts with a Team Ability to draw, and Ambition', () => {
  const capitan = { id: 'c', heroClass: 'Conquistador - El Capitan', maxHealth: 12, currentHealth: 12, maxSanity: 10, currentSanity: 10, stats: {} };
  const one = startAdventure(capitan).patch;
  assert.deepEqual([one.teamDue, one.teamFrom, one.currentAmbition], [1, 'teamconquistador', 1]);
  const lead = TEAM_CLASS_CARDS['Conquistador - El Capitan'].classCards[1];
  assert.equal(startAdventure({ ...capitan, selectedClassCard: lead }).patch.teamDue, 2);
  const jarl = { ...capitan, heroClass: 'Viking - Jarl', currentRage: 3, deckCards: [{ uid: 'x', deck: 'teamviking', id: 'war-cry' }] };
  assert.equal(teamDeckOf(jarl), 'teamviking');
  assert.equal(heroPool(jarl).name, 'Rage');
  assert.deepEqual([startAdventure(jarl).patch.currentRage, endAdventure(jarl).patch.deckCards], [0, []]);
});

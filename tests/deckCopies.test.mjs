import test from 'node:test';
import assert from 'node:assert/strict';
import { fullDeck, printedCopies } from '../src/data/deckCopies.js';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { DARKNESS_CARDS } from '../src/data/darknessCards.js';
import { GROWING_DREAD_CARDS } from '../src/data/growingDreadCards.js';
import { drawCard } from '../src/utils/mission.mjs';

const decks = { ...ENCOUNTER_DECKS, Darkness: DARKNESS_CARDS, 'Growing Dread': GROWING_DREAD_CARDS };
test('every counted card is in its deck once, with its number of copies', () => {
  for (const [deck, list] of Object.entries(printedCopies)) {
    assert.equal(decks[deck].filter((c) => c.copies).length, Object.keys(list).length, deck);
    assert.equal(new Set(decks[deck].map((c) => c.name)).size, decks[deck].length, deck);
  }
  assert.deepEqual(decks.Mines.filter((c) => c.copies === 2).map((c) => c.name).sort(), ["Bandits' Lair", 'Buried Loot', 'Flooded Passage', 'Pestilence Flies', 'Shootout Massacre', 'Sign of the Dark Omen']);
  assert.equal(fullDeck(decks.Mines).length, decks.Mines.length + 6);
  assert.ok(fullDeck(decks.Darkness).every((c) => !c.copies));
});
test('a doubled Encounter comes up twice before the deck starts over', () => {
  for (const world of ['Mines', 'Blasted Wastes', 'The Canyons']) {
    const total = fullDeck(decks[world]).length, history = [];
    for (let i = 0; i < total; i++) history.push(drawCard(decks[world], history, world).entry);
    assert.deepEqual([...new Set(history.map((e) => e.cycle))], [0], world);
    for (const [name, n] of Object.entries(printedCopies[world])) assert.equal(history.filter((e) => e.name === name).length, n, name);
    assert.equal(drawCard(decks[world], history, world).entry.cycle, 1);
  }
});
test('the Darkness deck has 4 Power of the Void', () => {
  assert.equal(fullDeck(DARKNESS_CARDS).filter((c) => c.name === 'Power of the Void').length, 4);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTER_DECKS} from '../src/data/encounters/index.js';
import {WORLD_CARDS} from '../src/data/worldCards.js';
import {GROWING_DREAD_CARDS} from '../src/data/growingDreadCards.js';
import {otherWorldArtifacts} from '../src/data/items/otherWorldArtifacts.js';
import {rollCheck, skillTest} from '../src/utils/mission.mjs';

const card = (world,id) => ENCOUNTER_DECKS[world].find(c => c.id === id);
const unique = list => assert.equal(new Set(list.map(c => c.id)).size, list.length);

test('every encounter deck is filed under a real World card name', () => {
  for (const world of Object.keys(ENCOUNTER_DECKS))
    assert.ok(WORLD_CARDS.some(w => w.name === world), world);
});

test('scanned decks are complete, unique and readable', () => {
  assert.equal(ENCOUNTER_DECKS['Derelict Ship'].length, 26);
  assert.equal(ENCOUNTER_DECKS['Targa Plateau'].length, 30);
  assert.equal(GROWING_DREAD_CARDS.length, 21);
  assert.equal(otherWorldArtifacts.filter(a => a.id.startsWith('canyon_')).length, 25);
  for (const deck of [ENCOUNTER_DECKS['Derelict Ship'], ENCOUNTER_DECKS['Targa Plateau'], GROWING_DREAD_CARDS, otherWorldArtifacts]) {
    unique(deck);
    assert.doesNotMatch(JSON.stringify(deck), /icon\]|\[P\]|UNREADABLE/);
  }
  for (const world of ['Derelict Ship','Targa Plateau']) for (const c of ENCOUNTER_DECKS[world]) {
    assert.ok(c.rules?.length || c.test || c.effects?.length || c.choices?.length, c.name);
    for (const b of [c, ...(c.choices || [])]) if (b.test) assert.ok(skillTest(b), c.name);
  }
});

test('printed XP and attacks reach the adventure tracker', () => {
  assert.equal(rollCheck(card('Targa Plateau','targa_the_blinking_light'),[4,5,1]).xp, 20);
  assert.equal(rollCheck(card('Targa Plateau','targa_a_scream_beyond_time'),[4,5,1]).xp, 20);
  assert.equal(rollCheck(card('Targa Plateau','targa_long_abandoned'),[5,6,1]).xp, 20);
  assert.equal(rollCheck(card('Targa Plateau','targa_ancient_controls').choices[0],[6]).xp, 60);
  assert.equal(rollCheck(card('Derelict Ship','ship_distress_call'),[5,5]).xp, 20);
  assert.equal(rollCheck(card('Derelict Ship','ship_distress_call'),[1]).attack, true);
  assert.equal(rollCheck(card('Targa Plateau','targa_still_running'),[1]).attack, true);
  assert.equal(rollCheck(card('Targa Plateau','targa_still_running'),[4]).attack, false);
});

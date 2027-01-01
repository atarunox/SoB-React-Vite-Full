import test from 'node:test';
import assert from 'node:assert/strict';
import { ENCOUNTER_DECKS } from '../src/data/encounters/index.js';
import { ballots, promptOf, tally, votePatch } from '../src/utils/encounterVote.js';

const at = (card, extra = {}, rest = {}) => ({ active: true, ...rest, mission: { id: 'm', tiles: [{}], pending: { drawId: 'd1', card: JSON.stringify(card), rolls: [], ...extra } } });
const all = Object.values(ENCOUNTER_DECKS).flat();
const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

test('no encounter card gives its results away on the phones', () => {
  for (const card of all) for (const choice of [null, ...(card.choices || []).keys()]) {
    const p = promptOf(at(card, { choice })), said = JSON.stringify(p);
    assert.equal(p.name, card.name);
    if ('retry' in p) assert.equal(p.retry,true);
    assert.deepEqual(Object.keys(p).filter((k) => !['key', 'name', 'flavor', 'tile', 'choice', 'choices', 'picked', 'test', 'stats', 'who', 'ask', 'retry', 'spec', 'weigh'].includes(k)), []);
    for (const t of [p.test, ...p.choices.map((c) => c.test)]) if (t) assert.match(t, /^[A-Z][a-z]+( or [A-Z][a-z]+)* [2-6]\+$|^Willpower$/);
    const secret = [card.test?.success, card.test?.fail, card.effects, card.effect, card.rollTable, card.followUp, ...(card.choices || []).map((c) => ({ ...c, label: null, test: [c.test?.success, c.test?.fail] }))].flatMap(strings).filter((s) => s.length > 12);
    for (const s of secret) assert.ok(!said.includes(JSON.stringify(s).slice(1, -1)), card.name + ': ' + s);
  }
});

test('who is asked follows the card', () => {
  const card = (name) => all.find((c) => c.name === name);
  assert.deepEqual([promptOf(at(card('Gruesome Totems'))).who, promptOf(at(card('Gruesome Totems'))).test], ['one', 'Lore 5+']);
  assert.equal(promptOf(at(card('Echoes of Agony'))).who, 'each');
  const cages = promptOf(at(card('Rusty Cages')));
  assert.equal(cages.choices.length, 2);
  assert.equal(cages.choices[0].test, 'Cunning 6+');
  assert.equal(promptOf(at(card('Rusty Cages'), { choice: 0 })).who, 'one');
  assert.equal(promptOf({ active: true, mission: { tiles: [], pending: null } }), null);
});

test('votes are counted, changed, taken back and never cross to another question', () => {
  const card = all.find((c) => c.name === 'Gruesome Totems'), ids = ['a', 'b', 'c'];
  let s = at(card);
  const p = promptOf(s), vote = (who, pick) => { s = { ...s, ...votePatch(s, p, who, pick) }; };
  vote('a', 'b'); vote('b', 'b'); vote('c', 'a');
  assert.deepEqual(tally(s, p, ids), { count: { a: 1, b: 2 }, cast: 3, leader: 'b' });
  vote('b', 'a'); vote('c', null);
  assert.equal(tally(s, p, ids).leader, null);
  assert.deepEqual(ballots(s, p), { a: 'b', b: 'a' });
  // A Hero who died or left no longer counts.
  assert.deepEqual(tally(s, p, ['a', 'c']).cast, 0);
  const next = { ...s, mission: { ...s.mission, pending: { ...s.mission.pending, drawId: 'd2' } } };
  assert.deepEqual(ballots(next, promptOf(next)), {});
  assert.throws(() => votePatch(next, p, 'a', 'a'));
});

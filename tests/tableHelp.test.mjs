import test from 'node:test';
import assert from 'node:assert/strict';
import { FILLET_HELP, TABLE_HELP, tableHelpFor } from '../src/data/tableHelp.js';
import { libraryEncounters, norseEncounters } from '../src/data/encounters/norseEncounters.js';

const names = (t, own) => tableHelpFor(t, own).map((x) => x.name);

test('every help says what to do in at least one step', () => {
  for (const x of [...TABLE_HELP, FILLET_HELP]) { assert.ok(x.need.length, x.name); assert.ok(x.steps.length, x.name); }
});
test('a card gets the help it mentions, and none when it needs none', () => {
  assert.ok(names('Passed: look at the top 3 cards of any Threat deck.').includes('Looking at the top cards of a deck'));
  assert.ok(names('The next Threat card drawn is one Threat Level higher than normal.').includes('A Threat one level higher'));
  assert.ok(names('Take Peril Die Hits.').includes('The Peril Die'));
  assert.deepEqual(names('Gain 20 XP.'), []);
});
test('cards with their own steps show those first', () => {
  const own = [...norseEncounters, ...libraryEncounters].filter((c) => c.table);
  assert.ok(own.length >= 6);
  for (const c of own) assert.equal(names('', c.table)[0], 'This card');
});
test('5 Finger Fillet has its dice, a timer and both ways to lose', () => {
  assert.equal(FILLET_HELP.timer, 30);
  assert.match(FILLET_HELP.need.join(' '), /16 six-sided/);
  assert.match(FILLET_HELP.steps.join(' '), /one gap holds 4 dice.*next to each other hold 3/);
});

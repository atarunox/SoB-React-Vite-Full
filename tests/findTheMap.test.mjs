import test from 'node:test';
import assert from 'node:assert/strict';
import { modesOf, startModes } from '../src/utils/adventureModes.js';

test('a mode can be added to a running Adventure and taken off again', () => {
  const heroes = [{ id: 'a', heroClass: 'Gunslinger' }];
  const one = startModes(['oneShot'], heroes), both = { ...one, heroic: startModes(['heroic'], heroes).heroic };
  assert.deepEqual(both.heroic, { on: true, hands: {}, discard: [] });
  assert.deepEqual(modesOf({ modes: both }).map((m) => m.id).sort(), ['heroic', 'oneShot']);
  const { heroic, ...rest } = both;
  assert.deepEqual(modesOf({ modes: rest }).map((m) => m.id), ['oneShot']);
  assert.equal(startModes(['warrants'], heroes), null);
});

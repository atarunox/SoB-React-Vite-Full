import test from 'node:test';
import assert from 'node:assert/strict';
import { flattenTown, mergeTown, townChanges, unflattenTown } from '../src/utils/townShare.js';

const town = (over = {}) => ({ day: 1, startedAt: 5, arrivalId: 'm1', darknessTrack: 1, shopMods: {}, flags: {}, ...over });
const share = (t, events) => ({ data: flattenTown(t, events), arrival: t.arrivalId ?? null });

test('a Town stay survives the trip to another phone', () => {
  const t = town({ shopMods: { saloon: { priceDelta: 10 } }, darknessLog: [{ roll: 2 }], outpostBounty: null });
  const back = unflattenTown(flattenTown(t, { docsOffice: { roll: 5, resolved: true } }), { flags: {}, shopMods: {} });
  assert.deepEqual(back, { town: t, events: { docsOffice: { roll: 5, resolved: true } } });
});

test('two phones using different shops both keep their changes', () => {
  const base = flattenTown(town());
  const a = flattenTown(town({ shopMods: { saloon: { destroyed: true } } }));
  const b = flattenTown(town({ shopMods: { church: { priceDelta: 5 } } }));
  let shared = share(town());
  shared = mergeTown(shared, townChanges(base, a), a, base);
  shared = mergeTown(shared, townChanges(base, b), b, base);
  assert.deepEqual(unflattenTown(shared.data).town.shopMods, { saloon: { destroyed: true }, church: { priceDelta: 5 } });
});

test('a new day clears what ended, and the first roll at a shop stands', () => {
  const before = flattenTown(town(), { church: { roll: 4, resolved: true } });
  const after = flattenTown(town({ day: 2 }), {});
  let shared = mergeTown({ data: before, arrival: 'm1' }, townChanges(before, after), after, before);
  assert.deepEqual([shared.data.day, 'event/church' in shared.data], ['2', false]);
  const mine = flattenTown(town({ day: 2 }), { church: { roll: 9 } }), theirs = flattenTown(town({ day: 2 }), { church: { roll: 3 } });
  shared = mergeTown(shared, townChanges(after, mine), mine, after);
  assert.equal(mergeTown(shared, townChanges(after, theirs), theirs, after), null);
  // Setting the roll by hand replaces a roll this phone already knew.
  const set = flattenTown(town({ day: 2 }), { church: { roll: 12 } });
  assert.equal(JSON.parse(mergeTown(shared, townChanges(mine, set), set, mine).data['event/church']).roll, 12);
});

test('a phone that joins late never restarts the stay', () => {
  const now = share(town({ day: 3 }));
  const fresh = flattenTown(town({ startedAt: 9 })), old = flattenTown(town({ startedAt: 1, arrivalId: 'm0' }));
  assert.equal(mergeTown(now, townChanges(old, fresh), fresh, old), null);
  const blank = flattenTown({ day: 1, startedAt: 10 });
  assert.equal(mergeTown(now, townChanges({}, blank), blank, {}), null);
  // The next arrival, and the DM's "new stay", do start over.
  const next = flattenTown(town({ startedAt: 20, arrivalId: 'm2' })), seen = now.data;
  assert.equal(mergeTown(now, townChanges(seen, next), next, seen).arrival, 'm2');
  assert.equal(mergeTown(now, townChanges(seen, blank), blank, seen).data.day, '1');
});

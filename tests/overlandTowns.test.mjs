import test from 'node:test';
import assert from 'node:assert/strict';
import { addNote, changeMine, notesAt, overlandOf, placeKey, placeOf, removeNote, worldsFound } from '../src/utils/overland.js';
import { buildLocation, buildPrices, canBuild, changeTown, donation, dueBuilds, fundTotal, LOCATIONS, loseLocations, mapTown, rollLocations, settleBuild, sizeOf, townState } from '../src/utils/overlandTowns.js';
import { townRules, noTown } from '../src/utils/townTypes.js';
import { shopDataById } from '../src/data/shopDataByID.js';

const MASTHEAD = [12, 1], at = (overland, extra = {}) => ({ active: false, overland: { ...overlandOf({}), party: MASTHEAD, ...overland }, ...extra });
const start = (locations, patch = {}) => changeTown(at({}).overland, 2, { locations, ...patch });

test('prices and targets follow the Town Build chart, by the size with the new Location', () => {
  const row = (count) => buildPrices({ locations: LOCATIONS.slice(0, count) }).map((p) => [p.price, p.target]);
  assert.deepEqual(row(3), [[1000, 12], [2000, 10], [3000, 8], [4000, 6], [5000, 4], [6000, 3]]);
  assert.deepEqual(row(4)[1], [3000, 10]);
  assert.deepEqual(row(6)[5], [12000, 3]);
  assert.deepEqual([4, 5, 6, 7].map(sizeOf), [4, 6, 6, 8]);
  assert.ok(LOCATIONS.every((id) => shopDataById[id]));
});

test('Town Set Up keeps to the printed limits, the type and the trait', () => {
  for (let i = 0; i < 60; i++) {
    const fort = rollLocations(3, townState({}, 3)), camp = rollLocations(15, townState({}, 15)), outlaw = rollLocations(2, { ...townState({}, 2), type: 'outlaw' });
    assert.ok(fort.includes('frontierOutpost') && fort.length <= 4);
    assert.ok(camp.length >= 1 && camp.length <= 2);
    assert.deepEqual(rollLocations(20, townState({}, 20)), ['church']);
    assert.ok(outlaw.includes('smugglersDen') && !outlaw.includes('sheriffsOffice') && new Set(outlaw).size === outlaw.length);
  }
  assert.deepEqual(canBuild(20, { ...townState({}, 20), locations: ['church'] }), []);
  assert.ok(!canBuild(2, { ...townState({}, 2), type: 'outlaw', locations: ['saloon'] }).some((id) => ['saloon', 'sheriffsOffice'].includes(id)));
});

test('Heroes donate, take back and build, and no Gold goes missing', () => {
  let state = at(start(['saloon']));
  const give = (id, gold, amount) => { const r = donation({ id, gold }, id, state, 2, amount, id); if (r) state = { ...state, ...r.town }; return r && r.heroes[0].gold; };
  assert.deepEqual([give('Ann', 700, 667), give('Bob', 900, 800), give('Bob', 100, 101), give('Ann', 33, 1.5)], [33, 100, null, null]);
  assert.deepEqual([give('Bob', 100, -900), give('Bob', 100, -100)], [null, 200]);
  assert.equal(fundTotal(townState(state.overland, 2)), 1367);
  assert.equal(buildLocation(state.overland, 2, 'church', 2000), null);
  assert.equal(buildLocation(state.overland, 2, 'saloon', 1000), null);
  const ov = buildLocation(state.overland, 2, 'church', 1000), town = townState(ov, 2);
  assert.equal(fundTotal(town), 367);
  assert.deepEqual([town.locations, town.builds[0].due, town.builds[0].target], [['saloon', 'church'], 8, 12]);
  // Only while the Posse is there.
  assert.equal(donation({ gold: 50 }, 'x', at({ party: [3, 2] }), 2, 10, 'x'), null);
  assert.equal(donation({ gold: 50 }, 'x', { ...state, active: true }, 2, 10, 'x'), null);
});

test('after 7 days one roll keeps the Location or closes it', () => {
  const ov = { ...start(['saloon', 'church'], { builds: [{ id: 'church', day: 1, due: 8, target: 8, paid: 3000 }] }), day: 7 }, later = { ...ov, day: 8 };
  assert.equal(settleBuild(ov, 2, 'church', 12), null);
  assert.equal(dueBuilds(later)[0].town.name, 'Masthead');
  const kept = settleBuild(later, 2, 'church', 8), lost = settleBuild(later, 2, 'church', 7);
  assert.deepEqual([townState(kept, 2).built, townState(lost, 2).locations], [['church'], ['saloon']]);
  assert.equal(settleBuild(kept, 2, 'church', 2), null);
  assert.equal(townState(loseLocations(lost, 2, ['saloon']), 2).destroyed, true);
});

test('the Town phase uses the Locations and type of the Town on the map', () => {
  const state = at(start(['saloon', 'church'], { type: 'mining', built: ['church'] }), noTown), rules = townRules(state);
  assert.deepEqual([rules.type.name, rules.absent('blacksmith'), rules.absent('saloon'), rules.absent('campSiteTents')], ['Mining Town', true, false, false]);
  assert.match(rules.closed('blacksmith'), /Masthead does not have/);
  assert.equal(rules.closed('saloon'), null);
  assert.deepEqual([rules.price('church', 100), rules.price('church', { gold: 600, darkStone: 1 }), rules.price('church', 30), rules.price('church', 10), rules.price('saloon', 100)], [75, { gold: 540, darkStone: 1 }, 25, 10, 100]);
  // Elsewhere, during an Adventure, with Hexcrawl off or before set up, nothing changes.
  for (const s of [{ ...state, active: true }, at({ ...state.overland, party: [0, 5] }), at({ ...state.overland, off: true }), at({}), {}]) {
    const r = townRules(s);
    assert.deepEqual([r.type, r.closed('blacksmith'), r.price('church', 100)], [null, null, 100]);
  }
  assert.equal(mapTown(at({})).name, 'Masthead');
});

test('notes belong to a place, and Worlds list the Mines that lead there', () => {
  let ov = overlandOf({});
  assert.deepEqual([placeKey([5, 10]), placeKey(MASTHEAD), placeKey([1, 1])], ['mine-9', 'town-2', 'hex-1-1']);
  assert.deepEqual([placeOf('mine-9').name, placeOf('hex-1-1').hex], ["Cake's Cave", [1, 1]]);
  ov = addNote(ov, 'mine-9', { id: 'a', by: 'Ann', text: ' Gate is left ' });
  ov = addNote(ov, 'mine-9', { id: 'b', by: 'Bob', text: 'x'.repeat(400) });
  assert.equal(addNote(ov, 'mine-9', { id: 'c', text: '  ' }), null);
  assert.deepEqual([notesAt(ov, 'mine-9').length, notesAt(ov, 'mine-9')[0].text, notesAt(ov, 'mine-9')[1].text.length], [2, 'Gate is left', 300]);
  assert.deepEqual(removeNote(removeNote(ov, 'mine-9', 'a'), 'mine-9', 'b').notes, {});
  ov = changeMine(changeMine(ov, 9, { gates: ['Jargono'] }), 4, { gates: ['Jargono', 'Blasted Wastes'] });
  assert.deepEqual(worldsFound(ov).map((w) => [w.world, w.mines.map((m) => m.n)]), [['Blasted Wastes', [4]], ['Jargono', [4, 9]]]);
});

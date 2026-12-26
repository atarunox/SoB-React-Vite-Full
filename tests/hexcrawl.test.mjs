import test from 'node:test';
import assert from 'node:assert/strict';
import * as index from '../src/data/hexcrawl/hexcrawlTables.js';
import * as text from '../src/data/hexcrawl/hexcrawlText.js';

test('every Hexcrawl encounter and job has its rules text', () => {
  assert.equal(text.wilderness.length, index.WILDERNESS_ENCOUNTERS.length);
  assert.deepEqual(Object.keys(text.terrain).sort(), index.TERRAIN_TYPES.map((t) => t.id).sort());
  for (const list of Object.values(text.terrain)) assert.equal(list.length, 20);
  assert.equal(text.jobs.length, 100);
  const all = [...text.wilderness, ...Object.values(text.terrain).flat(), ...text.jobs, ...text.missions, ...Object.values(text.followUps)];
  for (const e of all) assert.ok(e.parts.length && e.parts.every((p) => p.text), JSON.stringify(e).slice(0, 80));
});
test('every "Go to" leads to an entry that exists', () => {
  for (const e of [...text.wilderness, ...Object.values(text.followUps)]) for (const id of e.go || []) assert.ok(text.followUps[id], id);
});

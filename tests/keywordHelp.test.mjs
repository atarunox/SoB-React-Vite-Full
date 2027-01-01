import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGlossary,onScreen} from '../src/utils/keywordHelp.js';
import {threatDisplay} from '../src/utils/threatDisplay.js';

test('reminders match whole terms, printed rules, hero tags and custom keywords',()=>{
  const entries = makeGlossary(['Mine Guard','Law']);
  const matches = onScreen(entries,'Outlaw · Toughness · Shaken · Mine\nGuard · Horror Hits');
  const names = matches.map(r=>r.name);
  assert.ok(!names.includes('Law') && !names.includes('Tough'));
  assert.ok(names.includes('Mine Guard') && names.includes('Horror Hit'));
  assert.ok(matches.find(r=>r.name==='Shaken markers').text.length);
  assert.ok(entries.find(r=>r.name==='Law').heroes.includes('Lawman'));
});

test('model list counts split groups once, keeps parent cards and separates repeated draws',()=>{
  const threatCard = {name:'Reinforcements',draws:[{name:'Draw another Threat'},{name:'Raiders'}]};
  const group = {name:'Rival',drawIndex:1,threatCard,count:1};
  const batches = threatDisplay([{...group,id:'1-x-grp0'},{...group,id:'1-x-grp1'},
    {...group,id:'2-x-grp0',count:3},{name:'Manual'}]);
  assert.deepEqual(batches.map(b=>b.total),[3,2]);
  assert.deepEqual(batches[1].cards[1].models,[{name:'Rival',count:2}]);
  assert.equal(batches[0].cards[0].name,'Draw another Threat');
  assert.equal(threatDisplay([{...group,threatCard:{name:'Legacy'},id:'old'}])[0].cards[0].models[0].count,1);
});
